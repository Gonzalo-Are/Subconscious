import { API_BASE_V1 } from "@/constants/env";
import { useCallback, useRef, useState } from "react";

export type DeepSearchState =
  | { status: "idle" }
  | { status: "running"; query: string }
  | { status: "succeeded"; query: string; result?: unknown }
  | { status: "failed"; query: string; error: string };

export async function deepSearchRequest(query: string): Promise<unknown> {
  const res = await fetch(`${API_BASE_V1}/merchants/fuzzy-add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input: query }),
  });
  if (!res.ok) {
    const status = res.status;
    let messageFromBody: string | undefined;
    try {
      const data = (await res.json()) as unknown;
      messageFromBody =
        (data as { error?: { message?: string } })?.error?.message ||
        (data as { message?: string })?.message ||
        undefined;
    } catch {
      // ignore body parse failures
    }

    if (status === 500) {
      throw new Error("We couldn't complete the deep search. Please try again in a moment.");
    }
    if (status === 409) {
      throw new Error("A matching merchant already exists. Try refreshing results.");
    }
    if (status === 400) {
      throw new Error(messageFromBody || "Invalid request.");
    }
    throw new Error("Deep search failed. Please check the query and try again.");
  }
  return res.json() as Promise<unknown>;
}

export function useDeepSearch() {
  const [state, setState] = useState<DeepSearchState>({ status: "idle" });
  const isRunningRef = useRef(false);

  const start = useCallback(async (query: string) => {
    if (isRunningRef.current) {
      return;
    }
    isRunningRef.current = true;
    setState({ status: "running", query });
    try {
      const data = await deepSearchRequest(query);
      setState({ status: "succeeded", query, result: data });
    } catch (err) {
      const message = (err as Error)?.message ?? "Unknown error";
      setState({ status: "failed", query, error: message });
    }
    isRunningRef.current = false;
  }, []);

  const retry = useCallback(() => {
    setState((s) => {
      if (s.status === "failed" || s.status === "succeeded") {
        void start(s.query);
      }
      return s;
    });
  }, [start]);

  const dismiss = useCallback(() => setState({ status: "idle" }), []);

  return { state, start, retry, dismiss };
}
