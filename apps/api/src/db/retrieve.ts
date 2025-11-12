import {
  type MerchantWithSubscriptionsResponse,
  MerchantWithSubscriptionsResponseSchema,
  type SubscriptionDetail,
  SubscriptionDetailSchema,
} from "@project-bills/schemas";

type MerchantRow = {
  pk: number;
  id: string;
  slug: string | null;
  name: string;
  logo_path: string | null;
  website: string | null;
  country: string | null;
  created_at: number;
  updated_at: number;
};

type SubscriptionRow = {
  id: string;
  name: string;
  interval: "monthly" | "yearly";
  price_cents: number;
  currency: string;
};

async function loadMerchantById(env: Env, merchantId: string): Promise<MerchantRow> {
  const merchantQuery = await env.DB.prepare(
    `SELECT pk, id, slug, name, logo_path, website, country, created_at, updated_at
		 FROM merchants
		 WHERE id = ? AND deleted_at IS NULL`,
  )
    .bind(merchantId)
    .all();

  const merchantRow = merchantQuery.results?.[0] as MerchantRow | undefined;
  if (!merchantRow) {
    throw new Error("MERCHANT_NOT_FOUND");
  }
  return merchantRow;
}

async function loadCategories(env: Env, merchantPk: number): Promise<string[]> {
  const categoriesQuery = await env.DB.prepare(
    `SELECT c.name AS name
		 FROM merchant_categories mc
		 JOIN categories c ON c.id = mc.category_id
		 WHERE mc.merchant_pk = ?`,
  )
    .bind(merchantPk)
    .all();
  const categoryRows = (categoriesQuery.results ?? []) as Array<{ name: string }>;
  return categoryRows.map((r) => r.name);
}

async function countSubscriptions(env: Env, merchantPk: number): Promise<number> {
  const subsCountQuery = await env.DB.prepare(
    `SELECT COUNT(1) AS cnt
		 FROM subscriptions
		 WHERE merchant_pk = ? AND deleted_at IS NULL`,
  )
    .bind(merchantPk)
    .all();
  return Number((subsCountQuery.results?.[0] as { cnt: number } | undefined)?.cnt ?? 0);
}

async function loadSubscriptions(env: Env, merchantPk: number): Promise<SubscriptionRow[]> {
  const subsQuery = await env.DB.prepare(
    `SELECT id, name, interval, price_cents, currency
		 FROM subscriptions
		 WHERE merchant_pk = ? AND deleted_at IS NULL
		 ORDER BY name`,
  )
    .bind(merchantPk)
    .all();
  return (subsQuery.results ?? []) as SubscriptionRow[];
}

export async function retrieve(
  env: Env,
  ops: { merchantId: string },
): Promise<MerchantWithSubscriptionsResponse> {
  const { merchantId } = ops;

  const merchantRow = await loadMerchantById(env, merchantId);
  const [categories, subscriptionsCount, subscriptionRows] = await Promise.all([
    loadCategories(env, merchantRow.pk),
    countSubscriptions(env, merchantRow.pk),
    loadSubscriptions(env, merchantRow.pk),
  ]);

  const subscriptions = subscriptionRows.map((r) => ({
    id: r.id,
    name: r.name,
    billing: {
      interval: r.interval,
      price: r.price_cents,
      currency: r.currency,
    },
  }));

  const payload = {
    merchant: {
      id: merchantRow.id,
      slug: merchantRow.slug ?? undefined,
      name: merchantRow.name,
      logoPath: merchantRow.logo_path ?? undefined,
      website: merchantRow.website ?? undefined,
      country: merchantRow.country ?? undefined,
      categories,
      counts: { subscriptions: subscriptionsCount },
    },
    subscriptions,
  };

  return MerchantWithSubscriptionsResponseSchema.parse(payload);
}

export async function retrieveSubscription(
  env: Env,
  ops: { subscriptionId: string },
): Promise<SubscriptionDetail> {
  const { subscriptionId } = ops;

  const query = await env.DB.prepare(
    `SELECT
      s.id AS sub_id,
      s.name AS sub_name,
      s.description AS sub_desc,
      s.interval AS sub_interval,
      s.price_cents AS sub_price_cents,
      s.currency AS sub_currency,
      c.name AS category_name,
      m.id AS merchant_id,
      m.slug AS merchant_slug,
      m.name AS merchant_name,
      m.logo_path AS merchant_logo_path,
      m.website AS merchant_website,
      m.country AS merchant_country
     FROM subscriptions s
     JOIN merchants m ON m.pk = s.merchant_pk
     LEFT JOIN categories c ON c.id = s.category_id
     WHERE s.id = ? AND s.deleted_at IS NULL AND m.deleted_at IS NULL`,
  )
    .bind(subscriptionId)
    .all();

  const row = query.results?.[0] as
    | {
        sub_id: string;
        sub_name: string;
        sub_desc: string | null;
        sub_interval: "monthly" | "yearly";
        sub_price_cents: number;
        sub_currency: string;
        category_name: string | null;
        merchant_id: string;
        merchant_slug: string | null;
        merchant_name: string;
        merchant_logo_path: string | null;
        merchant_website: string | null;
        merchant_country: string | null;
      }
    | undefined;

  if (!row) {
    throw new Error("SUBSCRIPTION_NOT_FOUND");
  }

  const payload = {
    id: row.sub_id,
    name: row.sub_name,
    description: row.sub_desc ?? undefined,
    billing: {
      interval: row.sub_interval,
      price: row.sub_price_cents,
      currency: row.sub_currency,
    },
    category: row.category_name ?? undefined,
    merchant: {
      id: row.merchant_id,
      slug: row.merchant_slug ?? undefined,
      name: row.merchant_name,
      logoPath: row.merchant_logo_path ?? undefined,
      website: row.merchant_website ?? undefined,
      country: row.merchant_country ?? undefined,
    },
  };

  return SubscriptionDetailSchema.parse(payload);
}

export async function listMerchantSlugs(env: Env): Promise<string[]> {
  const query = await env.DB.prepare(
    "SELECT slug FROM merchants WHERE slug IS NOT NULL AND deleted_at IS NULL ORDER BY slug",
  ).all();
  const rows = (query.results ?? []) as Array<{ slug: string }>;
  return rows.map((r) => r.slug);
}
