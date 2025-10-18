import { Hono } from "hono";
import { merchants } from "./routes/merchants.js";
import { subscriptions } from "./routes/subscriptions.js";

const app = new Hono<{ Bindings: Env }>();
const v1 = new Hono();

v1.route("/subscriptions", subscriptions);
v1.route("/merchants", merchants);

app.route("/v1", v1);

export { SearchAgent } from "./agent/search-agent";
export default app;
