import { act, render, waitFor } from "@testing-library/react-native";
import React, { useEffect } from "react";
import { useDeepSearch } from "../index";

declare const global: { fetch: jest.Mock };

type API = ReturnType<typeof useDeepSearch>;
let latest: API | null = null;

function TestComponent() {
  const api = useDeepSearch();
  useEffect(() => {
    latest = api;
  }, [api]);
  return null;
}

describe("useDeepSearch", () => {
  beforeEach(() => {
    latest = null;
    global.fetch = jest.fn();
  });

  it("transitions idle -> running -> succeeded", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    render(<TestComponent />);
    expect(latest?.state.status).toBe("idle");

    await act(async () => {
      await latest?.start("q1");
    });

    await waitFor(() => {
      expect(latest?.state.status).toBe("succeeded");
    });
  });

  it("sets failed state on error", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });
    render(<TestComponent />);
    await act(async () => {
      await latest?.start("q2");
    });
    await waitFor(() => {
      expect(latest?.state.status).toBe("failed");
      expect((latest?.state as { error?: unknown }).error).toBeDefined();
    });
  });

  it("prevents double start while running", async () => {
    let resolve: (value?: unknown) => void;
    const promise = new Promise((r: (value?: unknown) => void) => {
      resolve = r;
    });
    (global.fetch as jest.Mock).mockReturnValueOnce(promise).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    });

    render(<TestComponent />);
    act(() => {
      void latest?.start("once");
      void latest?.start("twice");
    });
    await act(async () => {
      resolve();
    });
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  it("retry repeats the last query after failed/succeeded", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: { message: "bad" } }),
    });
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    });

    render(<TestComponent />);
    await act(async () => {
      await latest?.start("keep-me");
    });
    await waitFor(() => {
      expect(latest?.state.status).toBe("failed");
    });
    await act(async () => {
      latest?.retry();
    });
    await waitFor(() => {
      expect(latest?.state.status).toBe("succeeded");
    });
    const secondCall = (global.fetch as jest.Mock).mock.calls[1];
    expect(JSON.parse(secondCall[1].body)).toEqual({ input: "keep-me" });
  });

  it("dismiss resets to idle", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    render(<TestComponent />);
    await act(async () => {
      await latest?.start("q3");
    });
    await waitFor(() => {
      expect(latest?.state.status).toBe("succeeded");
    });
    act(() => {
      latest?.dismiss();
    });
    expect(latest?.state.status).toBe("idle");
  });
});
