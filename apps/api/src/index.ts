import { Hono } from "hono";
import { cors } from "hono/cors";
import { logos } from "./routes/logos";
import { merchants } from "./routes/merchants";
import { subscriptions } from "./routes/subscriptions";

const app = new Hono<{ Bindings: Env }>();
app.use("/*", cors());
const v1 = new Hono();

v1.route("/subscriptions", subscriptions);
v1.route("/merchants", merchants);
v1.route("/logos", logos);

app.route("/v1", v1);

export { SearchAgent } from "./agent/search-agent";
export default app;
