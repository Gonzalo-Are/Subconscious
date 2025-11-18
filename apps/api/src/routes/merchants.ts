import { MerchantWithSubscriptionsResponseSchema } from "@project-bills/schemas";
import { Hono } from "hono";
import { deleteMerchant as deleteMerchantFromTypesense, upsertItem } from "../../search-index";
import { listMerchantSlugs, removeMerchant, retrieve, update as updateDb } from "../db";
import { identifyMerchant } from "../intelligence";

export const merchants = new Hono<{ Bindings: Env }>();

merchants.post("/fuzzy-add", async (c) => {
  try {
    const body = await c.req.json<{ input: string }>();
    const { input } = body;
    if (!input) {
      return c.json({ error: { code: "BAD_REQUEST", message: "Input is required" } }, 400);
    }

    const result = await identifyMerchant(c.env, input);

    if (result.status === "invalid") {
      return c.json(
        { error: { code: "BAD_REQUEST", message: result.reason || "Invalid input" } },
        400,
      );
    }

    if (result.status === "found") {
      return c.json({ ...result.merchant, exists: true }, 409);
    }

    if (result.status === "new" && result.slug) {
      const agent = c.env.SEARCH_AGENTS.getByName(result.slug);
      const agentResult = await agent.run(result.slug);
      return c.json(agentResult, 200);
    }

    return c.json({ error: { code: "INTERNAL_SERVER_ERROR", message: "Unexpected result" } }, 500);
  } catch (err) {
    console.error("Fuzzy add failed", err);
    return c.json(
      { error: { code: "INTERNAL_SERVER_ERROR", message: "Internal server error" } },
      500,
    );
  }
});

merchants.get("/slugs", async (c) => {
  try {
    const slugs = await listMerchantSlugs(c.env);
    return c.json(slugs, 200);
  } catch (err) {
    console.error("Merchants list slugs failed", err);
    return c.json(
      { error: { code: "INTERNAL_SERVER_ERROR", message: "Internal server error" } },
      500,
    );
  }
});

merchants.post("/:merchantSlug/apply", async (c) => {
  const merchantSlug = c.req.param("merchantSlug");
  try {
    const body = await c.req.json();
    const parsed = MerchantWithSubscriptionsResponseSchema.parse(body);
    const merchantId = c.env.SEARCH_AGENTS.getByName(merchantSlug).id.toString();
    const safePayload = {
      ...parsed,
      merchant: {
        ...parsed.merchant,
        id: merchantId,
        slug: merchantSlug,
      },
    };
    await updateDb(c.env, safePayload);
    await upsertItem(c.env, safePayload);
    return c.json({ ok: true }, 200);
  } catch (err) {
    console.error("Merchants apply failed", err);
    return c.json({ error: { code: "BAD_REQUEST", message: "Invalid payload" } }, 400);
  }
});

merchants.get("/:merchantSlug", async (c) => {
  const merchantSlug = c.req.param("merchantSlug");
  try {
    const result = await retrieve(c.env, {
      merchantId: c.env.SEARCH_AGENTS.getByName(merchantSlug).id.toString(),
    });
    return c.json(result, 200);
  } catch (err) {
    console.error("Merchants retrieve failed", err);
    return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
  }
});

merchants.get("/:merchantSlug/update", async (c) => {
  const merchantSlug = c.req.param("merchantSlug");
  const agent = c.env.SEARCH_AGENTS.getByName(merchantSlug);
  const result = await agent.update(merchantSlug);
  return c.json(
    result ?? { error: { code: "INTERNAL_SERVER_ERROR", message: "Internal server error" } },
    result ? 200 : 500,
  );
});
merchants.get("/:merchantSlug/delete", async (c) => {
  const merchantSlug = c.req.param("merchantSlug");
  try {
    const merchantId = c.env.SEARCH_AGENTS.getByName(merchantSlug).id.toString();
    await Promise.all([
      removeMerchant(c.env, { merchantId }),
      deleteMerchantFromTypesense(c.env, merchantSlug),
    ]);
    return c.json({ ok: true }, 200);
  } catch (err) {
    console.error("Merchants delete failed", err);
    return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
  }
});
