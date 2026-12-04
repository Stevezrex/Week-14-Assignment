import { esc, logo } from './brand.js';
import { VAR } from './data.js';

const app = document.getElementById('app');
const fe = (n, px = 28) => `<img src="/img/fe-${n}-v1.webp" alt="" width="${px}" height="${px}">`;
const mem = {
  read(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage can be off */ } },
};
const S = { records: mem.read('w14.records', {}), reviewed: mem.read('w14.reviewed', {}), max: 88, view: 'all', q: '', picked: new Set(), open: new Set(), format: 'csv', scope: 'selected', drafts: false, confirm: false, msg: '', at: '', busy: false };
const when = (iso) => new Date(iso).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });

async function post(name, body) {
  try {
    const r = await fetch('/api/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    let data = {}; try { data = await r.json(); } catch { /* empty */ }
    return { status: r.status, data };
  } catch { return { status: 0, data: {} }; }
}

// ---- records ----
function learners() {
  const L = {};
  for (const [k, v] of Object.entries(S.records)) { const m = /^learner\/([a-f0-9]{32})$/.exec(k); if (m) L[m[1]] = { id: m[1], name: v.data.name, email: v.data.email, attempts: [null, null, null] }; }
  for (const [k, v] of Object.entries(S.records)) { const m = /^attempt\/([a-f0-9]{32})\/([1-3])$/.exec(k); if (m && L[m[1]]) L[m[1]].attempts[m[2] - 1] = { n: +m[2], key: k, etag: v.etag, ...v.data }; }
  return Object.values(L).sort((a, b) => a.name.localeCompare(b.name));
}
const started = (l) => l.attempts.filter(Boolean);
const reviewed = (a) => S.reviewed[a.key] === a.etag;
const label = (a) => (a.status === 'open' ? 'Open' : a.source === 'assessor' ? 'Closed by assessor' : 'Submitted');
const klass = (a) => (a.status === 'open' ? 'open' : a.source === 'assessor' ? 'closed' : 'sub');
function shown() {
  const q = S.q.trim().toLowerCase();
  return learners().filter((l) => (!q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q)) &&
    (S.view === 'all' || started(l).some((a) => a.status === (S.view === 'open' ? 'open' : 'submitted'))));
}

// ---- sign in ----
function signIn(msg = '') {
  app.innerHTML = `<main class="signwrap"><section class="signin">${logo('dark')}<h1>Assessor dashboard</h1><p>${esc(VAR.title)}, week ${VAR.week}</p><form id="f"><label class="field"><span>Passcode</span><input type="password" name="p" autocomplete="current-password" required></label><button class="btn gold" type="submit">Sign in</button></form><p class="msg" role="status">${esc(msg)}</p></section></main>`;
  document.getElementById('f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await post('assessor-data', { action: 'login', passcode: new FormData(e.target).get('p') });
    if (r.data.ok) return refresh();
    signIn(r.status === 0 ? 'No connection.' : { wrong: 'That passcode is not right.', locked: 'Too many tries. Wait fifteen minutes.', not_configured: 'The passcode is not set on the server.' }[r.data.reason] || 'The server had a problem. Try again.');
  });
}

// ---- refresh: only new or changed records come down ----
async function refresh() {
  S.busy = true; if (document.getElementById('list')) drawTools();
  const have = Object.fromEntries(Object.entries(S.records).map(([k, v]) => [k, v.etag]));
  const r = await post('assessor-data', { action: 'refresh', have });
  S.busy = false;
  if (r.status === 401) return signIn();
  if (!r.data.ok) { S.msg = r.status === 0 ? 'No connection. The records shown are from the last refresh.' : 'The server had a problem. Try again.'; return shell(); }
  const keep = new Set(r.data.keys);
  for (const k of Object.keys(S.records)) if (!keep.has(k)) delete S.records[k];
  for (const c of r.data.changed) S.records[c.key] = { etag: c.etag, data: c.data };
  for (const k of [...S.picked]) if (!keep.has(k)) S.picked.delete(k);
  S.max = r.data.max; S.at = new Date().toLocaleTimeString('en-NG', { timeStyle: 'short' });
  S.msg = r.data.changed.length ? `${r.data.changed.length} new or changed records.` : 'Nothing has changed.';
  mem.write('w14.records', S.records);
  shell();
}

// ---- drawing ----
function shell() {
  app.innerHTML = `<header class="ah"><div class="ahin">${logo('light')}<h1>Assessor dashboard</h1><button class="iconbtn" data-act="signout">Sign out</button></div></header><main id="main" class="wrapa" tabindex="-1"><div id="stats" class="stats"></div><section class="toolbar"><div class="tabs2" id="tabs" role="group" aria-label="Views"></div><div class="trow"><label class="field grow"><span>Search by name or email</span><input id="q" type="search" value="${esc(S.q)}" autocomplete="off"></label><button class="btn" data-act="refresh" id="refresh"></button></div><div id="tools"></div></section><p class="msg ok" id="msg" role="status"></p><div id="list"></div></main>`;
  drawStats(); drawTools(); drawList();
}
function drawStats() {
  const L = learners(), at = L.flatMap(started);
  const stat = (icon, n, t) => `<div class="stat">${fe(icon, 40)}<div><b>${n}</b><span>${t}</span></div></div>`;
  document.getElementById('stats').innerHTML = stat('clipboard', L.length, 'Registered learners') + stat('hourglass', at.filter((a) => a.status === 'open').length, 'Open attempts') + stat('check', at.filter((a) => a.status === 'submitted').length, 'Submitted attempts');
}
function drawTools() {
  const open = learners().flatMap(started).filter((a) => a.status === 'open').length, n = S.picked.size;
  document.getElementById('tabs').innerHTML = [['all', 'All learners'], ['open', 'Open attempts'], ['submitted', 'Submitted attempts']].map(([k, t]) => `<button data-act="view" data-v="${k}" aria-pressed="${S.view === k}">${t}</button>`).join('');
  const r = document.getElementById('refresh'); r.textContent = S.busy ? 'Refreshing' : 'Refresh'; r.disabled = S.busy;
  document.getElementById('msg').textContent = S.msg + (S.at ? ` Last refresh ${S.at}.` : '');
  document.getElementById('tools').innerHTML = `<div class="trow wrap"><button class="btn ghost small" data-act="all">Select all shown</button><button class="btn ghost small" data-act="none"${n ? '' : ' disabled'}>Clear</button><span class="picked">${n} attempt${n === 1 ? '' : 's'} selected</span><button class="btn ghost small" data-act="mark" data-r="1"${n ? '' : ' disabled'}>Mark as reviewed</button><button class="btn ghost small" data-act="mark" data-r="0"${n ? '' : ' disabled'}>Mark as not reviewed</button></div>
<div class="trow wrap"><label class="inl2">Export <select data-k="format"><option value="csv"${S.format === 'csv' ? ' selected' : ''}>CSV</option><option value="docx"${S.format === 'docx' ? ' selected' : ''}>DOCX</option><option value="pdf"${S.format === 'pdf' ? ' selected' : ''}>PDF</option></select></label><label class="inl2">of <select data-k="scope"><option value="selected"${S.scope === 'selected' ? ' selected' : ''}>Selected attempts</option><option value="all"${S.scope === 'all' ? ' selected' : ''}>All learners</option></select></label><label class="inl2"><input type="checkbox" data-k="drafts"${S.drafts ? ' checked' : ''}> Include open attempts as drafts</label><button class="btn small" data-act="export">Export</button></div>
<div class="trow wrap">${S.confirm ? `<div class="confirm" role="alert"><p>Close ${open} open attempt${open === 1 ? '' : 's'}? Each is finalized from the answers already saved to the server, and its learner is logged out. Closed attempts stay used. Work a learner has not yet saved is not included.</p><button class="btn small danger" data-act="closeall">Close all active attempts</button><button class="btn ghost small" data-act="cancel">Cancel</button></div>` : `<button class="btn ghost small danger" data-act="confirm"${open ? '' : ' disabled'}>Close all active attempts</button>`}</div>`;
}
const field = (k, v) => `<dt>${k}</dt><dd>${v ? esc(v) : '<i>(blank)</i>'}</dd>`;
function attemptHTML(l, a, i) {
  if (!a) return `<section class="att none"><b>Attempt ${i + 1} of 3</b><span class="chip gap">Not started</span></section>`;
  const t = a.typed;
  return `<section class="att ${reviewed(a) ? 'rev' : 'unread'}"><header><label><input type="checkbox" data-pick="${a.key}"${S.picked.has(a.key) ? ' checked' : ''}> <b>Attempt ${a.n} of 3</b></label><span class="chip ${klass(a)}">${label(a)}</span><span class="sc">Score ${a.score} of ${S.max}</span>${a.submitted ? `<span class="when">${when(a.submitted)}</span>` : ''}<span class="flag">${reviewed(a) ? 'Reviewed' : 'Unread'}</span></header><dl>${field('Issue', t.issue)}${field('Effect', t.effect)}${field('What you tried', t.tried)}${field('Options with a recommendation', t.options)}${field('Decision needed by', t.by)}${field('Decisions needed line (client update)', t.decisions)}</dl></section>`;
}
function drawList() {
  const L = shown();
  document.getElementById('list').innerHTML = L.length ? L.map((l) => {
    const unread = started(l).some((a) => !reviewed(a));
    return `<details class="lrn ${unread ? 'unread' : 'rev'}" data-id="${l.id}"${S.open.has(l.id) ? ' open' : ''}><summary><input type="checkbox" data-learner="${l.id}" aria-label="Select all attempts for ${esc(l.name)}"${started(l).length ? '' : ' disabled'}><span class="ini teal">${esc(l.name.trim()[0].toUpperCase())}</span><span class="who2"><b>${esc(l.name)}</b><small>${esc(l.email)}</small></span><span class="chips">${started(l).map((a) => `<span class="chip ${klass(a)}">Attempt ${a.n} of 3: ${a.score}</span>`).join('') || '<span class="chip gap">Not started</span>'}</span></summary>${l.attempts.map((a, i) => attemptHTML(l, a, i)).join('')}</details>`;
  }).join('') : `<p class="empty">${learners().length ? 'No learners match this view.' : 'No learner has registered yet.'}</p>`;
  for (const box of document.querySelectorAll('[data-learner]')) {
    const l = L.find((x) => x.id === box.dataset.learner), keys = started(l).map((a) => a.key), n = keys.filter((k) => S.picked.has(k)).length;
    box.checked = n > 0 && n === keys.length; box.indeterminate = n > 0 && n < keys.length;
  }
}

// ---- actions ----
async function exportNow() {
  const chosen = learners().map((l) => ({ ...l, attempts: started(l).filter((a) => (S.scope === 'all' || S.picked.has(a.key)) && (S.drafts || a.status !== 'open')) })).filter((l) => l.attempts.length);
  if (!chosen.length) { S.msg = 'Nothing to export. Select submitted attempts, or include open attempts as drafts.'; return drawTools(); }
  const { build } = await import('./export.js');
  const url = URL.createObjectURL(build(S.format, chosen, S.max)), a = document.createElement('a');
  a.href = url; a.download = `week14-answers.${S.format}`; a.click(); URL.revokeObjectURL(url);
  S.msg = `Exported ${chosen.reduce((n, l) => n + l.attempts.length, 0)} attempts.`; drawTools();
}
async function closeAll() {
  S.confirm = false; S.busy = true; drawTools();
  const r = await post('assessor-close-all', {});
  S.busy = false;
  if (r.status === 401) return signIn();
  if (!r.data.ok) { S.msg = 'The server had a problem. Nothing was confirmed closed. Refresh to check.'; return drawTools(); }
  await refresh(); S.msg = `Closed ${r.data.closed} attempt${r.data.closed === 1 ? '' : 's'}.`; drawTools();
}
const ACTS = {
  refresh,
  signout: async () => { await post('assessor-data', { action: 'logout' }); signIn(); },
  view: (t) => { S.view = t.dataset.v; drawTools(); drawList(); },
  all: () => { for (const l of shown()) for (const a of started(l)) S.picked.add(a.key); drawTools(); drawList(); },
  none: () => { S.picked.clear(); drawTools(); drawList(); },
  mark: (t) => { for (const k of S.picked) { const rec = S.records[k]; if (t.dataset.r === '1') S.reviewed[k] = rec.etag; else delete S.reviewed[k]; } mem.write('w14.reviewed', S.reviewed); drawTools(); drawList(); },
  export: exportNow,
  confirm: () => { S.confirm = true; drawTools(); },
  cancel: () => { S.confirm = false; drawTools(); },
  closeall: closeAll,
};
app.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t && ACTS[t.dataset.act]) ACTS[t.dataset.act](t); });
app.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; drawList(); } });
app.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.k) { S[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; return; }
  if (t.dataset.pick) { t.checked ? S.picked.add(t.dataset.pick) : S.picked.delete(t.dataset.pick); drawTools(); drawList(); }
  if (t.dataset.learner) {
    const l = learners().find((x) => x.id === t.dataset.learner);
    for (const a of started(l)) t.checked ? S.picked.add(a.key) : S.picked.delete(a.key);
    drawTools(); drawList();
  }
});
app.addEventListener('toggle', (e) => { const id = e.target.dataset?.id; if (id) e.target.open ? S.open.add(id) : S.open.delete(id); }, true);

refresh();
