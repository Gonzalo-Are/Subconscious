import { deepSearchRequest } from "../index";

declare const global: { fetch: jest.Mock };

describe("deepSearchRequest", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it("returns JSON on success", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    const res = await deepSearchRequest("hello");
    expect(res).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/merchants/fuzzy-add"),
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  it("maps 500 to a friendly message", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: "server boom" }),
    });
    await expect(deepSearchRequest("x")).rejects.toThrow(
      "We couldn't complete the deep search. Please try again in a moment.",
    );
  });

  it("maps 409 to a conflict message", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({}),
    });
    await expect(deepSearchRequest("x")).rejects.toThrow(
      "A matching merchant already exists. Try refreshing results.",
    );
  });

  it("maps 400 to body message when present", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: { message: "Bad input" } }),
    });
    await expect(deepSearchRequest("x")).rejects.toThrow("Bad input");
  });

  it("maps 400 to default when body missing/unparsable", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => {
        throw new Error("parse error");
      },
    });
    await expect(deepSearchRequest("x")).rejects.toThrow("Invalid request.");
  });

  it("maps other errors to a generic failure", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    });
    await expect(deepSearchRequest("x")).rejects.toThrow(
      "Deep search failed. Please check the query and try again.",
    );
  });
});
