export async function applySchema(env: Env, sql: string) {
  const statements = sql
    .split(/;\s*[\r\n]+/g)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const stmt of statements) {
    await env.DB.prepare(stmt).run();
  }
}
