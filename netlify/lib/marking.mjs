// Marking, answer checks and rubric text. Runs on the server only. Nothing here reaches public/.

const LIMITS = { esc: 400, decisions: 300 };
const IDS = 40;

const CARD_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'cu'];
const MAIN = CARD_IDS.slice(0, 8);
const COLS = ['todo', 'doing', 'blocked', 'done'];
const ORDER = ['decisions', 'status', 'progress', 'blockers', 'next'];
const WAIT_DEFAULT = { c1: 'hall', c2: 'caterer', c3: 'okoro', c4: '', c5: 'supplier', c6: 'caterer', c7: 'adeyemi', c8: '', cu: '' };

export function blank() {
  const cards = {};
  for (const id of CARD_IDS) cards[id] = { col: 'todo', due: '', type: '', done: '', pri: '', wait: WAIT_DEFAULT[id], bType: '', since: '', need: '', chase: '' };
  const row = () => ({ topic: '', cause: '', event: '', effect: '', lik: '', imp: '', resp: '', trig: '', owner: '', review: '', status: 'open' });
  return {
    cards,
    ask: { r4: '', r7: '', r8: '' },
    buffer: '',
    urgentWaits: '',
    stale: { card: '', act: '' },
    risks: [row(), row(), row()],
    esc: { trigger: '', first: '', opts: [], rec: '', issue: '', effect: '', tried: '', options: '', by: '' },
    conf: { what: '', who: '', when: '' },
    upd: { status: '', done: '', agreed: '', fore: '', order: ['status', 'progress', 'blockers', 'next', 'decisions'], l1: '', l2: '', l3: '', badLine: '', badCheck: '', decisions: '' },
  };
}

class Bad extends Error { constructor(reason) { super(reason); this.reason = reason; } }

const id = (v, d) => { if (v === undefined) return d; if (typeof v !== 'string' || v.length > IDS) throw new Bad('bad_id'); return v; };
const typed = (v, d, max) => { if (v === undefined) return d; if (typeof v !== 'string') throw new Bad('bad_text'); if (v.length > max) throw new Bad('too_long'); return v; };
const obj = (v) => { if (v === undefined) return {}; if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Bad('bad_shape'); return v; };

// Returns a clean answer set with every field present, or throws Bad.
export function clean(input) {
  const a = obj(input), b = blank();
  const out = { cards: {}, ask: {}, stale: {}, esc: {}, conf: {}, upd: {} };
  const cards = obj(a.cards);
  for (const cid of CARD_IDS) {
    const c = obj(cards[cid]), d = b.cards[cid], o = {};
    for (const k of Object.keys(d)) o[k] = id(c[k], d[k]);
    if (!COLS.includes(o.col)) throw new Bad('bad_col');
    out.cards[cid] = o;
  }
  const ask = obj(a.ask); for (const k of Object.keys(b.ask)) out.ask[k] = id(ask[k], '');
  out.buffer = id(a.buffer, ''); out.urgentWaits = id(a.urgentWaits, '');
  const st = obj(a.stale); out.stale.card = id(st.card, ''); out.stale.act = id(st.act, '');
  if (a.risks !== undefined && (!Array.isArray(a.risks) || a.risks.length !== 3)) throw new Bad('bad_risks');
  out.risks = b.risks.map((d, i) => { const r = obj(a.risks?.[i]), o = {}; for (const k of Object.keys(d)) o[k] = id(r[k], d[k]); return o; });
  const e = obj(a.esc);
  for (const k of ['trigger', 'first', 'rec']) out.esc[k] = id(e[k], '');
  if (e.opts !== undefined && (!Array.isArray(e.opts) || e.opts.length > 3)) throw new Bad('bad_opts');
  out.esc.opts = (e.opts || []).map((x) => id(x, ''));
  for (const k of ['issue', 'effect', 'tried', 'options', 'by']) out.esc[k] = typed(e[k], '', LIMITS.esc);
  const cf = obj(a.conf); for (const k of ['what', 'who', 'when']) out.conf[k] = id(cf[k], '');
  const u = obj(a.upd);
  for (const k of ['status', 'done', 'agreed', 'fore', 'l1', 'l2', 'l3', 'badLine', 'badCheck']) out.upd[k] = id(u[k], '');
  if (u.order !== undefined) {
    if (!Array.isArray(u.order) || u.order.length !== 5 || [...u.order].sort().join() !== [...ORDER].sort().join()) throw new Bad('bad_order');
  }
  out.upd.order = u.order ? [...u.order] : [...b.upd.order];
  out.upd.decisions = typed(u.decisions, '', LIMITS.decisions);
  return out;
}

export function typedPieces(a) {
  return { issue: a.esc?.issue || '', effect: a.esc?.effect || '', tried: a.esc?.tried || '', options: a.esc?.options || '', by: a.esc?.by || '', decisions: a.upd?.decisions || '' };
}

// Accepted sets. Day numbers: Mon of week 1 is day 1, Fri of week 2 is day 10, Fri of week 3 is day 15, event Saturday is day 16.
const KEY = {
  ask: { r4: 'q2', r7: 'q3', r8: 'q1' },
  real: { c1: 5, c2: 8, c3: 3, c4: 9, c5: 5, c6: 8, c7: 10, c8: 12 },
  type: { c1: 'hard', c2: 'hard', c3: 'hard', c4: 'hard', c5: 'hard', c6: 'hard', c7: 'soft', c8: 'soft' },
  done: { c1: ['d3'], c2: ['d2'], c3: ['d1', 'd4'], c4: ['d4'], c5: ['d1'], c6: ['d3'], c7: ['d2'], c8: ['d4'] },
  pri: { c3: ['must', 'should'], c4: ['must'], c5: ['must'], c7: ['should', 'could'], c8: ['should', 'must'] },
  blocks: ['c1', 'c2', 'c6'],
  risk: {
    chairs: { cause: 'ca2', event: 'ev1', effect: 'ef3', lik: ['medium', 'high'], imp: ['high'], resp: ['rs3'], trig: ['tg1', 'tg3'], review: [2, 3, 4, 5] },
    menu: { cause: 'ca3', event: 'ev4', effect: 'ef1', lik: ['medium', 'high'], imp: ['high'], resp: ['rs1'], trig: ['tg1', 'tg3'], review: [2, 3, 4, 5, 6, 7, 8] },
    own: { cause: 'ca1', event: 'ev2', effect: 'ef4', lik: ['low', 'medium'], imp: ['medium', 'high'], resp: ['rs5'], trig: ['tg4'], review: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
  },
  owner: ['va', 'ngozi'],
  stale: { card: 'c7', act: ['do', 'defer'] },
  valid: ['o1', 'o3', 'o5'],
  conf: { what: 'two_parts', who: 'ngozi', when: '7' },
  upd: { status: 'at_risk', agreed: '12', fore: '13', labels: ['estimate', 'fact', 'assumption'], badLine: 'L4', badCheck: 'privacy' },
};

function rowScore(r) {
  const k = KEY.risk[r.topic];
  if (!k) return 0;
  const n = (x) => Number(x);
  return (r.cause === k.cause) + (r.event === k.event) + (r.effect === k.effect) + k.lik.includes(r.lik) + k.imp.includes(r.imp) +
    k.resp.includes(r.resp) + k.trig.includes(r.trig) + KEY.owner.includes(r.owner) + (r.review !== '' && k.review.includes(n(r.review)));
}

export function mark(a) {
  const m = { day1: {}, day2: {}, day6: {}, day10: {} };
  const cards = a.cards;
  // Day 1
  m.day1.clarify = ['r4', 'r7', 'r8'].reduce((s, k) => s + (a.ask[k] === KEY.ask[k]), 0);
  let fields = 0;
  for (const c of MAIN) {
    const x = cards[c], due = Number(x.due);
    fields += (x.due !== '' && due >= 1 && due <= KEY.real[c]) + (x.type === KEY.type[c]) + KEY.done[c].includes(x.done) + (KEY.blocks.includes(c) ? ['must'] : KEY.pri[c]).includes(x.pri);
  }
  m.day1.cards = fields;
  const doing = CARD_IDS.filter((c) => cards[c].col === 'doing');
  m.day1.doing = doing.length >= 1 && doing.length <= 3 ? 1 : 0;
  m.day1.buffer = ['1', '2', '3'].includes(a.buffer) ? 1 : 0;
  // Days 2 to 5
  const inDoing = cards.cu.col === 'doing';
  const room = inDoing && doing.length <= 3;
  const others = doing.filter((c) => c !== 'cu').length;
  const named = MAIN.includes(a.urgentWaits) && cards[a.urgentWaits].col !== 'doing';
  m.day2.urgent = (inDoing ? 1 : 0) + (room ? 1 : 0) + (room && (named || (a.urgentWaits === 'none' && others <= 2)) ? 1 : 0);
  const x5 = cards.c5, bl = x5.col === 'blocked';
  m.day2.chairs = (bl ? 1 : 0) + (bl && x5.bType === 'third') + (bl && x5.wait !== '') + (bl && x5.since !== '') + (bl && x5.need !== '') + (bl && x5.chase !== '');
  m.day2.stale = (a.stale.card === KEY.stale.card ? 1 : 0) + (a.stale.card === KEY.stale.card && KEY.stale.act.includes(a.stale.act) ? 1 : 0);
  const rs = a.risks.map(rowScore).sort((p, q) => q - p);
  m.day2.risks = rs[0] + rs[1];
  m.day2.own = a.risks.some((r) => r.topic === 'own' && r.cause === KEY.risk.own.cause) ? 1 : 0;
  // Days 6 to 10
  const e = a.esc;
  m.day6.trigger = e.trigger === 'rule_off' ? 1 : 0;
  m.day6.first = e.first === 'ngozi' ? 1 : 0;
  const picked = [...new Set(e.opts)];
  m.day6.options = Math.min(3, picked.filter((o) => KEY.valid.includes(o)).length) + (picked.includes(e.rec) && KEY.valid.includes(e.rec) ? 1 : 0);
  m.day6.confirm = (a.conf.what === KEY.conf.what) + (a.conf.who === KEY.conf.who) + (a.conf.when === KEY.conf.when);
  m.day6.records = (cards.c2.col === 'blocked' && cards.c2.bType === 'third' ? 1 : 0) + (a.risks.some((r) => r.topic === 'menu' && r.status === 'issue') ? 1 : 0);
  // Day 10
  const u = a.upd;
  m.day10.status = u.status === KEY.upd.status ? 1 : 0;
  m.day10.counts = u.done !== '' && Number(u.done) === MAIN.filter((c) => cards[c].col === 'done').length ? 1 : 0;
  m.day10.dates = (u.agreed === KEY.upd.agreed ? 1 : 0) + (u.fore === KEY.upd.fore ? 1 : 0);
  m.day10.order = u.order[0] === 'decisions' ? 1 : 0;
  m.day10.labels = [u.l1, u.l2, u.l3].reduce((s, v, i) => s + (v === KEY.upd.labels[i]), 0);
  m.day10.draft = (u.badLine === KEY.upd.badLine ? 1 : 0) + (u.badCheck === KEY.upd.badCheck ? 1 : 0);
  const score = Object.values(m).reduce((s, g) => s + Object.values(g).reduce((p, q) => p + q, 0), 0);
  return { score, marks: m };
}

export const MAX = 88;

export { Bad, KEY };
