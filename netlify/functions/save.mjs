import { wrap, readJson, json, fail, idOk, Refuse } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { clean } from '../lib/marking.mjs';
import { save } from '../lib/attempts.mjs';

export default wrap('save', async (req) => {
  const b = await readJson(req);
  const learner = idOk(b.learner), device = idOk(b.device);
  if (!learner || !device || !Number.isInteger(b.n) || b.n < 1 || b.n > 3 || !Number.isInteger(b.base) || b.base < 0) throw new Refuse(400, 'bad_save');
  const answers = clean(b.answers);
  const r = await save(store(), { learner, device, n: b.n, base: b.base, answers });
  return r.code === 200 ? json({ ok: true, revision: r.revision }) : fail(r.code, r.reason);
});
export const config = { path: '/api/save' };
