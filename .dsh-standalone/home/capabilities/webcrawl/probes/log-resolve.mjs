import { appendFileSync } from 'node:fs';
const LOG = new URL('./resolved.log', import.meta.url).pathname;
export async function resolve(specifier, context, next) {
  const r = await next(specifier, context);
  try { appendFileSync(LOG, r.url + '\n'); } catch {}
  return r;
}
