// auth.mjs — bearer-token check for the Code Mode gateway.
// Constant-time comparison; an empty configured token never authenticates.
import { timingSafeEqual } from 'node:crypto';

/**
 * @param {string | undefined} header - the raw Authorization header
 * @param {string} token - the configured gateway token
 * @returns {boolean}
 */
export function authHeaderMatches(header, token) {
  if (typeof header !== 'string' || typeof token !== 'string' || !token) return false;
  const a = Buffer.from(header, 'utf8');
  const b = Buffer.from(`Bearer ${token}`, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
