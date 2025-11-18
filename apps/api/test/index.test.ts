import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("Basic Test", () => {
  it("should pass", () => {
    expect(1 + 1).toBe(2);
  });

  it("has access to environment variables", () => {
    // This checks if the Cloudflare environment is correctly mocked
    expect(env).toBeDefined();
  });
});
