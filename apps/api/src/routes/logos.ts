import { Hono } from "hono";
import { getLogo } from "../agent/logo";

export const logos = new Hono<{ Bindings: Env }>();

logos.get("/:merchantDomain", async (c) => {
  const merchantDomain = c.req.param("merchantDomain");
  const logoKey = `${merchantDomain}.webp`;
  const object = await c.env.LOGOS.get(logoKey);
  if (object === null) {
    return c.json({ error: { code: "NOT_FOUND", message: "Not found" } }, 404);
  }
  const buffer = await object.arrayBuffer();
  const contentType = object.httpMetadata?.contentType ?? "image/webp";
  c.header("Content-Type", contentType);
  c.header("Content-Length", object.size.toString());
  return c.body(buffer);
});

logos.get("/:merchantDomain/update", async (c) => {
  const merchantDomain = c.req.param("merchantDomain");
  try {
    const logoPath = await getLogo(c.env, merchantDomain);
    return c.json({ message: "Logo updated", logoPath }, 200);
  } catch (error) {
    return c.json(
      {
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Unknown error",
        },
      },
      500,
    );
  }
});
