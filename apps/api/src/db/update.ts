import {
  type MerchantWithSubscriptionsResponse,
  MerchantWithSubscriptionsResponseSchema,
} from "@project-bills/schemas";

async function upsertMerchant(
  env: Env,
  merchant: MerchantWithSubscriptionsResponse["merchant"],
): Promise<number> {
  await env.DB.prepare(
    `INSERT INTO merchants (id, slug, name, logo_path, website, country, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL)
         ON CONFLICT(id) DO UPDATE SET
           slug = excluded.slug,
           name = excluded.name,
           logo_path = excluded.logo_path,
           website = excluded.website,
           country = excluded.country,
           deleted_at = NULL,
           updated_at = unixepoch()`,
  )
    .bind(
      merchant.id,
      merchant.slug ?? null,
      merchant.name,
      merchant.logoPath ?? null,
      merchant.website ?? null,
      merchant.country ?? null,
    )
    .run();

  const pkQuery = await env.DB.prepare("SELECT pk FROM merchants WHERE id = ?")
    .bind(merchant.id)
    .all();
  const merchantPk = (pkQuery.results?.[0] as { pk: number } | undefined)?.pk;
  if (!merchantPk) {
    throw new Error("FAILED_TO_RESOLVE_MERCHANT_PK");
  }
  return merchantPk;
}

async function upsertCategory(env: Env, name: string): Promise<number> {
  await env.DB.prepare(
    `INSERT INTO categories (name)
		 VALUES (?)
		 ON CONFLICT(name) DO UPDATE SET
		   name = excluded.name`,
  )
    .bind(name)
    .run();

  const q = await env.DB.prepare("SELECT id FROM categories WHERE name = ?").bind(name).all();
  const id = (q.results?.[0] as { id: number } | undefined)?.id;
  if (!id) {
    throw new Error("FAILED_TO_RESOLVE_CATEGORY_ID");
  }
  return id;
}

async function linkMerchantCategory(
  env: Env,
  merchantPk: number,
  categoryId: number,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO merchant_categories (merchant_pk, category_id)
		 VALUES (?, ?)
		 ON CONFLICT(merchant_pk, category_id) DO NOTHING`,
  )
    .bind(merchantPk, categoryId)
    .run();
}

async function clearMerchantCategories(env: Env, merchantPk: number): Promise<void> {
  await env.DB.prepare("DELETE FROM merchant_categories WHERE merchant_pk = ?")
    .bind(merchantPk)
    .run();
}

async function upsertSubscription(
  env: Env,
  merchantPk: number,
  sub: MerchantWithSubscriptionsResponse["subscriptions"][number],
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO subscriptions (id, merchant_pk, name, description, category_id, interval, price_cents, currency, deleted_at)
		 VALUES (?, ?, ?, NULL, NULL, ?, ?, ?, NULL)
		 ON CONFLICT(id) DO UPDATE SET
		   merchant_pk = excluded.merchant_pk,
		   name = excluded.name,
           description = NULL,
           category_id = NULL,
		   interval = excluded.interval,
		   price_cents = excluded.price_cents,
		   currency = excluded.currency,
		   deleted_at = NULL,
		   updated_at = unixepoch()`,
  )
    .bind(
      sub.id,
      merchantPk,
      sub.name,
      sub.billing.interval,
      sub.billing.price,
      sub.billing.currency,
    )
    .run();
}

async function deleteMissingSubscriptions(
  env: Env,
  merchantPk: number,
  keepIds: string[],
): Promise<void> {
  if (keepIds.length === 0) {
    await env.DB.prepare("DELETE FROM subscriptions WHERE merchant_pk = ?").bind(merchantPk).run();
    return;
  }

  const placeholders = keepIds.map(() => "?").join(", ");
  const sql = `DELETE FROM subscriptions WHERE merchant_pk = ? AND id NOT IN (${placeholders})`;
  await env.DB.prepare(sql)
    .bind(merchantPk, ...keepIds)
    .run();
}

export async function update(env: Env, payload: unknown): Promise<void> {
  const parsed = MerchantWithSubscriptionsResponseSchema.parse(payload);

  const merchantPk = await upsertMerchant(env, parsed.merchant);

  await clearMerchantCategories(env, merchantPk);
  for (const categoryName of parsed.merchant.categories) {
    const categoryId = await upsertCategory(env, categoryName);
    await linkMerchantCategory(env, merchantPk, categoryId);
  }

  await deleteMissingSubscriptions(
    env,
    merchantPk,
    parsed.subscriptions.map((s) => s.id),
  );
  for (const sub of parsed.subscriptions) {
    await upsertSubscription(env, merchantPk, sub);
  }
}

export async function removeMerchant(env: Env, ops: { merchantId: string }): Promise<void> {
  await env.DB.prepare("DELETE FROM merchants WHERE id = ?").bind(ops.merchantId).run();
}
