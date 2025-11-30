import { DurableObject } from "cloudflare:workers";
import type {
  MerchantSubscriptionsListResponse,
  MerchantWithSubscriptionsResponse,
} from "@project-bills/schemas";
import { upsertItem } from "../../search-index";
import { update as updateDb } from "../db";
import { runMerchantAgent } from "./runner-merchant";
import { runSearchAgent } from "./runner-subscriptions";

export class SearchAgent extends DurableObject<Env> {
  merchantSlug: string | null = null;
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

  async run(merchantSlug?: string): Promise<MerchantWithSubscriptionsResponse> {
    this.merchantSlug = merchantSlug ?? this.merchantSlug;
    if (!this.merchantSlug) {
      throw new Error("Merchant name is required");
    }
    const response = await this.search(this.merchantSlug);
    await this.save(response);
    return response;
  }

  async search(merchantSlug: string): Promise<MerchantWithSubscriptionsResponse> {
    const [merchant, subs] = await Promise.all([
      runMerchantAgent(this.env, this.ctx.id.toString(), merchantSlug, {
        maxCycles: 12,
        maxToolCalls: 9,
        debug: true,
      }),
      runSearchAgent(this.env, merchantSlug, { maxCycles: 16, maxToolCalls: 10, debug: true }),
    ]);
    const response = {
      merchant: {
        ...merchant,
        counts: { subscriptions: subs.items.length },
      },
      subscriptions: subs.items,
    };

    await upsertItem(this.env, response);

    return response;
  }

  async save(response: MerchantWithSubscriptionsResponse): Promise<boolean> {
    let wasSuccessful = false;
    try {
      await updateDb(this.env, response);
      wasSuccessful = true;
    } catch (err) {
      console.error("SearchAgent save failed", err);
    }
    return wasSuccessful;
  }

  async update(merchantSlug?: string): Promise<MerchantWithSubscriptionsResponse> {
    return await this.run(merchantSlug);
  }
}
