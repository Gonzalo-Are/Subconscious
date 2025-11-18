import type { MerchantWithSubscriptionsResponse } from "@project-bills/schemas";
import Typesense from "typesense";

async function getClient(env: Env) {
  return new Typesense.Client({
    nodes: [
      {
        host: env.TYPESENSE_HOST,
        port: env.TYPESENSE_PORT ? Number(env.TYPESENSE_PORT) : 443,
        protocol: env.TYPESENSE_PROTOCOL ?? "https",
      },
    ],
    apiKey: env.TYPESENSE_API_KEY,
    connectionTimeoutSeconds: 10,
  });
}

export async function upsertItem(env: Env, item: MerchantWithSubscriptionsResponse) {
  const client = await getClient(env);
  const merchants = client.collections("merchants").documents();
  const subscriptions = client.collections("subscriptions").documents();

  await merchants.delete({ filter_by: `slug := ${item.merchant.slug}` });
  await merchants.upsert(item.merchant);

  try {
    await subscriptions.delete({ filter_by: `merchant_slug := ${item.merchant.slug}` });
    await subscriptions.import(
      item.subscriptions.map((s) => ({ ...s, merchant_slug: item.merchant.slug })),
      { action: "upsert" },
    );
  } catch (err) {
    const importResults = (err as { importResults?: object[] })?.importResults;
    const extra = importResults ? ` ${JSON.stringify(importResults)}` : "";
    throw new Error(`${(err as Error)?.message ?? "Unknown error"}${extra}`);
  }
}

export async function deleteMerchant(env: Env, merchantSlug: string) {
  const client = await getClient(env);
  const merchants = client.collections("merchants").documents();
  const subscriptions = client.collections("subscriptions").documents();

  await merchants.delete({ filter_by: `slug := ${merchantSlug}` });
  await subscriptions.delete({ filter_by: `merchant_slug := ${merchantSlug}` });
}

export async function searchMerchants(env: Env, query: string) {
  const client = await getClient(env);
  return client.collections("merchants").documents().search({
    q: query,
    query_by: "name,slug",
    per_page: 5,
  });
}
