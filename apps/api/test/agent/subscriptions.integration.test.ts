import { env } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";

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
            items: [
              {
                id: "acme-basic",
                name: "Basic",
                billing: { interval: "monthly", price: 10, currency: "USD" },
              },
            ],
          }),
        },
      ]),
    getModel: () => "fake-model",
  };
});

describe("runSearchAgent", () => {
  it("returns normalized subscriptions and null nextCursor", async () => {
    const { runSearchAgent } = await import("../../src/agent/runner-subscriptions");
    const resp = await runSearchAgent(env, "acme", { debug: false });
    expect(resp.items.length).toBe(1);
    expect(resp.nextCursor).toBeNull();
  });
});
