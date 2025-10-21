import { Hono } from "hono";
import { retrieveSubscription } from "../db";

export const subscriptions = new Hono<{ Bindings: Env }>();

subscriptions.get("/autocomplete", (c) => c.json([]));

subscriptions.get("/search", (c) => c.json({ items: [], nextCursor: null }));

subscriptions.get("/:subscriptionId", async (c) => {
  const subscriptionId = c.req.param("subscriptionId");
  try {
    const result = await retrieveSubscription(c.env, { subscriptionId });
    return c.json(result, 200);
  } catch (err) {
    console.error("Subscriptions retrieve failed", err);
    return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
  }
});
