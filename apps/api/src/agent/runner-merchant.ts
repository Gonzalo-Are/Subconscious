import type { ResponseFormatJSONSchema } from "openai/resources/shared.mjs";
import { type MerchantDetail, MerchantDetailResponseSchema } from "../schemas";
import { getLogo } from "./logo";
import { type RunAgentOptions, runAgent } from "./runner";
import { SearchAgentMerchantSchema } from "./schema";

export async function runMerchantAgent(
  env: Env,
  merchantName: string,
  options?: RunAgentOptions,
): Promise<MerchantDetail> {
  const details = await runAgent<Omit<MerchantDetail, "logoPath" | "counts">>({
    env,
    merchantName,
    responseFormat: SearchAgentMerchantSchema as ResponseFormatJSONSchema,
    taskFocus: "Return only the merchant details (no subscriptions).",
    normalize: (raw) =>
      MerchantDetailResponseSchema.omit({ logoPath: true, counts: true }).parse(raw),
    options,
  });

  // get the logo for the merchant
  let logoPath: string | undefined;
  try {
    logoPath = await getLogo(env, details.website ?? "");
  } catch (error) {
    console.error(`Error getting logo for merchant: '${details.name}'`, error);
    logoPath = "/logos/default.webp";
  }

  return MerchantDetailResponseSchema.parse({
    ...details,
    logoPath,
    counts: { subscriptions: 0 }, // set counts to 0 because we don't know the number of subscriptions yet. it will be updated later.
  });
}
