import Exa from "exa-js";
import type { ChatCompletionTool } from "openai/resources";

export interface ExaSearchArgs {
  query: string;
  includeDomains?: string[];
  excludeDomains?: string[];
  includeText?: string[];
  excludeText?: string[];
}

export interface ExaCrawlArgs {
  url: string;
}

export const searchToolSchema = {
  name: "search",
  description:
    "Perform a web search via Exa and optionally retrieve full contents, highlights, summaries, and subpages.",
  parameters: {
    type: "object",
    additionalProperties: false,
    properties: {
      query: {
        type: "string",
        description: "The search query to perform.",
      },
      includeDomains: {
        type: "array",
        items: { type: "string" },
        description: "Only include results from these domains if specified.",
      },
      excludeDomains: {
        type: "array",
        items: { type: "string" },
        description: "Exclude results from these domains if specified.",
      },
      includeText: {
        type: "array",
        items: { type: "string" },
        description: "Strings that must be present in webpage text (currently 1, up to 5 words).",
      },
      excludeText: {
        type: "array",
        items: { type: "string" },
        description:
          "Strings that must not be present in webpage text (currently 1, up to 5 words).",
      },
    },
    required: ["query"],
  },
} as const;

export const crawlToolSchema = {
  name: "crawl",
  description:
    "Fetch and parse the contents of a single URL via Exa (returns full text by default).",
  parameters: {
    type: "object",
    additionalProperties: false,
    properties: {
      url: { type: "string", description: "The absolute URL to crawl." },
    },
    required: ["url"],
  },
} as const;

export const openAiFunctionTools: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: searchToolSchema.name,
      description: searchToolSchema.description,
      parameters: searchToolSchema.parameters,
    },
  },
  {
    type: "function",
    function: {
      name: crawlToolSchema.name,
      description: crawlToolSchema.description,
      parameters: crawlToolSchema.parameters,
    },
  },
];

function createExa(env: Env): Exa {
  return new Exa(env.EXA_API_KEY);
}

export async function search(env: Env, args: ExaSearchArgs): Promise<unknown> {
  const exa = createExa(env);
  const { query, includeDomains, excludeDomains, includeText, excludeText } = args;

  const options: Record<string, unknown> = {
    type: "auto",
    numResults: 10,
    moderation: true,
    contents: {
      text: true,
      highlights: { numSentences: 1, highlightsPerUrl: 1 },
    },
  };

  if (includeDomains && includeDomains.length > 0) options.includeDomains = includeDomains;
  if (excludeDomains && excludeDomains.length > 0) options.excludeDomains = excludeDomains;
  if (includeText && includeText.length > 0) options.includeText = includeText;
  if (excludeText && excludeText.length > 0) options.excludeText = excludeText;

  const result = await exa.searchAndContents(query, options);
  return result;
}

export async function crawl(env: Env, args: ExaCrawlArgs): Promise<unknown> {
  const exa = createExa(env);
  const webPages = await exa.getContents([args.url], { text: true });
  return webPages;
}
