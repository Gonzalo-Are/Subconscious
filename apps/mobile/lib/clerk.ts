export function isClerkAPIResponseError(
  err: unknown,
): err is { errors: { code: string; message: string; longMessage?: string }[] } {
  return typeof err === "object" && err !== null && "errors" in err && Array.isArray(err.errors);
}
