import { env } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { stubFetchLogoFail, stubFetchLogoOk } from "./utils/fetch";

vi.mock("../../src/agent/llm", () => {
  function createOpenAIMock(sequence: Array<{ toolCalls?: unknown[]; content?: string }>) {
    let call = 0;
    return {
      chat: {
        completions: {
          create: async () => {
            const step = sequence[Math.min(call, sequence.length - 1)];
            call += 1;
            return {
              choices: [
                { message: { content: step.content ?? null, tool_calls: step.toolCalls ?? null } },
              ],
            };
          },
        },
      },
    };
  }
  return {
    createOpenAI: () =>
      createOpenAIMock([
        {
          content: JSON.stringify({
            name: "Acme Inc",
            website: "https://acme.com",
            country: "US",
            categories: ["Software"],
          }),
        },
      ]),
    getModel: () => "fake-model",
  };
});

describe("runMerchantAgent", () => {
  it("returns normalized merchant and falls back to default logo on fetch failure", async () => {
    stubFetchLogoFail(404);
    const { runMerchantAgent } = await import("../../src/agent/runner-merchant");
    const merchant = await runMerchantAgent(env, "acme-id", "acme", { debug: false });
    expect(merchant.slug).toBe("acme");
    expect(merchant.logoPath).toBe("/logos/default.webp");
    expect(merchant.counts.subscriptions).toBe(0);
  });

  it("saves a logo when fetch succeeds", async () => {
    const fetchMock = stubFetchLogoOk();
    const { runMerchantAgent } = await import("../../src/agent/runner-merchant");
    const m = await runMerchantAgent(env, "foo-id", "foo", { debug: false });
    expect(m.logoPath).toMatch(/^\/logos\/.+/);
    expect(fetchMock).toHaveBeenCalled();
  });
});
