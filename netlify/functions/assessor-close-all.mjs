import { wrap, readJson, json, fail, hasSession, assessorEnv } from '../lib/http.mjs';
import { store } from '../lib/store.mjs';
import { closeAll } from '../lib/attempts.mjs';

export default wrap('assessor-close-all', async (req) => {
  const { secret } = assessorEnv();
  await readJson(req, 100);
  if (!hasSession(req, secret)) return fail(401, 'signin');
  return json({ ok: true, closed: await closeAll(store()) });
});
export const config = { path: '/api/assessor-close-all' };
