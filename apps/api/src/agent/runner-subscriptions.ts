import {
  type MerchantSubscriptionsListResponse,
  MerchantSubscriptionsListResponseSchema,
} from "@project-bills/schemas";
import type { ResponseFormatJSONSchema } from "openai/resources/shared.mjs";
import { type RunAgentOptions, runAgent } from "./runner";
import { SearchAgentSubscriptionsSchema } from "./schema";

export async function runSearchAgent(
  env: Env,
  merchantSlug: string,
  options?: RunAgentOptions,
): Promise<MerchantSubscriptionsListResponse> {
  const subs = await runAgent<Omit<MerchantSubscriptionsListResponse, "nextCursor">>({
    env,
    merchantSlug,
    responseFormat: SearchAgentSubscriptionsSchema as ResponseFormatJSONSchema,
    taskFocus: "Find and return subscription list for the merchant. Only subscriptions.",
    normalize: (raw) =>
      MerchantSubscriptionsListResponseSchema.omit({ nextCursor: true }).parse(raw),
    options,
  });

  const response = {
    ...subs,
    nextCursor: null,
  };

  return response;
}
