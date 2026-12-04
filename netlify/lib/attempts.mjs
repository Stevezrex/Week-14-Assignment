import { mutate } from './store.mjs';
import { blank, mark } from './marking.mjs';

const MAX_ATTEMPTS = 3;
const key = (id, n) => `attempt/${id}/${n}`;
const now = () => new Date().toISOString();
const fresh = (device) => ({ status: 'open', source: null, device, revision: 0, answers: blank(), started: now(), saved: null, submitted: null, resetUsed: false, score: 0, marks: {} });
const view = (id, name, used, n, r) => ({ learner: id, name, used, open: { n, revision: r.revision, answers: r.answers, resetUsed: r.resetUsed } });

// Login, and Start shift when begin is true. A new login takes over the open attempt.
export async function enter(s, id, name, device, begin) {
  for (let round = 0; round < 3; round++) {
    const recs = await Promise.all([1, 2, 3].map((n) => s.get(key(id, n), { type: 'json' })));
    const used = recs.filter(Boolean).length, i = recs.findIndex((r) => r && r.status === 'open');
    if (i >= 0) {
      const r = await mutate(s, key(id, i + 1), (cur) => {
        if (!cur || cur.status !== 'open') return [null];
        return cur.device === device ? [cur] : [{ ...cur, device }, { ...cur, device }];
      });
      if (!r) continue;
      return view(id, name, used, i + 1, r);
    }
    if (!begin) return { learner: id, name, used, open: null };
    if (used >= MAX_ATTEMPTS) return { refused: 'all_used' };
    const rec = fresh(device);
    if ((await s.setJSON(key(id, used + 1), rec, { onlyIfNew: true })).modified) return view(id, name, used + 1, used + 1, rec);
  }
  throw new Error('start_clash');
}

const guard = (r, p) => (!r ? { code: 401, reason: 'unknown' } : r.status === 'submitted' ? { code: 409, reason: 'submitted' } : r.device !== p.device ? { code: 401, reason: 'taken' } : null);

// Save. Marking runs inside the same write. A save with nothing changed writes nothing.
export async function save(s, p) {
  return mutate(s, key(p.learner, p.n), (r) => {
    const no = guard(r, p);
    if (no) return [no];
    if (p.base < r.revision) return [{ code: 409, reason: 'stale' }];
    if (JSON.stringify(r.answers) === JSON.stringify(p.answers)) return [{ code: 200, revision: r.revision }];
    const m = mark(p.answers);
    return [{ code: 200, revision: r.revision + 1 }, { ...r, answers: p.answers, revision: r.revision + 1, saved: now(), score: m.score, marks: m.marks }];
  });
}

// Submit. The conditional write locks the attempt, so a second submit finds it locked and returns the first result.
export async function submit(s, p) {
  return mutate(s, key(p.learner, p.n), (r) => {
    if (r && r.status === 'submitted') return [{ code: 200, used: p.n }];
    const no = guard(r, p);
    if (no) return [no];
    const m = mark(p.answers), t = now();
    return [{ code: 200, used: p.n }, { ...r, answers: p.answers, revision: r.revision + 1, saved: t, submitted: t, status: 'submitted', source: 'learner', score: m.score, marks: m.marks }];
  });
}

// Reset. Clears the work, uses no attempt, once per attempt. The revision rises so a save in flight is ignored.
export async function reset(s, p) {
  return mutate(s, key(p.learner, p.n), (r) => {
    const no = guard(r, p);
    if (no) return [no];
    if (r.resetUsed) return [{ code: 409, reason: 'reset_used' }];
    return [{ code: 200, revision: r.revision + 1 }, { ...r, answers: blank(), revision: r.revision + 1, resetUsed: true, saved: now(), score: 0, marks: {} }];
  });
}

// Assessor closure. Finalizes every open attempt from its latest saved answers. Closed attempts stay used.
export async function closeAll(s) {
  const { blobs } = await s.list({ prefix: 'attempt/' });
  let closed = 0;
  for (let i = 0; i < blobs.length; i += 25) {
    const got = await Promise.all(blobs.slice(i, i + 25).map((b) => mutate(s, b.key, (r) => {
      if (!r || r.status !== 'open') return [0];
      const m = mark(r.answers);
      return [1, { ...r, status: 'submitted', source: 'assessor', submitted: now(), score: m.score, marks: m.marks }];
    })));
    closed += got.reduce((p, q) => p + q, 0);
  }
  return closed;
}
