import Cerebras from "@cerebras/cerebras_cloud_sdk";

export function createCerebras(env: Env): Cerebras {
  const apiKey = env.CEREBRAS_API_KEY;
  if (!apiKey) throw new Error("CEREBRAS_API_KEY is not configured");
  return new Cerebras({ apiKey });
}
