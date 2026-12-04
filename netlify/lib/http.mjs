import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { Bad } from './marking.mjs';

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const fail = (status, reason, headers) => json({ ok: false, reason }, status, headers);

// One line per failure: the function, the step and the reason. No names or emails.
export const log = (fn, step, reason) => console.log(JSON.stringify({ fn, step, reason: String(reason).slice(0, 120) }));

export class Refuse extends Error { constructor(status, reason) { super(reason); this.status = status; this.reason = reason; } }

// Reads and parses the body before any Blob read. Throws Refuse on a malformed request.
export async function readJson(req, max = 60000) {
  if (req.method !== 'POST') throw new Refuse(405, 'method');
  const text = await req.text();
  if (text.length > max) throw new Refuse(413, 'too_big');
  let body;
  try { body = JSON.parse(text); } catch { throw new Refuse(400, 'bad_json'); }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new Refuse(400, 'bad_shape');
  return body;
}

export const str = (v, min, max, re) => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length >= min && t.length <= max && (!re || re.test(t)) ? t : null;
};
export const idOk = (v) => str(v, 8, 64, /^[A-Za-z0-9-]+$/);

export function wrap(name, fn) {
  return async (req, ctx) => {
    try { return await fn(req, ctx); }
    catch (e) {
      if (e instanceof Refuse) { log(name, 'refuse', e.reason); return fail(e.status, e.reason); }
      if (e instanceof Bad) { log(name, 'refuse', e.reason); return fail(422, e.reason); }
      log(name, 'unhandled', e?.message || e);
      return fail(500, 'server');
    }
  };
}

// Assessor session: a signed cookie, HttpOnly, Secure, SameSite=Strict, eight hours.
const sha = (s) => createHash('sha256').update(s).digest();
export const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const sign = (v, secret) => createHmac('sha256', secret).update(v).digest('hex');
export function sessionCookie(secret, now = Date.now()) {
  const exp = String(now + 8 * 3600 * 1000);
  return `w14a=${exp}.${sign(exp, secret)}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict`;
}
export const clearCookie = () => 'w14a=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict';
export function hasSession(req, secret, now = Date.now()) {
  const m = /(?:^|;\s*)w14a=(\d+)\.([a-f0-9]{64})/.exec(req.headers.get('cookie') || '');
  if (!m || Number(m[1]) < now) return false;
  return same(m[2], sign(m[1], secret));
}
const env = (k) => (typeof Netlify !== 'undefined' ? Netlify.env.get(k) : process.env[k]) || '';
export function assessorEnv() {
  const pass = env('ASSESSOR_PASSCODE'), secret = env('SESSION_SECRET');
  if (pass.length < 16 || secret.length < 16) throw new Refuse(500, 'not_configured');
  return { pass, secret };
}
