import { wrap, readJson, json, fail, str, idOk, Refuse } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { resolve } from '../lib/identity.mjs';
import { enter } from '../lib/attempts.mjs';

export default wrap('start', async (req) => {
  const b = await readJson(req, 2000);
  const name = str(b.name, 2, 80), email = str(b.email, 5, 120, /^[^\s@]+@[^\s@]+\.[^\s@]+$/), device = idOk(b.device);
  if (!name || !email || !device || !/[A-Za-z0-9]/.test(name) || (b.begin !== undefined && typeof b.begin !== 'boolean')) throw new Refuse(400, 'bad_login');
  const s = store(), who = await resolve(s, { name, email });
  if (who.refused) return fail(who.refused === 'gone' ? 404 : 409, who.refused);
  const r = await enter(s, who.id, who.name, device, b.begin === true);
  return r.refused ? fail(409, r.refused) : json({ ok: true, ...r });
});
export const config = { path: '/api/start' };
