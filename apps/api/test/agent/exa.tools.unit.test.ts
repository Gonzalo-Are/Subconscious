import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("exa-js", () => {
  const searchAndContents = vi.fn(async () => ({}));
  const getContents = vi.fn(async () => ({}));
  const Exa = vi.fn(() => ({
    searchAndContents,
    getContents,
  }));
  return { default: Exa, __searchAndContents: searchAndContents, __getContents: getContents };
});

describe("Exa tools arg shaping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("search merges optional arrays into options only when provided", async () => {
    const { search } = await import("../../src/agent/tools/exa");
    const exaModule = (await import("exa-js")) as unknown as {
      default: unknown;
      __searchAndContents: import("vitest").Mock;
      __getContents: import("vitest").Mock;
    };

    await search(env, {
      query: "site:example.com pricing",
      includeDomains: ["example.com"],
      includeText: ["pricing"],
      excludeDomains: [],
      excludeText: undefined,
    });

    expect(exaModule.default).toBeDefined();
    expect(exaModule.__searchAndContents).toHaveBeenCalledTimes(1);
    const [query, options] = exaModule.__searchAndContents.mock.calls[0] as [
      string,
      Record<string, unknown>,
    ];
    expect(query).toBe("site:example.com pricing");
    expect(options.includeDomains).toEqual(["example.com"]);
    expect(options.includeText).toEqual(["pricing"]);
    expect(options).not.toHaveProperty("excludeText");
  });
});
