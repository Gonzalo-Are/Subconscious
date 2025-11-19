import { env } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { update } from "../../src/db/update";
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

describe("DB update integration", () => {
  beforeAll(async () => {
    await applySchema(env, TEST_SCHEMA);
  });

  it("upserts merchant, categories, and subscriptions", async () => {
    const payload = {
      merchant: {
        id: "acme",
        slug: "acme",
        name: "Acme",
        logoPath: "/logos/acme.webp",
        website: "https://acme.com",
        country: "US",
        categories: ["Software"],
        counts: { subscriptions: 1 },
      },
      subscriptions: [
        {
          id: "acme-basic",
          name: "Basic",
          billing: { interval: "monthly", price: 10, currency: "USD" },
        },
      ],
    };

    await update(env, payload as unknown);

    const m = await env.DB.prepare("SELECT slug, name FROM merchants WHERE id = ?")
      .bind("acme")
      .first();
    expect((m as { slug?: string } | null)?.slug).toBe("acme");

    const s = await env.DB.prepare("SELECT id, interval FROM subscriptions WHERE id = ?")
      .bind("acme-basic")
      .first();
    expect((s as { id?: string } | null)?.id).toBe("acme-basic");
  });
});
