import { Hono } from "hono";

export const subscriptions = new Hono<{ Bindings: Env }>();

subscriptions.get("/autocomplete", (c) => c.json([]));

subscriptions.get("/search", (c) => c.json({ items: [], nextCursor: null }));

subscriptions.get("/:subscriptionId", (c) => {
  return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
});
