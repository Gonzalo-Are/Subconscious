import RAW from "./agent-prompt.md";

export function buildPrompt(params: {
  merchantName: string;
  maxToolCalls: number;
  taskFocus?: string;
}): string {
  const { merchantName, maxToolCalls, taskFocus } = params;
  return RAW.replace("{{merchant_name}}", merchantName)
    .replace("{{max_tool_calls}}", String(maxToolCalls))
    .replace("{{task_focus}}", taskFocus ?? "");
}
