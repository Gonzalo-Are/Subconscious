import OpenAI from "openai";

export function createOpenAI(env: Env): OpenAI {
  const apiKey = env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");
  return new OpenAI({ apiKey });
}

export function getModel(env: Env): string {
  return env.OPENAI_MODEL || "gpt-5-mini";
}
