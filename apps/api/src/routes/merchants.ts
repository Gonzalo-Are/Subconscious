import { Hono } from "hono";

export const merchants = new Hono();

merchants.get("/:merchantId", (c) => {
  return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
});

merchants.get("/:merchantId/subscriptions", (c) => {
  return c.json({ items: [], nextCursor: null });
});
