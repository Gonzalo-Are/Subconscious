import { Hono } from "hono";
import { retrieve } from "../db";

export const merchants = new Hono<{ Bindings: Env }>();

merchants.get("/:merchantSlug", async (c) => {
  const merchantSlug = c.req.param("merchantSlug");
  const result = await retrieve(c.env, {
    merchantId: c.env.SEARCH_AGENTS.getByName(merchantSlug).id.toString(),
  });
  return c.json(result ?? { error: { code: "NOT_FOUND", message: "Not found" } }, 404);
});
