import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { describe, expect, it } from "vitest";
import {
  injectBudgetWarnings,
  parseModelJson,
  truncatePreviousToolOutputs,
} from "../../src/agent/runner";

describe("runner helpers", () => {
  it("parseModelJson parses pure JSON", () => {
    expect(parseModelJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("parseModelJson extracts JSON from mixed content", () => {
    expect(parseModelJson('hello {"n":2} world')).toEqual({ n: 2 });
  });

  it("injectBudgetWarnings pushes messages at 0 and thresholds", () => {
    const msgs: Array<Record<string, unknown>> = [];
    injectBudgetWarnings(msgs as unknown as ChatCompletionMessageParam[], 0, [2, 1], false);
    expect(msgs[msgs.length - 1]?.role).toBe("system");
    expect(String(msgs[msgs.length - 1]?.content)).toContain("Tool-call budget exhausted");

    injectBudgetWarnings(msgs as unknown as ChatCompletionMessageParam[], 2, [2, 1], false);
    expect(String(msgs[msgs.length - 1]?.content)).toContain("Tool-call budget update");
  });

  it("truncatePreviousToolOutputs truncates tool outputs by id set", () => {
    const toolId = "tc_1";
    const msgs: Array<{ role: string; tool_call_id: string; content: string }> = [
      { role: "tool", tool_call_id: toolId, content: "x".repeat(100) },
      { role: "tool", tool_call_id: "tc_2", content: "ok" },
    ];
    truncatePreviousToolOutputs(
      msgs as unknown as ChatCompletionMessageParam[],
      new Set([toolId]),
      10,
    );
    expect((msgs[0].content as string).endsWith("…")).toBe(true);
    expect(msgs[1].content).toBe("ok");
  });
});
