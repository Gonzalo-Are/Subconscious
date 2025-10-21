import { DurableObject } from "cloudflare:workers";
import type {
  MerchantSubscriptionsListResponse,
  MerchantWithSubscriptionsResponse,
} from "../schemas";
import { runMerchantAgent } from "./runner-merchant";
import { runSearchAgent } from "./runner-subscriptions";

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

  async run(): Promise<MerchantWithSubscriptionsResponse> {
    return await this.search("query");
  }

  async search(merchantName: string): Promise<MerchantWithSubscriptionsResponse> {
    const [merchant, subs] = await Promise.all([
      runMerchantAgent(this.env, merchantName, { maxCycles: 6, maxToolCalls: 3, debug: true }),
      runSearchAgent(this.env, merchantName, { maxCycles: 8, maxToolCalls: 4, debug: true }),
    ]);
    return {
      merchant: {
        ...merchant,
        counts: { subscriptions: subs.items.length },
      },
      subscriptions: subs.items,
    };
  }

  async save(): Promise<boolean> {
    console.log("SearchAgent save");
    return true;
  }

  async update(): Promise<MerchantWithSubscriptionsResponse> {
    return await this.run();
  }
}
