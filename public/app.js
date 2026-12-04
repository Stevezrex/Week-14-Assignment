import * as D from './data.js';
import { esc, logo } from './brand.js';

const KEY = 'bd14';
const $ = (s, r = document) => r.querySelector(s);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
const wide = () => matchMedia('(min-width:760px)').matches;

// ---------- answers ----------
const WAIT = { c1: 'hall', c2: 'caterer', c3: 'okoro', c4: '', c5: 'supplier', c6: 'caterer', c7: 'adeyemi', c8: '', cu: '' };
const blank = () => ({
  cards: Object.fromEntries(D.CARDS.map((c) => [c.id, { col: 'todo', due: '', type: '', done: '', pri: '', wait: WAIT[c.id], bType: '', since: '', need: '', chase: '' }])),
  ask: { r4: '', r7: '', r8: '' }, buffer: '', urgentWaits: '', stale: { card: '', act: '' },
  risks: [0, 1, 2].map(() => ({ topic: '', cause: '', event: '', effect: '', lik: '', imp: '', resp: '', trig: '', owner: '', review: '', status: 'open' })),
  esc: { trigger: '', first: '', opts: [], rec: '', issue: '', effect: '', tried: '', options: '', by: '' },
  conf: { what: '', who: '', when: '' },
  upd: { status: '', done: '', agreed: '', fore: '', order: ['status', 'progress', 'blockers', 'next', 'decisions'], l1: '', l2: '', l3: '', badLine: '', badCheck: '', decisions: '' },
});
const merge = (base, over) => {
  if (Array.isArray(base)) return Array.isArray(over) ? over.map((v, i) => (base[i] && typeof base[i] === 'object' ? merge(base[i], v) : v)).concat(over.length < base.length ? base.slice(over.length) : []) : base;
  if (base && typeof base === 'object') { const o = {}; for (const k of Object.keys(base)) o[k] = merge(base[k], over?.[k]); return o; }
  return typeof over === typeof base ? over : base;
};
const normalize = (a) => { const b = blank(); const m = merge(b, a || {}); m.esc.opts = Array.isArray(a?.esc?.opts) ? a.esc.opts.filter((x) => typeof x === 'string').slice(0, 3) : []; m.upd.order = Array.isArray(a?.upd?.order) && a.upd.order.length === 5 ? a.upd.order : b.upd.order; return m; };

// ---------- state ----------
const S = { stage: 'wall', pending: null, me: null, rev: 0, answers: blank(), dirty: false, net: 'saved', sending: false, stopped: '', screen: 0, tab: 'feed', sheet: null, drawer: null, dialog: null, notice: '', msg: '', ok: false, busy: false, used: 0 };

const store = {
  read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage can be off */ } },
  clear() { try { localStorage.removeItem(KEY); } catch { /* storage can be off */ } },
};
const persist = () => store.write({ me: S.me, rev: S.rev, answers: S.answers, dirty: S.dirty, screen: S.screen });

async function api(name, body) {
  try {
    const r = await fetch('/api/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    let data = {}; try { data = await r.json(); } catch { /* empty body */ }
    return { status: r.status, data };
  } catch { return { status: 0, data: {} }; }
}

// ---------- binding ----------
const get = (p) => p.split('.').reduce((o, k) => o?.[k], S.answers);
function set(p, v) { const ks = p.split('.'); let o = S.answers; for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)] = v; changed(); }
let idleT;
function changed() { S.dirty = true; persist(); clearTimeout(idleT); idleT = setTimeout(() => { if (S.dirty && !S.stopped) pushSave(); }, D.VAR.idleMs); }

function paintSave() { const n = $('#save'); if (!n) return; n.textContent = D.TEXT.states[S.net]; n.className = 'save ' + S.net; }
async function pushSave() {
  if (S.stopped || S.sending || !S.dirty || S.stage !== 'room') return;
  S.sending = true; S.net = 'saving'; paintSave();
  const snap = JSON.stringify(S.answers);
  const r = await api('save', { learner: S.me.learner, device: S.me.device, n: S.me.n, base: S.rev, answers: S.answers });
  S.sending = false;
  if (r.status === 200) { S.rev = r.data.revision; if (JSON.stringify(S.answers) === snap) S.dirty = false; S.net = 'saved'; persist(); }
  else if (r.status === 401) stop(D.TEXT.taken);
  else if (r.status === 409) stop(r.data.reason === 'submitted' ? D.TEXT.submittedAlready : D.TEXT.stale);
  else S.net = 'waiting';
  paintSave();
}
function stop(message) { S.stopped = message; S.net = 'waiting'; S.notice = message; paintNotice(); paintSave(); }
addEventListener('online', () => { if (S.stage === 'room' && S.dirty && S.net === 'waiting' && !S.stopped) pushSave(); });

const fe = (n, cls = '', px = 34) => `<img class="${cls}" src="/img/fe-${n}-v1.webp" alt="" width="${px}" height="${px}">`;
const ic = (n) => `<svg class="ico" aria-hidden="true"><use href="/img/icons-v1.svg#${n}"/></svg>`;

// ---------- small builders ----------
const optHTML = (opts, cur, ph) => (ph ? `<option value="">${esc(ph)}</option>` : '') + opts.map((o) => `<option value="${esc(o.id)}"${o.id === cur ? ' selected' : ''}>${esc(o.t)}</option>`).join('');
const sel = (p, opts, ph = 'Select') => `<select class="sel" data-b="${p}">${optHTML(opts, get(p), ph)}</select>`;
const fld = (label, inner) => `<label class="field"><span>${label}</span>${inner}</label>`;
const L2 = (arr) => arr.map(([id, t]) => ({ id, t }));
const txt = (p, max, rows) => `<textarea data-b="${p}" maxlength="${max}" rows="${rows || 3}">${esc(get(p))}</textarea><span class="count" data-c="${p}">${get(p).length} of ${max}</span>`;
const byId = (list, id) => list.find((o) => o.id === id)?.t || '';
const cardShort = D.CARDS.map((c) => ({ id: c.id, t: c.short }));
const mainCards = cardShort.filter((c) => c.id !== 'cu');

// ---------- wall ----------
function wallHTML() {
  const p = S.pending;
  const inner = p
    ? `<h1>Hello, ${esc(p.display)}</h1><p>Shift ${p.used + 1} of ${D.VAR.maxShifts}</p><div class="row2"><button class="btn gold" data-act="begin"${S.busy ? ' disabled' : ''}>Start shift</button><button class="btn ghost" data-act="other">Use other details</button></div>`
    : `<h1>Bright Day workroom</h1><p>Log in with your name and email to start your shift.</p><form id="login" novalidate><label class="field"><span>Full name</span><input name="name" autocomplete="name" maxlength="80" required></label><label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" maxlength="120" required></label><button class="btn gold" type="submit"${S.busy ? ' disabled' : ''}>Log in</button></form>`;
  return `<main class="wall"><img class="wall-art" src="/img/scene-wall-v1.svg" alt="" width="720" height="360"><section class="signin">${logo('dark')}${inner}<p class="msg ${S.ok ? 'ok' : ''}" role="status" id="msg">${esc(S.msg)}</p></section></main>`;
}
async function doLogin(name, email) {
  S.busy = true; S.msg = ''; render();
  const device = uid();
  const r = await api('start', { name, email, device });
  S.busy = false;
  if (r.status === 0) { S.msg = D.TEXT.offline; return render(); }
  if (!r.data.ok) { S.msg = D.TEXT.reasons[r.data.reason] || D.TEXT.reasons.server; return render(); }
  if (r.data.open) return enterShift(r.data, device);
  if (r.data.used >= D.VAR.maxShifts) { S.msg = D.TEXT.reasons.all_used; return render(); }
  S.pending = { name, email, device, used: r.data.used, display: r.data.name }; render();
}
async function doBegin() {
  const p = S.pending; S.busy = true; render();
  const r = await api('start', { name: p.name, email: p.email, device: p.device, begin: true });
  S.busy = false;
  if (r.status === 0) { S.msg = D.TEXT.offline; return render(); }
  if (!r.data.ok) { S.msg = D.TEXT.reasons[r.data.reason] || D.TEXT.reasons.server; return render(); }
  enterShift(r.data, p.device);
}
function enterShift(d, device) {
  const local = store.read();
  let answers = d.open.answers, dirty = false, notice = '';
  if (local?.me && local.me.learner === d.learner && local.me.n === d.open.n && local.dirty) {
    if (local.rev === d.open.revision) { answers = local.answers; dirty = true; } else notice = D.TEXT.stale;
  }
  S.me = { learner: d.learner, device, n: d.open.n, name: d.name, resetUsed: d.open.resetUsed };
  S.rev = d.open.revision; S.answers = normalize(answers); S.dirty = dirty; S.net = 'saved'; S.stopped = ''; S.sending = false;
  S.screen = local?.me?.learner === d.learner && Number.isInteger(local.screen) ? Math.min(3, Math.max(0, local.screen)) : 0;
  S.tab = wide() ? 'board' : 'feed'; S.notice = notice; S.pending = null; S.msg = ''; S.stage = 'room';
  persist(); render(); if (dirty) pushSave();
}

// ---------- room shell ----------
function roomShell() {
  return `<div class="room" id="room"><a class="skip" href="#main">Skip to the workroom</a><header class="top" id="top"></header><div class="band" id="band" aria-hidden="true"></div><nav class="days" id="days" aria-label="Days"></nav><div id="notice"></div><div class="seg" id="seg" aria-label="Sections"></div><main class="panes" id="main" tabindex="-1"><section class="pane" id="feed" aria-label="Feed"></section><section class="pane" id="board" aria-label="Board"></section><section class="pane" id="desk" aria-label="Desk"></section></main><div class="navwrap" id="nav"></div><div id="layer"></div></div>`;
}
function paintTop() {
  const sc = D.SCREENS[S.screen];
  $('#top').innerHTML = `${logo('light')}<span class="chip">${fe('calendar', '', 16)}${esc(sc.chip)}</span><span id="save" class="save saved" role="status">${D.TEXT.states[S.net]}</span><button class="iconbtn wide" data-act="doc" data-doc="brief">${fe('clipboard', '', 22)}<span>Documents</span></button><button class="iconbtn wide" data-act="reset"${S.me.resetUsed ? ' disabled' : ''}>${ic('reset')}<span>Reset</span></button><button class="btn gold small" data-act="end">${S.screen === 3 ? 'Submit and log out' : 'Log out'}</button>`;
  paintSave();
  $('#band').innerHTML = [0, 1, 2, 3].map((i) => `<span class="${i === S.screen ? '' : 'off'}"></span>`).join('');
  $('#room').dataset.screen = S.screen; $('#room').dataset.tab = S.tab;
}
function paintDays() {
  $('#days').innerHTML = D.SCREENS.map((s, i) => `<button data-act="screen" data-i="${i}" aria-current="${i === S.screen}">${esc(s.tab)}</button>`).join('');
  const eff = S.tab === 'feed' && wide() ? 'board' : S.tab;
  const tab = ([k, t, i]) => `<button role="tab" class="dk" data-tab="${k}" data-act="tab" data-t="${k}" aria-selected="${k === eff}">${ic(i)}<span>${t}</span></button>`;
  $('#seg').innerHTML = [['feed', 'Feed', 'chat'], ['board', 'Board', 'board'], ['desk', 'Desk', 'desk']].map(tab).join('') +
    `<button class="dk narrow" data-act="doc" data-doc="brief">${fe('clipboard', '', 22)}<span>Documents</span></button><button class="dk narrow" data-act="reset"${S.me.resetUsed ? ' disabled' : ''}>${ic('reset')}<span>Reset</span></button>`;
  $('#nav').innerHTML = `<div class="nav2">${S.screen > 0 ? '<button class="btn ghost" data-act="back">Back</button>' : '<span></span>'}${S.screen < 3 ? '<button class="btn gold" data-act="continue">Continue</button>' : '<span></span>'}</div>`;
}
function paintNotice() {
  $('#notice').innerHTML = S.notice ? `<div class="notice" role="alert">${fe('bell', '', 28)}<p>${esc(S.notice)}</p>${S.stopped ? '<button class="btn small" data-act="relogin">Log in again</button>' : '<button class="btn small ghost" data-act="closenotice">Close</button>'}</div>` : '';
}
function paintAll() { paintTop(); paintDays(); paintNotice(); paintFeed(); paintBoard(); paintDesk(); paintLayer(); }

// ---------- feed ----------
const avatar = (who, cls = 'av') => { const p = D.PEOPLE[who]; return p.av ? `<img class="${cls}" src="/img/${p.av}" alt="" width="40" height="40">` : `<span class="ini teal">${esc(p.ini)}</span>`; };
function feedItem(it) {
  if (it.k === 'date') return `<span class="dchip">${esc(it.t)}</span>`;
  if (it.k === 'text') return `<div class="bub ${it.from === 'me' ? 'out' : ''}">${it.to ? `<span class="to">To ${esc(it.to)}</span>` : ''}${esc(it.t)}<span class="meta">${it.time}${it.from === 'me' ? ` ${it.ticks === 1 ? '\u2713' : '\u2713\u2713'}` : ''}</span></div>`;
  if (it.k === 'voice') return `<div class="bub"><div class="voice"><span class="play">${ic('play')}</span><img class="wave" src="/img/wave-v1.svg" alt="" width="130" height="24"><span class="dur">${it.dur}</span></div><p class="words">${esc(it.words)}</p><span class="meta">${it.time}</span></div>`;
  if (it.k === 'email') return `<article class="mail"><header>${avatar(it.from)}<div><h4>${esc(it.subj)}</h4><small>${esc(D.PEOPLE[it.from].name)}, ${it.time}</small></div></header><p>${esc(it.body)}</p></article>`;
  if (it.k === 'age') return `<div class="paper scroll-x"><h4>Card age table, Day 5</h4><table class="tbl"><thead><tr><th>Card</th><th>Open for</th></tr></thead><tbody>${D.AGE_TABLE.map(([id, n]) => `<tr><td>${esc(byId(cardShort, id))}</td><td>${n} days</td></tr>`).join('')}</tbody></table></div>`;
  return '';
}
function paintFeed() {
  const sent = [];
  if (S.screen === 0) for (const k of ['r4', 'r7', 'r8']) { const q = D.ASK[k].opts.find(([id]) => id === S.answers.ask[k]); if (q) sent.push(`<div class="bub out"><span class="to">To Ngozi, ${esc(D.ASK[k].card)}</span>${esc(q[1])}<span class="meta">Sent \u2713\u2713</span></div>`); }
  if (S.screen === 2 && S.answers.conf.what) { const c = S.answers.conf; sent.push(`<div class="bub out"><span class="to">To Ngozi</span>Confirming: ${esc(byId(D.CONF_WHAT, c.what).toLowerCase() || '...')}${c.who ? `, decided by ${esc(byId(D.CONF_WHO, c.who))}` : ''}${c.when ? ` on ${esc(byId(D.MEET_OPTS, c.when))}` : ''}.<span class="meta">Sent \u2713\u2713</span></div>`); }
  $('#feed').innerHTML = `<div class="feedbox"><div class="feedhead">${avatar('ngozi')}<div><strong>Ngozi Eze</strong><small>Owner, Bright Day Events</small></div></div><div class="chat">${D.FEED[S.screen].map(feedItem).join('')}${sent.join('')}</div></div>`;
}

// ---------- board ----------
const visibleCards = () => D.CARDS.filter((c) => !c.urgent || S.screen >= 1);
const doingCount = () => visibleCards().filter((c) => S.answers.cards[c.id].col === 'doing').length;
function cardHTML(c) {
  const a = S.answers.cards[c.id], age = D.AGE_TABLE.find(([id]) => id === c.id);
  const chips = c.urgent ? '<span class="chip should">Urgent</span>' : [
    a.due ? `<span class="chip">Due ${esc(D.dayLabel(+a.due))}</span>` : '',
    a.type ? `<span class="chip ${a.type}">${esc(byId(D.TYPE_OPTS, a.type))}</span>` : '',
    a.pri ? `<span class="chip ${a.pri}">${esc(byId(D.PRI_OPTS, a.pri))}</span>` : '',
    S.screen >= 1 && age ? `<span class="chip age ${age[1] >= 30 ? 'old' : ''}">Open ${age[1]} days</span>` : '',
  ].join('');
  const wf = a.col === 'blocked' ? `<p class="wf"><b>Waiting on</b> ${esc(byId(D.WAIT_OPTS, a.wait) || '...')}. <b>Block</b> ${esc(byId(D.BLOCK_OPTS, a.bType) || '...')}. <b>Since</b> ${a.since ? esc(D.dayLabel(+a.since)) : '...'}. <b>Needed by</b> ${a.need ? esc(D.dayLabel(+a.need)) : '...'}. <b>Chase</b> ${a.chase ? esc(D.dayLabel(+a.chase)) : '...'}.</p>` : '';
  return `<article class="card ${c.urgent ? 'urgent' : ''} ${a.col === 'blocked' ? 'blk' : ''}" data-id="${c.id}"><div class="ch">${fe(c.icon, 'badge')}<h4>${esc(c.title)}</h4><button class="grip" aria-label="Drag ${esc(c.short)}">${ic('grip')}</button></div>${chips ? `<div class="chips">${chips}</div>` : ''}${wf}<div class="cact">${c.urgent ? '' : `<button class="btn ghost small" data-act="edit" data-id="${c.id}">Details</button>`}<button class="btn small" data-act="move" data-id="${c.id}">Move card</button></div></article>`;
}
function paintBoard() {
  const n = doingCount(), lim = D.VAR.doingLimit, cls = n > lim ? 'over' : n === lim ? 'full' : '';
  const heads = { blocked: fe('hourglass', 'hd', 22), done: fe('check', 'hd', 22) };
  const cols = D.COLS.map((col) => {
    const cards = visibleCards().filter((c) => S.answers.cards[c.id].col === col.id);
    const empty = col.id === 'blocked' && !cards.length ? '<div class="emptyart"><img src="/img/scene-blocked-v1.svg" alt="" width="120" height="72"><p>Nothing is waiting on anyone.</p></div>' : '';
    return `<section class="col" data-col="${col.id}" aria-label="${col.t}"><h3><span>${heads[col.id] || ''} ${col.t}</span><span class="chip">${cards.length}</span></h3>${cards.map(cardHTML).join('')}${empty}</section>`;
  }).join('');
  const sx = $('#board .cols')?.scrollLeft || 0;
  $('#board').innerHTML = `<div class="board"><div class="boardbar"><h2>Okoro wedding board</h2><span class="limit ${cls}">Doing ${n} of ${lim}</span></div><div class="cols">${cols}</div></div>`;
  $('#board .cols').scrollLeft = sx;
}

// ---------- desk ----------
const panel = (h, body) => `<section class="panel"><h3>${h}</h3>${body}</section>`;
function riskRows() {
  return S.answers.risks.map((r, i) => {
    const lists = D.RISK_LISTS[r.topic];
    const p = (k) => `risks.${i}.${k}`;
    const deps = lists ? `<div class="g2">${fld('Cause', sel(p('cause'), lists.cause))}${fld('Event', sel(p('event'), lists.event))}${fld('Effect', sel(p('effect'), lists.effect))}${fld('Likelihood', sel(p('lik'), D.LEVEL_OPTS))}${fld('Impact', sel(p('imp'), D.LEVEL_OPTS))}${fld('Response', sel(p('resp'), D.RESP_OPTS))}${fld('Trigger', sel(p('trig'), D.TRIG_OPTS))}${fld('Owner', sel(p('owner'), D.OWNER_OPTS))}${fld('Review on', sel(p('review'), D.REVIEW_OPTS))}${fld('Status', sel(p('status'), D.RISK_STATUS, 'Choose'))}</div>` : '';
    return `<div class="rk"><h4>Risk ${i + 1}</h4>${fld('Risk about', sel(p('topic'), D.RISK_TOPICS))}${deps}</div>`;
  }).join('');
}
function riskTable() {
  const rows = S.answers.risks.map((r) => r.topic ? `<tr><td>${esc(byId(D.RISK_TOPICS, r.topic))}</td><td>${esc(byId(D.RISK_LISTS[r.topic].cause, r.cause))}</td><td>${esc(byId(D.RISK_LISTS[r.topic].event, r.event))}</td><td>${esc(byId(D.LEVEL_OPTS, r.lik))}</td><td>${esc(byId(D.LEVEL_OPTS, r.imp))}</td><td>${esc(byId(D.OWNER_OPTS, r.owner))}</td><td>${esc(byId(D.RISK_STATUS, r.status))}</td></tr>` : '').join('');
  return `<div class="scroll-x"><table class="tbl"><thead><tr><th>Risk</th><th>Cause</th><th>Event</th><th>Likelihood</th><th>Impact</th><th>Owner</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="7">No rows yet.</td></tr>'}</tbody></table></div>`;
}
function deskS1() {
  return panel('Questions for Ngozi', ['r4', 'r7', 'r8'].map((k) => fld(esc(D.ASK[k].card), sel(`ask.${k}`, L2(D.ASK[k].opts)))).join('')) +
    panel('Planning buffer', fld('Buffer before hard dates', sel('buffer', D.BUFFER_OPTS)));
}
function deskS2() {
  return panel('Urgent quote', fld('Card that waits for the quote', sel('urgentWaits', [...mainCards, { id: 'none', t: 'No card needs to wait' }]))) +
    panel('Card age', `<div class="g2">${fld('Oldest open card', sel('stale.card', mainCards))}${fld('Action', sel('stale.act', D.STALE_ACTS))}</div>`) +
    panel('Risk log', riskRows() + riskTable());
}
function deskS3() {
  const e = S.answers.esc, picked = D.OPTION_POOL.filter((o) => e.opts.includes(o.id));
  const boxes = D.ESC_BOXES.map((b) => fld(b.label, txt(`esc.${b.k}`, 400, b.k === 'options' ? 5 : 3))).join('');
  const rows = S.answers.risks.map((r, i) => (r.topic ? fld(esc(byId(D.RISK_TOPICS, r.topic)), sel(`risks.${i}.status`, D.RISK_STATUS)) : '')).join('');
  return panel('Escalation', `<div class="g2">${fld('Status rule', sel('esc.trigger', D.TRIGGER_OPTS))}${fld('First contact', sel('esc.first', D.FIRST_OPTS))}</div>`) +
    panel('Options for Ngozi', D.OPTION_POOL.map((o) => `<label class="opt ${e.opts.includes(o.id) ? 'on' : ''}"><input type="checkbox" data-b="esc.opts" value="${o.id}"${e.opts.includes(o.id) ? ' checked' : ''}${!e.opts.includes(o.id) && e.opts.length >= 3 ? ' disabled' : ''}><span>${esc(o.t)}</span></label>`).join('') + fld('Recommended option', sel('esc.rec', picked))) +
    panel('Message to Ngozi', `<div class="composer"><div class="mh"><div><b>To</b><span>Ngozi Eze</span></div><div><b>Subject</b><span>Menu delay</span></div></div><div class="mb">${boxes}</div></div>`) +
    panel('Confirmation to Ngozi', `<div class="g2">${fld('Decision', sel('conf.what', D.CONF_WHAT))}${fld('Decided by', sel('conf.who', D.CONF_WHO))}${fld('Decided on', sel('conf.when', D.MEET_OPTS))}</div>`) +
    (rows ? panel('Risk log status', `<div class="g2">${rows}</div>`) : '');
}
function deskS4() {
  const u = S.answers.upd, o = u.order;
  const body = {
    decisions: () => fld('Decisions needed', txt('upd.decisions', 300, 3)),
    status: () => `${fld('Status', sel('upd.status', D.STATUS_OPTS))}<div class="g2">${fld('Agreed date', sel('upd.agreed', D.DAY_OPTS.slice(7)))}${fld('Forecast date', sel('upd.fore', D.DAY_OPTS.slice(7)))}</div>${D.STATEMENTS.map((s) => `<div class="stmt"><span>${esc(s.t)}</span>${sel(`upd.${s.k}`, D.LABEL_OPTS, 'Select label')}</div>`).join('')}`,
    progress: () => fld('Cards done', sel('upd.done', D.DONE_COUNT_OPTS)),
    blockers: () => { const b = D.CARDS.filter((c) => !c.urgent && S.answers.cards[c.id].col === 'blocked').map((c) => c.short), r = S.answers.risks.filter((x) => x.topic && x.status !== 'closed').map((x) => byId(D.RISK_TOPICS, x.topic)); return `<p>Blocked: ${esc(b.join(', ') || 'nothing')}.</p><p>Open risks: ${esc(r.join(', ') || 'none logged')}.</p>`; },
    next: () => `<p>${esc(D.NEXT_TEXT)}</p>`,
  };
  const secs = o.map((id, i) => `<div class="sec"><div class="sh"><h4>${D.SECTIONS[id]}</h4><button class="btn ghost small" data-act="secup" data-s="${id}" aria-label="Move ${D.SECTIONS[id]} up"${i === 0 ? ' disabled' : ''}>${ic('up')}</button><button class="btn ghost small" data-act="secdown" data-s="${id}" aria-label="Move ${D.SECTIONS[id]} down"${i === 4 ? ' disabled' : ''}>${ic('down')}</button></div>${body[id]()}</div>`).join('');
  const lines = D.DRAFT.map(([id, t]) => `<label class="dline ${u.badLine === id ? 'on' : ''}"><input type="radio" name="badline" data-b="upd.badLine" value="${id}"${u.badLine === id ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('');
  return panel('Weekly update to Mrs Okoro', `<div class="composer"><div class="mh"><div><b>To</b><span>Mrs Okoro</span></div><div><b>Cc</b><span>Ngozi Eze</span></div><div><b>Subject</b><span>Weekly update: Okoro reception, Day 10</span></div></div><div class="mb">${secs}</div></div>`) +
    panel('Draft review', `<div class="field" role="radiogroup" aria-label="Line to flag"><span>Line to flag</span>${lines}</div>` + fld('Check failed', sel('upd.badCheck', D.CHECK_OPTS)));
}
function paintDesk() { $('#desk').innerHTML = [deskS1, deskS2, deskS3, deskS4][S.screen](); }

// ---------- layer: sheets, drawer, dialogs ----------
function editSheet(id) {
  const c = D.CARDS.find((x) => x.id === id), a = S.answers.cards[id], p = (k) => `cards.${id}.${k}`;
  const blocked = a.col === 'blocked' ? `<h3>Waiting</h3>${fld('Type of block', sel(p('bType'), D.BLOCK_OPTS))}${fld('Waiting on', sel(p('wait'), D.WAIT_OPTS))}<div class="g2">${fld('Blocked since', sel(p('since'), D.DAY_OPTS))}${fld('Needed by', sel(p('need'), D.DAY_OPTS))}${fld('Chase on', sel(p('chase'), D.DAY_OPTS))}</div>` : '';
  return `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(c.short)}" tabindex="-1" id="sheetbox"><h3>${esc(c.title)}</h3><div class="g2">${fld('Due day', sel(p('due'), D.DAY_OPTS))}${fld('Date type', sel(p('type'), D.TYPE_OPTS))}${fld('Priority', sel(p('pri'), D.PRI_OPTS))}</div>${fld('Done test', sel(p('done'), L2(D.DONE_OPTS[id])), 'How will anyone see that it is done?')}${blocked}<div class="row2"><button class="btn gold" data-act="closesheet">Done</button></div></div>`;
}
function moveSheet(id) {
  const c = D.CARDS.find((x) => x.id === id), a = S.answers.cards[id];
  return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Move card" tabindex="-1" id="sheetbox"><h3>Move: ${esc(c.short)}</h3>${D.COLS.map((col) => `<button class="movebtn" data-act="to" data-id="${id}" data-col="${col.id}" aria-current="${a.col === col.id}"><span>${col.t}</span>${a.col === col.id ? ic('tick') : ic('move')}</button>`).join('')}<div class="row2"><button class="btn ghost" data-act="closesheet">Cancel</button></div></div>`;
}
function docHTML(k) {
  const d = D.DOCS[k], lh = `<div class="lh">${logo('light')}<div><small>${esc(D.TEXT.address)}</small><small>${esc(d.from)}</small></div></div><div class="rule"></div>`;
  const tbl = (head, rows) => `<div class="scroll-x"><table class="tbl"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const blocks = (arr) => (arr || []).map((b) => `<h4>${esc(b.h)}</h4>${b.p.map((x) => `<p>${esc(x)}</p>`).join('')}`).join('');
  let body = '';
  if (k === 'brief') body = d.intro.map((x) => `<p>${esc(x)}</p>`).join('') + tbl(d.table.head, d.table.rows) + d.outro.map((x) => `<p>${esc(x)}</p>`).join('');
  if (k === 'agreement') body = blocks(d.blocks) + `<h4>Status limits</h4><div class="limits">${d.limits.map(([id, t, x]) => `<div><span class="chip ${id}">${t}</span><span>${esc(x)}</span></div>`).join('')}</div>` + blocks(d.after);
  if (k === 'contacts') body = `<div class="scroll-x"><table class="tbl"><thead><tr>${d.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${d.rows.map((r, i) => `<tr><td><span class="who">${avatar(['ngozi', 'okoro', 'hall'][i], 'av sm')}<span>${esc(r[0])}</span></span></td>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<div class="docpage">${lh}<div class="body"><h3>${esc(d.title)}</h3>${body}</div></div>`;
}
function paintLayer() {
  let h = '';
  if (S.sheet) h += `<div class="scrim" data-act="scrim">${S.sheet.type === 'edit' ? editSheet(S.sheet.id) : moveSheet(S.sheet.id)}</div>`;
  if (S.drawer) h += `<aside class="drawer" role="dialog" aria-modal="true" aria-label="Documents" tabindex="-1" id="sheetbox"><div class="dhead"><h2>Documents</h2><button class="iconbtn" data-act="closedoc" aria-label="Close documents">${ic('close')}</button></div><div class="dtabs" role="tablist">${D.DOC_ORDER.map((k) => `<button role="tab" data-act="doc" data-doc="${k}" aria-selected="${k === S.drawer}">${esc(D.DOCS[k].title)}</button>`).join('')}</div>${docHTML(S.drawer)}</aside>`;
  if (S.dialog) {
    const reset = S.dialog === 'reset', last = S.screen === 3;
    const title = reset ? 'Reset this shift?' : last ? 'Submit your shift?' : 'Log out?';
    const words = reset ? 'Reset clears everything you have done on this shift and starts it again. It does not use a shift. You can reset once on each shift.' : 'Your latest answers are submitted and this shift is used. You can start your next shift when you log in again.';
    h += `<div class="scrim"><div class="dialog" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1" id="sheetbox"><h3>${title}</h3><p>${words}</p><div class="row2"><button class="btn ${reset ? '' : 'gold'}" data-act="${reset ? 'doreset' : 'doend'}"${S.busy ? ' disabled' : ''}>${reset ? 'Reset' : last ? 'Submit and log out' : 'Log out'}</button><button class="btn ghost" data-act="canceldialog">Cancel</button></div></div></div>`;
  }
  $('#layer').innerHTML = h;
  $('#sheetbox')?.focus({ preventScroll: true });
}

// ---------- actions ----------
function moveCard(id, col) {
  const a = S.answers.cards[id], was = a.col;
  if (was === col) return;
  a.col = col; changed();
  S.sheet = col === 'blocked' && id !== 'cu' ? { type: 'edit', id } : null;
  paintBoard(); paintDesk(); paintLayer();
}
function go(i) {
  if (i === S.screen) return;
  if (S.dirty) pushSave();
  S.screen = i; S.tab = wide() ? 'board' : 'feed'; persist();
  paintAll(); scrollTo(0, 0);
}
async function doEnd() {
  S.busy = true; paintLayer();
  const r = await api('submit', { learner: S.me.learner, device: S.me.device, n: S.me.n, answers: S.answers });
  S.busy = false;
  if (r.status === 200) { store.clear(); clearTimeout(idleT); S.used = r.data.used; S.stage = 'end'; S.dialog = null; return render(); }
  S.dialog = null;
  if (r.status === 401) stop(D.TEXT.taken); else { S.notice = D.TEXT.offline; paintNotice(); }
  paintLayer();
}
async function doReset() {
  S.busy = true; paintLayer();
  const r = await api('reset', { learner: S.me.learner, device: S.me.device, n: S.me.n });
  S.busy = false; S.dialog = null;
  if (r.status === 200) { S.answers = blank(); S.rev = r.data.revision; S.dirty = false; S.me.resetUsed = true; S.net = 'saved'; S.screen = 0; S.tab = wide() ? 'board' : 'feed'; clearTimeout(idleT); persist(); return paintAll(); }
  if (r.status === 409 && r.data.reason === 'reset_used') { S.me.resetUsed = true; S.notice = D.TEXT.resetUsed; }
  else if (r.status === 401) return stop(D.TEXT.taken);
  else S.notice = D.TEXT.offline;
  paintTop(); paintDays(); paintNotice(); paintLayer();
}
const ACTS = {
  begin: doBegin,
  other: () => { S.pending = null; S.msg = ''; render(); },
  screen: (t) => go(+t.dataset.i),
  continue: () => go(Math.min(3, S.screen + 1)),
  back: () => go(Math.max(0, S.screen - 1)),
  tab: (t) => { S.tab = t.dataset.t; paintTop(); paintDays(); if (S.tab === 'desk') paintDesk(); },
  end: () => { S.dialog = 'end'; paintLayer(); },
  reset: () => { S.dialog = 'reset'; paintLayer(); },
  doend: doEnd, doreset: doReset,
  canceldialog: () => { S.dialog = null; paintLayer(); },
  doc: (t) => { S.drawer = t.dataset.doc; paintLayer(); },
  closedoc: () => { S.drawer = null; paintLayer(); },
  edit: (t) => { S.sheet = { type: 'edit', id: t.dataset.id }; paintLayer(); },
  move: (t) => { S.sheet = { type: 'move', id: t.dataset.id }; paintLayer(); },
  to: (t) => moveCard(t.dataset.id, t.dataset.col),
  closesheet: () => { S.sheet = null; paintLayer(); paintBoard(); paintDesk(); },
  scrim: (t, e) => { if (e.target === t) ACTS.closesheet(); },
  secup: (t) => secMove(t.dataset.s, -1),
  secdown: (t) => secMove(t.dataset.s, 1),
  closenotice: () => { S.notice = ''; paintNotice(); },
  relogin: () => { S.stage = 'wall'; S.pending = null; S.msg = ''; S.notice = ''; S.stopped = ''; render(); },
  again: () => { S.stage = 'wall'; S.pending = null; S.msg = ''; render(); },
};
function secMove(id, d) {
  const o = [...S.answers.upd.order], i = o.indexOf(id), j = i + d;
  if (j < 0 || j > 4) return;
  [o[i], o[j]] = [o[j], o[i]]; set('upd.order', o); keep(paintDesk);
}
function keep(fn) {
  const a = document.activeElement, k = a?.dataset?.b, pos = a?.selectionStart, act = a?.dataset?.act, s = a?.dataset?.s, y = scrollY;
  fn();
  const n = k ? document.querySelector(`#desk [data-b="${k}"]:not([type=radio]),#desk [data-b="${k}"][type=radio][value="${a.value}"]`) : act ? document.querySelector(`[data-act="${act}"][data-s="${s}"]`) : null;
  if (n && !n.disabled) { n.focus({ preventScroll: true }); try { if (pos != null) n.setSelectionRange(pos, pos); } catch { /* not a text field */ } }
  scrollTo(0, y);
}

// ---------- events ----------
const app = document.getElementById('app');
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const f = ACTS[t.dataset.act]; if (f) f(t, e);
});
app.addEventListener('submit', (e) => {
  if (e.target.id !== 'login') return;
  e.preventDefault();
  const f = new FormData(e.target), name = String(f.get('name')).trim(), email = String(f.get('email')).trim();
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.msg = D.TEXT.reasons.bad_login; return render(); }
  doLogin(name, email);
});
app.addEventListener('change', (e) => {
  const t = e.target, b = t.dataset.b; if (!b) return;
  if (b === 'esc.opts') {
    const cur = new Set(S.answers.esc.opts); t.checked ? cur.add(t.value) : cur.delete(t.value);
    S.answers.esc.opts = [...cur].slice(0, 3); if (!cur.has(S.answers.esc.rec)) S.answers.esc.rec = ''; changed(); return keep(paintDesk);
  }
  set(b, t.value);
  if (b.startsWith('cards.')) { paintBoard(); if (S.screen >= 2) keep(paintDesk); }
  else if (/^risks\.\d\.topic$/.test(b)) { const i = +b.split('.')[1], r = S.answers.risks[i]; for (const k of ['cause', 'event', 'effect']) r[k] = ''; keep(paintDesk); }
  else if (b.startsWith('risks.') || b === 'upd.badLine') keep(paintDesk);
  else if (b.startsWith('ask.') || b.startsWith('conf.')) paintFeed();
  else if (b === 'urgentWaits' || b === 'stale.card') { /* nothing else depends on it */ }
});
app.addEventListener('input', (e) => {
  const t = e.target, b = t.dataset.b; if (!b || t.tagName !== 'TEXTAREA') return;
  set(b, t.value); const c = $(`[data-c="${b}"]`); if (c) c.textContent = `${t.value.length} of ${t.maxLength}`;
});
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (S.dialog) { S.dialog = null; paintLayer(); } else if (S.sheet) ACTS.closesheet(); else if (S.drawer) ACTS.closedoc();
});
matchMedia('(min-width:760px)').addEventListener('change', () => { if (S.stage === 'room') { if (wide() && S.tab === 'feed') S.tab = 'board'; paintTop(); paintDays(); } });

// dragging, by the grip, with a mouse or a finger
let drag = null;
app.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('.grip'); if (!g) return;
  e.preventDefault();
  const card = g.closest('.card'), r = card.getBoundingClientRect(), ghost = card.cloneNode(true);
  ghost.classList.add('ghost-card'); document.body.appendChild(ghost);
  drag = { id: card.dataset.id, ghost, dx: e.clientX - r.left, dy: e.clientY - r.top };
  place(e);
});
const place = (e) => { drag.ghost.style.left = e.clientX - drag.dx + 'px'; drag.ghost.style.top = e.clientY - drag.dy + 'px'; const col = document.elementFromPoint(e.clientX, e.clientY)?.closest('.col'); document.querySelectorAll('.col.over').forEach((n) => n.classList.remove('over')); col?.classList.add('over'); };
addEventListener('pointermove', (e) => { if (drag) place(e); });
const drop = (e, ok) => { if (!drag) return; const col = ok ? document.elementFromPoint(e.clientX, e.clientY)?.closest('.col') : null; drag.ghost.remove(); document.querySelectorAll('.col.over').forEach((n) => n.classList.remove('over')); const id = drag.id; drag = null; if (col) moveCard(id, col.dataset.col); };
addEventListener('pointerup', (e) => drop(e, true));
addEventListener('pointercancel', (e) => drop(e, false));

// ---------- screens ----------
function endHTML() {
  return `<main class="end"><section class="endcard"><img src="/img/scene-end-v1.svg" alt="" width="400" height="220"><div class="body">${logo('dark')}<h1>Shift ended</h1><p>Thank you. Your work is submitted. Shifts used: ${S.used} of ${D.VAR.maxShifts}.</p>${S.used < D.VAR.maxShifts ? '<p>Log in again when you are ready for your next shift.</p>' : ''}<div class="row2"><button class="btn gold" data-act="again">Back to sign in</button></div></div></section></main>`;
}
function render() {
  if (S.stage === 'wall') { app.innerHTML = wallHTML(); $('input[name=name]')?.focus(); return; }
  if (S.stage === 'end') { app.innerHTML = endHTML(); return; }
  if (!$('#room')) app.innerHTML = roomShell();
  paintAll();
}
(function boot() {
  const saved = store.read();
  if (saved?.me?.learner && saved.me.device && saved.me.n) {
    S.me = saved.me; S.rev = saved.rev || 0; S.answers = normalize(saved.answers); S.dirty = !!saved.dirty;
    S.screen = Number.isInteger(saved.screen) ? Math.min(3, Math.max(0, saved.screen)) : 0; S.tab = wide() ? 'board' : 'feed'; S.stage = 'room';
    render(); if (S.dirty) { S.net = navigator.onLine ? 'saved' : 'waiting'; paintSave(); }
  } else render();
})();
