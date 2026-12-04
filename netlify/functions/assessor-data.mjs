import { wrap, readJson, json, fail, log, Refuse, same, sessionCookie, clearCookie, hasSession, assessorEnv } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { typedPieces, MAX } from '../lib/marking.mjs';

const LOCK = 'lock/assessor', TRIES = 5, LOCK_MS = 15 * 60 * 1000;
const norm = (e) => String(e ?? '').replace(/^W\//, '').replaceAll('"', '');

async function signIn(s, pass, secret, given) {
  const lock = await s.get(LOCK, { type: 'json' });
  if (lock && lock.until > Date.now()) return fail(429, 'locked');
  if (typeof given !== 'string' || given.length > 200 || !same(pass, given)) {
    const fails = (lock?.fails || 0) + 1;
    await s.setJSON(LOCK, { fails: fails >= TRIES ? 0 : fails, until: fails >= TRIES ? Date.now() + LOCK_MS : 0 });
    log('assessor-data', 'signin', 'wrong_passcode');
    return fail(401, 'wrong');
  }
  if (lock && lock.fails) await s.setJSON(LOCK, { fails: 0, until: 0 });
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie(secret) });
}

// What the dashboard needs from a record. Answers stay on the server.
const slim = (key, d) => (key.startsWith('learner/')
  ? { name: d.name, email: d.firstEmail }
  : { status: d.status, source: d.source, submitted: d.submitted, score: d.score, typed: typedPieces(d.answers) });

// Sends only records whose version differs from the one the browser already holds.
async function refresh(s, have) {
  const lists = await Promise.all([s.list({ prefix: 'learner/' }), s.list({ prefix: 'attempt/' })]);
  const all = lists.flatMap((l) => l.blobs), need = all.filter((x) => norm(have[x.key]) !== norm(x.etag)), changed = [];
  for (let i = 0; i < need.length; i += 25) {
    const got = await Promise.all(need.slice(i, i + 25).map((x) => s.getWithMetadata(x.key, { type: 'json' })));
    got.forEach((g, j) => { if (g) changed.push({ key: need[i + j].key, etag: g.etag, data: slim(need[i + j].key, g.data) }); });
  }
  return { ok: true, keys: all.map((x) => x.key), changed, max: MAX };
}

export default wrap('assessor-data', async (req) => {
  const { pass, secret } = assessorEnv();
  const b = await readJson(req, 80000);
  const s = store();
  if (b.action === 'login') return signIn(s, pass, secret, b.passcode);
  if (b.action === 'logout') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
  if (!hasSession(req, secret)) return fail(401, 'signin');
  if (b.action !== 'refresh' || b.have === null || typeof b.have !== 'object' || Array.isArray(b.have)) throw new Refuse(400, 'bad_action');
  return json(await refresh(s, b.have));
});
export const config = { path: '/api/assessor-data' };
