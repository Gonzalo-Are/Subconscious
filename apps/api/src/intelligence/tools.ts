import type { ChatCompletionTool } from "openai/resources/chat/completions";
import { searchMerchants } from "../../search-index";

export const tools: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_merchants",
      description: "Search for existing merchants by name or slug in the database.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The merchant name or slug to search for.",
          },
        },
        required: ["query"],
      },
    },
  },
];

export const createToolHandlers = (env: Env) => ({
  search_merchants: async ({ query }: { query: string }) => {
    try {
      const results = await searchMerchants(env, query);
      return results;
    } catch (error) {
      return { error: (error as Error).message };
    }
  },
});
