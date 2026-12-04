import { wrap, readJson, json, fail, idOk, Refuse } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { reset } from '../lib/attempts.mjs';

export default wrap('reset', async (req) => {
  const b = await readJson(req, 1000);
  const learner = idOk(b.learner), device = idOk(b.device);
  if (!learner || !device || !Number.isInteger(b.n) || b.n < 1 || b.n > 3) throw new Refuse(400, 'bad_reset');
  const r = await reset(store(), { learner, device, n: b.n });
  return r.code === 200 ? json({ ok: true, revision: r.revision }) : fail(r.code, r.reason);
});
export const config = { path: '/api/reset' };
