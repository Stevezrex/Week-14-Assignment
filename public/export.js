// Builds CSV, DOCX and PDF in the browser from the dashboard's records. Loaded only when an export is requested.
const FIELDS = [['issue', 'Issue'], ['effect', 'Effect'], ['tried', 'What you tried'], ['options', 'Options with a recommendation'], ['by', 'Decision needed by'], ['decisions', 'Decisions needed line (client update)']];
const CSV_HEAD = ['name', 'email', 'attempt', 'status', 'submitted', 'score', 'issue', 'effect', 'what_you_tried', 'options_with_recommendation', 'decision_needed_by', 'decisions_needed_line'];

const statusText = (a) => (a.status === 'open' ? 'Open (draft, not submitted)' : a.source === 'assessor' ? 'Closed by assessor' : 'Submitted');
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const head = (l, a, max) => `Attempt ${a.n} of 3: ${statusText(a)}${a.submitted ? ', ' + when(a.submitted) : ''}. Score ${a.score} of ${max}.`;

// A cell that starts like a formula gets a leading apostrophe so a spreadsheet will not run it.
const cell = (v) => { let t = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(t)) t = "'" + t; return '"' + t.replaceAll('"', '""') + '"'; };
export function csv(learners) {
  const rows = [CSV_HEAD.join(',')];
  for (const l of learners) for (const a of l.attempts) rows.push([l.name, l.email, a.n, statusText(a), a.submitted || '', a.score, ...FIELDS.map(([k]) => a.typed[k])].map(cell).join(','));
  return '\ufeff' + rows.join('\r\n') + '\r\n';
}

// ---- DOCX: a minimal package written as an uncompressed zip ----
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const u16 = (n) => [n & 255, (n >> 8) & 255];
const u32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data), flags = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21)];
    const local = new Uint8Array([0x50, 0x4b, 3, 4, ...flags, ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)]);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...flags, ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name);
    parts.push(local, name, data); offset += local.length + name.length + data.length;
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  return [...parts, ...central, new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(offset), ...u16(0)])];
}
const xml = (t) => String(t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const para = (text, { size = 22, bold = false, color = '000000', before = 0, after = 80, pageBreak = false } = {}) =>
  `<w:p><w:pPr>${pageBreak ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${before}" w:after="${after}"/></w:pPr><w:r><w:rPr>${bold ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr>${String(text).split('\n').map((line, i) => `${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${xml(line)}</w:t>`).join('')}</w:r></w:p>`;
export function docx(learners, max) {
  const body = learners.map((l, i) => para(`${l.name} (${l.email})`, { size: 32, bold: true, color: '0E3B3F', pageBreak: i > 0, after: 120 }) +
    l.attempts.map((a) => para(head(l, a, max), { size: 24, bold: true, color: '165A5E', before: 160 }) + FIELDS.map(([k, label]) => para(label, { size: 20, bold: true, color: '5B6B6C', before: 80, after: 20 }) + para(a.typed[k] || '(blank)')).join('')).join('')).join('');
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  return new Blob(zip([
    { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
    { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>` },
  ]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

// ---- PDF: standard Helvetica, text only. Accents are dropped and other characters become "?" ----
const WIDTH = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const ascii = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u20A6/g, 'N').replace(/[\u2013\u2014]/g, '-').replace(/[^\x20-\x7E\n]/g, '?');
const width = (s, size, bold) => [...s].reduce((n, c) => n + WIDTH[c.charCodeAt(0) - 32], 0) * size / 1000 * (bold ? 1.08 : 1);
function wrap(text, size, bold, limit) {
  const out = [];
  for (const para of ascii(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && width(next, size, bold) > limit) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}
export function pdf(learners, max) {
  const M = 50, W = 595, H = 842, limit = W - 2 * M, lines = [];
  const add = (text, size, bold, gap) => wrap(text, size, bold, limit).forEach((t, i) => lines.push({ t, size, bold, gap: i ? 0 : gap }));
  learners.forEach((l, i) => {
    if (i) lines.push({ page: true });
    add(`${l.name} (${l.email})`, 15, true, 0);
    for (const a of l.attempts) {
      add(head(l, a, max), 11, true, 12);
      for (const [k, label] of FIELDS) { add(label, 9, true, 7); add(a.typed[k] || '(blank)', 10, false, 1); }
    }
  });
  const pages = [[]]; let y = H - M;
  for (const ln of lines) {
    if (ln.page) { pages.push([]); y = H - M; continue; }
    const step = ln.size * 1.3;
    if (y - ln.gap - step < M) { pages.push([]); y = H - M; }
    y -= ln.gap + step; pages.at(-1).push(`BT /${ln.bold ? 'F2' : 'F1'} ${ln.size} Tf ${M} ${y.toFixed(1)} Td (${ln.t.replace(/[\\()]/g, '\\$&')}) Tj ET`);
  }
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${pages.map((_, i) => `${5 + 2 * i} 0 R`).join(' ')}] /Count ${pages.length} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  pages.forEach((p, i) => { const s = p.join('\n'); objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
  let out = '%PDF-1.4\n'; const at = [];
  objs.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([out], { type: 'application/pdf' });
}

export const build = (format, learners, max) => (format === 'docx' ? docx(learners, max) : format === 'pdf' ? pdf(learners, max) : new Blob([csv(learners)], { type: 'text/csv;charset=utf-8' }));
