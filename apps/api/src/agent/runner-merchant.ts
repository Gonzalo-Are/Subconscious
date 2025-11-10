import { type MerchantDetail, MerchantDetailResponseSchema } from "@project-bills/schemas";
import type { ResponseFormatJSONSchema } from "openai/resources/shared.mjs";
import { getLogo } from "./logo";
import { type RunAgentOptions, runAgent } from "./runner";
import { SearchAgentMerchantSchema } from "./schema";

export async function runMerchantAgent(
  env: Env,
  merchantId: string,
  merchantSlug: string,
  options?: RunAgentOptions,
): Promise<MerchantDetail> {
  const details = await runAgent<Omit<MerchantDetail, "id" | "slug" | "logoPath" | "counts">>({
    env,
    merchantSlug,
    responseFormat: SearchAgentMerchantSchema as ResponseFormatJSONSchema,
    taskFocus: "Return only the merchant details (no subscriptions).",
    normalize: (raw) =>
      MerchantDetailResponseSchema.omit({
        id: true,
        slug: true,
        logoPath: true,
        counts: true,
      }).parse(raw),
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

  const merchant = MerchantDetailResponseSchema.parse({
    id: merchantId,
    slug: merchantSlug,
    ...details,
    logoPath,
    counts: { subscriptions: 0 }, // set counts to 0 because we don't know the number of subscriptions yet. it will be updated later.
  });

  return merchant;
}
