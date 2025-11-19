import { env } from "cloudflare:test";
import type { MerchantWithSubscriptionsResponse } from "@project-bills/schemas";
import type { ResponseFormatJSONSchema } from "openai/resources/shared.mjs";
import { describe, expect, it, vi } from "vitest";

describe("error cases", () => {
  it("runAgent throws when tool budget exhausted without final JSON", async () => {
    vi.resetModules();
    vi.doMock("../../src/agent/llm", () => {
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
                    {
                      message: {
                        content: step.content ?? null,
                        tool_calls: step.toolCalls ?? null,
                      },
                    },
                  ],
                };
              },
            },
          },
        };
      }
      // Always returns a tool call, never final JSON
      return {
        createOpenAI: () =>
          createOpenAIMock([
            {
              toolCalls: [
                { id: "t1", type: "function", function: { name: "search", arguments: "{}" } },
              ],
            },
          ]),
        getModel: () => "fake-model",
      };
    });
    const { runAgent } = await import("../../src/agent/runner");
    await expect(
      runAgent({
        env,
        merchantSlug: "acme",
        responseFormat: {
          type: "json_schema",
          json_schema: { name: "X", schema: { type: "object" } },
        } as ResponseFormatJSONSchema,
        taskFocus: "x",
        normalize: (x: unknown): unknown => x,
        options: { maxCycles: 2, maxToolCalls: 1, debug: false },
      }),
    ).rejects.toThrow(/failed to produce/i);
  });

  it("typesense import error surfaces extra importResults details", async () => {
    vi.resetModules();
    vi.doMock("typesense", () => {
      const calls: unknown[] = [];
      class Documents {
        delete = async () => {};
        upsert = async () => {};
        import = async () => {
          const err = new Error("Import failed") as Error & { importResults?: unknown[] };
          err.importResults = [{ success: false, error: "bad doc" }];
          throw err;
        };
      }
      class Client {
        collections() {
          return { documents: () => new Documents() };
        }
      }
      return { default: { Client, __calls: calls } };
    });
    const { upsertItem } = await import("../../search-index");
    const payload = {
      merchant: {
        id: "acme",
        slug: "acme",
        name: "Acme",
        logoPath: "/logos/acme.webp",
        website: "https://acme.com",
        country: "US",
        categories: [],
        counts: { subscriptions: 1 },
      },
      subscriptions: [
        {
          id: "acme-basic",
          name: "Basic",
          billing: { interval: "monthly", price: 10, currency: "USD" },
        },
      ],
    } as MerchantWithSubscriptionsResponse;
    await expect(upsertItem(env, payload)).rejects.toThrow(/Import failed/);
  });
});
