import type {
  ChatCompletionMessageParam,
  ChatCompletionMessageToolCall,
} from "openai/resources/chat/completions";
import type { ResponseFormatJSONSchema } from "openai/resources/shared.mjs";
import { createOpenAI, getModel } from "./llm";
import { buildPrompt } from "./prompt";
import { crawl as exaCrawl, search as exaSearch, openAiFunctionTools } from "./tools/exa";

// helper function to truncate text to a maximum length
export function truncateText(value: string | null | undefined, max = 200): string {
  if (!value) return "";
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

// build the initial messages for the model based on the merchant name, the maximum number of tool calls, and the task focus
// (e.g. find and return subscription list for the merchant, find and return merchant details)
function buildInitialMessages(
  merchantSlug: string,
  maxToolCalls: number,
  taskFocus?: string,
): ChatCompletionMessageParam[] {
  return [{ role: "system", content: buildPrompt({ merchantSlug, maxToolCalls, taskFocus }) }];
}

// create the tool handlers for the model. we use the Exa API to search the web and crawl websites.
function createToolHandlers(env: Env): Record<string, (args: unknown) => Promise<unknown>> {
  return {
    search: (args) => exaSearch(env, args as Parameters<typeof exaSearch>[1]),
    crawl: (args) => exaCrawl(env, args as Parameters<typeof exaCrawl>[1]),
  };
}

// function calls can return large amounts of data, so we truncate the previous tool outputs to avoid overloading the context limit for the model
export function truncatePreviousToolOutputs(
  messages: ChatCompletionMessageParam[],
  previousCycleToolCallIds: Set<string>,
  maxChars: number,
): void {
  if (previousCycleToolCallIds.size === 0) return;
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i] as unknown as { role?: string; tool_call_id?: string; content?: string };
    if (m.role === "tool" && m.tool_call_id && previousCycleToolCallIds.has(m.tool_call_id)) {
      if (typeof m.content === "string" && m.content.length > maxChars) {
        m.content = `${m.content.slice(0, maxChars)}…`;
      }
    }
  }
}

// the model is expected to return a JSON object, however in case it returns some text as well, we try to extract only the JSON part
export function parseModelJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(content.slice(start, end + 1));
    }
    throw new Error("Model did not return JSON content");
  }
}

// to notify the model that is it making too many tool calls, we inject system messages notifying it as it approches the tool call limit
export function injectBudgetWarnings(
  messages: ChatCompletionMessageParam[],
  remaining: number,
  warnAtRemaining: number[],
  debug: boolean,
): void {
  if (remaining <= 0) {
    const text =
      "Tool-call budget exhausted (0 remaining). You must return the final structured JSON now, without calling any tools.";
    if (debug) console.log("[Agent] Budget warning:", text);
    messages.push({ role: "system", content: text });
    return;
  }
  if (warnAtRemaining.includes(remaining)) {
    const text = `Tool-call budget update: ${remaining} remaining. Plan to finalize soon and return your structured JSON.`;
    if (debug) console.log("[Agent] Budget warning:", text);
    messages.push({ role: "system", content: text });
  }
}

// call the model to get a completion (a message from the model). we continuously call the model and run its tool calls until it returns a final JSON object, or exhausts the tool call budget
async function createCompletion(
  client: ReturnType<typeof createOpenAI>,
  model: string,
  messages: ChatCompletionMessageParam[],
  allowTools: boolean,
  responseFormat: ResponseFormatJSONSchema,
) {
  return client.chat.completions.create({
    model,
    tools: openAiFunctionTools,
    tool_choice: allowTools ? "auto" : "none",
    messages,
    response_format: responseFormat,
  });
}

// handle the tool calls returned by the model. we execute the tool calls and add the results to the messages, updating the tool call budget
async function handleAssistantToolCalls(
  toolCalls: ChatCompletionMessageToolCall[],
  handlers: Record<string, (args: unknown) => Promise<unknown>>,
  messages: ChatCompletionMessageParam[],
  remaining: number,
  debug: boolean,
): Promise<{ toolCallsExecuted: number }> {
  const TOOL_OUTPUT_TRUNCATE_CHARS = 100_000; // hard limit for individual tool outputs passed back to the model
  let executed = 0;
  let budget = remaining;
  for (const toolCall of toolCalls) {
    try {
      if (budget <= 0) {
        const notice = {
          error: "TOOL_CALL_LIMIT_EXCEEDED",
          remaining: 0,
          message:
            "You have no tool calls remaining. Do not call tools again. Return your final JSON now.",
        };
        const content = truncateText(JSON.stringify(notice), TOOL_OUTPUT_TRUNCATE_CHARS);
        messages.push({ role: "tool", tool_call_id: toolCall.id, content });
        if (debug) console.log("[Agent] Skipped tool due to budget:", toolCall.type);
        continue;
      }
      if (toolCall.type === "function") {
        const fnCall = toolCall.function;
        const { name, arguments: rawArgs } = fnCall;
        const parsedArgs = rawArgs ? JSON.parse(rawArgs) : {};
        const handler = handlers[name];
        const result = handler ? await handler(parsedArgs) : { error: `Unknown tool: ${name}` };
        const content = truncateText(JSON.stringify(result), TOOL_OUTPUT_TRUNCATE_CHARS);
        messages.push({ role: "tool", tool_call_id: toolCall.id, content });
        executed += 1;
        budget -= 1;
      }
    } catch (err) {
      const content = truncateText(
        JSON.stringify({ error: (err as Error)?.message ?? "Tool execution failed" }),
        TOOL_OUTPUT_TRUNCATE_CHARS,
      );
      messages.push({ role: "tool", tool_call_id: toolCall.id, content });
    }
  }
  return { toolCallsExecuted: executed };
}

export type RunAgentOptions = {
  maxCycles?: number;
  maxToolCalls?: number;
  warnAtRemaining?: number[];
  debug?: boolean;
};

// main function to run the agent. we continuously call the model and run its tool calls until it returns a final JSON object, or exhausts the tool call budget
export async function runAgent<T>(params: {
  env: Env;
  merchantSlug: string;
  responseFormat: ResponseFormatJSONSchema;
  taskFocus: string;
  normalize: (raw: unknown) => T;
  options?: RunAgentOptions;
}): Promise<T> {
  const { env, merchantSlug, responseFormat, taskFocus, normalize, options } = params;
  const maxCycles = options?.maxCycles ?? options?.maxToolCalls ?? 8; // default cycles
  const maxToolCalls = options?.maxToolCalls ?? 4;
  const warnAtRemaining = options?.warnAtRemaining ?? [2, 1];
  const debug = options?.debug ?? false;

  const client = createOpenAI(env);
  const model = getModel(env);

  const messages: ChatCompletionMessageParam[] = buildInitialMessages(
    merchantSlug,
    maxToolCalls,
    taskFocus,
  );

  if (debug) {
    const system =
      typeof messages[0]?.content === "string" ? (messages[0]?.content as string) : null;
    console.log("[Agent] System prompt:", truncateText(system));
  }

  const toolHandlers = createToolHandlers(env);

  let previousCycleToolCallIds: Set<string> = new Set(); // track the tool call ids from the previous cycle to truncate the previous tool outputs
  const PREVIOUS_TOOL_OUTPUT_TRUNCATE_CHARS = 600; // truncate the previous tool outputs to avoid overloading the context limit for the model
  let toolCallsUsed = 0; // track the number of tool calls used

  for (let cycle = 0; cycle < maxCycles; cycle++) {
    const remaining = Math.max(0, maxToolCalls - toolCallsUsed); // prevent accidental negative tool calls
    if (debug)
      console.log(
        "[Agent] Cycle",
        cycle + 1,
        "messages:",
        messages.length,
        "remaining tool-calls:",
        remaining,
      );

    // inject budget warnings to the model if it is approaching the tool call limit
    if (remaining <= 0 || warnAtRemaining.includes(remaining)) {
      injectBudgetWarnings(messages, remaining, warnAtRemaining, debug);
    }

    // generate a message from the model
    const allowTools = remaining > 0; // allow tools if there are remaining tool calls
    const completion = await createCompletion(client, model, messages, allowTools, responseFormat);

    // get the message from the model
    const msg = completion.choices[0]?.message;
    if (!msg) throw new Error("Model returned no message");

    // case 1: the model wants to call a tool (e.g. search the web, crawl a website)
    // if the message contains tool calls, we truncate the previous tool outputs and add the new tool calls to the messages
    if (msg.tool_calls && msg.tool_calls.length > 0) {
      truncatePreviousToolOutputs(
        messages,
        previousCycleToolCallIds,
        PREVIOUS_TOOL_OUTPUT_TRUNCATE_CHARS,
      ); // truncate the previous tool outputs to avoid overloading the context limit for the model
      messages.push({
        role: "assistant",
        content: msg.content ?? null,
        tool_calls: msg.tool_calls,
      });

      // execute the tool calls and add the results to the messages, updating the tool call budget
      const { toolCallsExecuted } = await handleAssistantToolCalls(
        msg.tool_calls,
        toolHandlers,
        messages,
        remaining,
        debug,
      );
      toolCallsUsed += toolCallsExecuted;
      previousCycleToolCallIds = new Set(msg.tool_calls.map((tc) => tc.id));
      continue;
    }

    // case 2: the model wants to return a final answer (JSON object)
    // if the message does not contain tool calls, we parse the message content and return the normalized result
    const parsed = parseModelJson(msg.content ?? "");
    return normalize(parsed);
  }

  throw new Error("Agent failed to produce a final structured answer");
}
