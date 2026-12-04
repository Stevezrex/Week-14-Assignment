import { wrap, readJson, json, fail, idOk, Refuse } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { clean } from '../lib/marking.mjs';
import { submit } from '../lib/attempts.mjs';

export default wrap('submit', async (req) => {
  const b = await readJson(req);
  const learner = idOk(b.learner), device = idOk(b.device);
  if (!learner || !device || !Number.isInteger(b.n) || b.n < 1 || b.n > 3) throw new Refuse(400, 'bad_submit');
  const answers = clean(b.answers);
  const r = await submit(store(), { learner, device, n: b.n, answers });
  return r.code === 200 ? json({ ok: true, used: r.used }) : fail(r.code, r.reason);
});
export const config = { path: '/api/submit' };
