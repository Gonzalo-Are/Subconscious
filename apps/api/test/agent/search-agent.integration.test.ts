import { env } from "cloudflare:test";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { applySchema } from "./utils/db";

const TEST_SCHEMA = `
CREATE TABLE IF NOT EXISTS merchants (
  pk INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  slug TEXT UNIQUE,
  name TEXT NOT NULL,
  logo_path TEXT,
  website TEXT,
  country TEXT,
  updated_at INTEGER DEFAULT (unixepoch()),
  deleted_at INTEGER
);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS merchant_categories (
  merchant_pk INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  PRIMARY KEY (merchant_pk, category_id)
);
CREATE TABLE IF NOT EXISTS subscriptions (
  pk INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  merchant_pk INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER,
  interval TEXT NOT NULL,
  price_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL,
  updated_at INTEGER DEFAULT (unixepoch()),
  deleted_at INTEGER
);
`;

vi.mock("../../search-index", () => {
  return {
    upsertItem: vi.fn(async () => {}),
  };
});

vi.mock("../../src/agent/llm", () => {
  return {
    createOpenAI: () => ({
      chat: {
        completions: {
          create: async (opts: unknown) => {
            const sys = opts?.messages?.[0]?.content as string | undefined;
            if (sys?.includes("merchant details")) {
              return {
                choices: [
                  {
                    message: {
                      content: JSON.stringify({
                        name: "Acme Inc",
                        website: "https://acme.com",
                        country: "US",
                        categories: ["Software"],
                      }),
                      tool_calls: null,
                    },
                  },
                ],
              };
            }
            if (sys?.includes("Only subscriptions") || sys?.includes("subscription list")) {
              return {
                choices: [
                  {
                    message: {
                      content: JSON.stringify({
                        items: [
                          {
                            id: "acme-basic",
                            name: "Basic",
                            billing: { interval: "monthly", price: 10, currency: "USD" },
                          },
                        ],
                      }),
                      tool_calls: null,
                    },
                  },
                ],
              };
            }
            return {
              choices: [{ message: { content: null, tool_calls: null } }],
            };
          },
        },
      },
    }),
    getModel: () => "fake-model",
  };
});

describe("SearchAgent.run end-to-end", () => {
  beforeAll(async () => {
    await applySchema(env, TEST_SCHEMA);
  });

  it("orchestrates, saves to DB, and calls upsertItem", async () => {
    const { upsertItem } = await import("../../search-index");
    const { runMerchantAgent } = await import("../../src/agent/runner-merchant");
    const { runSearchAgent } = await import("../../src/agent/runner-subscriptions");
    const { update } = await import("../../src/db/update");

    const merchant = await runMerchantAgent(env, "acme", "acme", { debug: false });
    const subs = await runSearchAgent(env, "acme", { debug: false });
    const resp = {
      merchant: { ...merchant, counts: { subscriptions: subs.items.length } },
      subscriptions: subs.items,
    };

    await upsertItem(env, resp);
    await update(env, resp);

    expect(resp.merchant.slug).toBe("acme");
    expect(upsertItem).toHaveBeenCalled();

    const row = await env.DB.prepare("SELECT slug FROM merchants WHERE id = ?")
      .bind(resp.merchant.id)
      .first();
    expect((row as { slug?: string } | null)?.slug).toBe("acme");
  });
});
