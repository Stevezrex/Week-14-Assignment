import { getStore } from '@netlify/blobs';

const ASSESSMENT_ID = 'week14';

// One store per assessment. Strong consistency, because Blobs default to eventual.
export const store = () => globalThis.__w14Store || getStore({ name: ASSESSMENT_ID, consistency: 'strong' });

// Conditional read, change, write. fn(data or null) returns [out, next]. No next means no write.
export async function mutate(s, key, fn, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const cur = await s.getWithMetadata(key, { type: 'json' });
    const [out, next] = fn(cur ? cur.data : null);
    if (next === undefined) return out;
    const r = cur ? await s.setJSON(key, next, { onlyIfMatch: cur.etag }) : await s.setJSON(key, next, { onlyIfNew: true });
    if (r.modified) return out;
  }
  throw new Error('write_clash');
}
