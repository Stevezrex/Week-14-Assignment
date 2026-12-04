import { createHash, randomUUID } from 'node:crypto';
import { mutate } from './store.mjs';

const h = (s) => createHash('sha256').update(s).digest('hex').slice(0, 32);
// Lowercase, remove accents and punctuation, sort the words. "Obi, Ada" and "ada obi" are one name.
const nameKey = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').sort().join(' ');
const emailKey = (e) => e.trim().toLowerCase();

// Finds or registers the learner. Returns { id, name } or { refused }.
export async function resolve(s, p) {
  const nk = 'name/' + h(nameKey(p.name)), ek = 'email/' + h(emailKey(p.email)), em = emailKey(p.email);
  for (let round = 0; round < 3; round++) {
    const [n, e] = await Promise.all([s.get(nk, { type: 'json' }), s.get(ek, { type: 'json' })]);
    if (n && e && n.id !== e.id) return { refused: 'email_other' };
    if (!n && !e) {
      const id = randomUUID().replaceAll('-', '');
      const rec = { id, name: p.name.trim(), firstEmail: em, emails: [em], created: new Date().toISOString() };
      const a = await s.setJSON('learner/' + id, rec, { onlyIfNew: true });
      const b = a.modified && await s.setJSON(nk, { id }, { onlyIfNew: true });
      const c = b && b.modified && await s.setJSON(ek, { id }, { onlyIfNew: true });
      if (c && c.modified) return { id, name: rec.name };
      await s.delete('learner/' + id);
      continue;
    }
    const id = n ? n.id : e.id;
    if (n && !e && !(await s.setJSON(ek, { id }, { onlyIfNew: true })).modified) continue;
    const rec = await mutate(s, 'learner/' + id, (r) => {
      if (!r) return [null];
      if (r.emails.includes(em)) return [r];
      const next = { ...r, emails: [...r.emails, em] };
      return [next, next];
    });
    return rec ? { id, name: rec.name } : { refused: 'gone' };
  }
  throw new Error('login_clash');
}
