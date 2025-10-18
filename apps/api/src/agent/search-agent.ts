import { DurableObject } from "cloudflare:workers";
import { retrieve, update } from "../db";
import type { MerchantWithSubscriptionsResponse } from "../schemas";

export class SearchAgent extends DurableObject<Env> {
  /**
   * The constructor is invoked once upon creation of the Durable Object, i.e. the first call to
   * 	`DurableObjectStub::get` for a given identifier (no-op constructors can be omitted)
   *
   * @param ctx - The interface for interacting with Durable Object state
   * @param env - The interface to reference bindings declared in wrangler.jsonc
   */
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    console.log("SearchAgent constructor");
  }

  async run(): Promise<string> {
    console.log("SearchAgent run");
    await this.search("query");
    await this.save();
    return "Run complete";
  }

  async search(query: string): Promise<string> {
    console.log("SearchAgent search", query);
    return "Search result";
  }

  async save(): Promise<boolean> {
    console.log("SearchAgent save");
    return true;
  }

  async update(): Promise<string> {
    console.log("SearchAgent update");
    await this.run();
    return "Updated";
  }
}
