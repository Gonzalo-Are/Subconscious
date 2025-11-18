import type {
  ChatCompletionMessageParam,
  ChatCompletionMessageToolCall,
  ChatCompletionSystemMessageParam,
  ChatCompletionUserMessageParam,
} from "openai/resources/chat/completions";
import { createCerebras } from "./client";
import { createToolHandlers, tools } from "./tools";

type CerebrasClient = ReturnType<typeof createCerebras>;
type CerebrasChatCreate = CerebrasClient["chat"]["completions"]["create"];
type CerebrasChatParams = Parameters<CerebrasChatCreate>[0] & { reasoning_effort?: string };
type CerebrasChatCompletion = Awaited<ReturnType<CerebrasChatCreate>>;

type AssistantToolCall = {
  id: string;
  type?: "function";
  function: { name: string; arguments: string };
};

type AssistantMessage = {
  role: "assistant";
  content?: string | null;
  tool_calls?: AssistantToolCall[];
};

type CompletionAdapter = {
  choices: Array<{ message: AssistantMessage }>;
};

export type IdentificationResult =
  | { status: "found"; merchant: Record<string, unknown>; slug: string }
  | { status: "new"; slug: string }
  | { status: "invalid"; reason: string };

export async function identifyMerchant(env: Env, input: string): Promise<IdentificationResult> {
  console.log("[Intelligence] Starting merchant identification for input:", input);
  const client = createCerebras(env);
  const handlers = createToolHandlers(env);
  const model = "gpt-oss-120b";
  const reasoning_effort = "high";

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are a merchant identification assistant. Your goal is to identify a merchant from user input and determine if it already exists in the database or if it's a new merchant.

1. Parse the user input to extract a potential merchant name.
2. Use the 'search_merchants' tool to check if this merchant exists. Keep in mind, the merchant you return must be one which offers some sort of subscription service.
3. If search results are returned, check if any match the user's intent.
    - If a match is found, return the existing merchant details.    
    - If multiple matches are found, and it's ambiguous, do your best to pick the most likely match.
4. If no match is found, generate a clean, URL-friendly slug for the new merchant.
5. If the input is not a valid merchant name (e.g., gibberish, unrelated text), mark it as invalid.

You must return a FINAL JSON object with the following structure (do not wrap in markdown):
{
  "status": "found" | "new" | "invalid",
  "merchant": object | null, // if found
  "slug": string | null, // if found or new
  "reason": string | null // if invalid
}
`,
    } as ChatCompletionSystemMessageParam,
    { role: "user", content: input } as ChatCompletionUserMessageParam,
  ];

  let loopCount = 0;
  const MAX_LOOPS = 5;

  while (loopCount < MAX_LOOPS) {
    loopCount++;
    console.log(`[Intelligence] Loop ${loopCount}/${MAX_LOOPS}`);

    const params = {
      model,
      messages: messages as CerebrasChatParams["messages"],
      tools: tools as CerebrasChatParams["tools"],
      tool_choice: "auto",
      reasoning_effort,
    } satisfies CerebrasChatParams;

    const completion: CerebrasChatCompletion = await client.chat.completions.create(params);
    const typedCompletion = completion as unknown as CompletionAdapter;
    const message = typedCompletion.choices[0]?.message;
    if (!message) {
      console.error("[Intelligence] Model returned no message");
      return { status: "invalid", reason: "Model returned no message" };
    }
    const normalizedToolCalls = message.tool_calls?.map(
      (call) =>
        ({
          id: call.id,
          type: call.type ?? "function",
          function: call.function,
        }) satisfies ChatCompletionMessageToolCall,
    );
    const assistantMessage: ChatCompletionMessageParam = {
      role: "assistant",
      content: message.content ?? null,
      tool_calls: normalizedToolCalls,
    };
    messages.push(assistantMessage);
    console.log("[Intelligence] Model response:", JSON.stringify(message, null, 2));

    if (message.tool_calls && message.tool_calls.length > 0) {
      console.log(`[Intelligence] Processing ${message.tool_calls.length} tool calls`);
      for (const toolCall of message.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);
        console.log("[Intelligence] Executing tool:", functionName, functionArgs);

        if (functionName === "search_merchants") {
          const result = await handlers.search_merchants(functionArgs);
          console.log("[Intelligence] Tool result:", JSON.stringify(result, null, 2));
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        }
      }
    } else {
      // no tool calls, assume final response
      try {
        const content = message.content;
        if (!content) throw new Error("No content in response");

        // strip markdown code blocks if present
        const cleanedContent = content.replace(/```json\n|\n```/g, "").replace(/```/g, "");
        const result = JSON.parse(cleanedContent);

        console.log("[Intelligence] Final result:", result);
        return result as IdentificationResult;
      } catch (e) {
        console.error("[Intelligence] Failed to parse JSON:", e);
        console.log("[Intelligence] Raw content was:", message.content);

        // we could technically add the error and ask to fix, but simple for now.
        return { status: "invalid", reason: "Failed to parse AI response" };
      }
    }
  }

  console.log("[Intelligence] Max loops exceeded");
  return { status: "invalid", reason: "Max loops exceeded" };
}
