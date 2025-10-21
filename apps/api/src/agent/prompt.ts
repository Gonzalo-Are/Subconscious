import RAW from "./agent-prompt.md";

export function buildPrompt(params: {
  merchantSlug: string;
  maxToolCalls: number;
  taskFocus?: string;
}): string {
  const { merchantSlug, maxToolCalls, taskFocus } = params;
  return RAW.replace("{{merchant_slug}}", merchantSlug)
    .replace("{{max_tool_calls}}", String(maxToolCalls))
    .replace("{{task_focus}}", taskFocus ?? "");
}
