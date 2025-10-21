import { Client } from "typesense";
import type { MerchantWithSubscriptionsResponse } from "../src/schemas";

async function getClient(env: Env) {
  return new Client({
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
  try {
    await client.collections("merchants").documents().upsert(item.merchant);
    await client
      .collections("subscriptions")
      .documents()
      .import(
        item.subscriptions.map((s) => {
          return { ...s, merchant_slug: item.merchant.slug };
        }),
      );
  } catch (error) {
    console.error("Error upserting item", error);
    const importResults = (error as { importResults?: object[] })?.importResults;
    console.log(importResults);
    throw new Error(
      `${error instanceof Error ? error.message : "Unknown error"} ${JSON.stringify(importResults)}`,
    );
  }
}
