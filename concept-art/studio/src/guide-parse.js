// The Founder's Guide as data (G4). The approved Markdown files under guide/ are the single instructional
// source: the in-app Help (src/help.js) and the illustrated PDFs (guide/tools/build-pdfs.mjs) both read them
// through this module, so a wording change made once in the Markdown reaches every edition. It understands
// only the Markdown the guide uses: headings, paragraphs, ordered and bulleted lists (one nested level),
// tables, images, links, bold, italic, code and single-line HTML comments. No dependencies; browser and Node.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ESC[c]);

// GitHub's heading anchors, so links written for GitHub keep working in Help and the PDF.
export const slug = (text) => plain(text).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');

// Inline Markdown to text with no markup, for search and anchors.
export function plain(s) {
  return String(s ?? '').replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\\([|*_`[\]])/g, '$1');
}

// Inline Markdown to HTML. `link(href, text)` decides what a link becomes; it returns an HTML string.
export function inline(s, { link = (href, text) => `<a href="${esc(href)}">${text}</a>` } = {}) {
  const parts = [];
  const keep = (html) => `\u0000${parts.push(html) - 1}\u0000`;
  let t = String(s ?? '');
  t = t.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`));
  t = t.replace(/\\([|*_`[\]])/g, (_, c) => keep(esc(c)));
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => keep(link(href, inline(text, { link }))));
  t = esc(t);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[i]);
}

const LIST = /^(\s*)(\d+\.|[-*])\s+(.*)$/;
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());

// Markdown to a flat list of blocks: { t: 'h', level, text, id } · { t: 'p', text } · { t: 'ol' | 'ul', items: [{ text, children }] }
// · { t: 'table', head, rows } · { t: 'img', alt, src } · { t: 'comment', text }.
export function blocks(md) {
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{1,6})\s+(.*?)\s*$/.exec(line))) { out.push({ t: 'h', level: m[1].length, text: m[2], id: slug(m[2]) }); i++; continue; }
    if ((m = /^<!--\s*(.*?)\s*-->$/.exec(line.trim()))) { out.push({ t: 'comment', text: m[1] }); i++; continue; }
    if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(line.trim()))) { out.push({ t: 'img', alt: m[1], src: m[2] }); i++; continue; }
    if (line.trim().startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      const [head, , ...body] = rows;
      out.push({ t: 'table', head: cells(head), rows: body.map(cells) });
      continue;
    }
    if ((m = LIST.exec(line)) && m[1].length < 2) {
      const type = /\d/.test(m[2]) ? 'ol' : 'ul';
      const start = type === 'ol' ? Number(m[2].slice(0, -1)) : 1;
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        const lm = LIST.exec(l);
        if (lm && lm[1].length < 2) {
          if ((/\d/.test(lm[2]) ? 'ol' : 'ul') !== type) break;
          items.push({ text: lm[3], children: [] }); i++; continue;
        }
        if (lm && items.length) {
          const kids = items.at(-1).children;
          const kt = /\d/.test(lm[2]) ? 'ol' : 'ul';
          if (kids.at(-1)?.t !== kt) kids.push({ t: kt, items: [] });
          kids.at(-1).items.push({ text: lm[3], children: [] }); i++; continue;
        }
        if (l.trim() && /^\s+/.test(l) && items.length) {
          const kids = items.at(-1).children;
          const target = kids.length ? kids.at(-1).items.at(-1) : items.at(-1);
          target.text += ' ' + l.trim(); i++; continue;
        }
        if (!l.trim()) {
          // A blank line ends the list unless the next item of the same list follows it.
          let j = i; while (j < lines.length && !lines[j].trim()) j++;
          const nm = LIST.exec(lines[j] ?? '');
          if (nm && nm[1].length < 2 && (/\d/.test(nm[2]) ? 'ol' : 'ul') === type) { i = j; continue; }
        }
        break;
      }
      out.push({ t: type, start, items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6})\s/.test(lines[i]) && !(LIST.exec(lines[i]) && LIST.exec(lines[i])[1].length < 2) && !lines[i].trim().startsWith('|') && !/^<!--/.test(lines[i].trim())) para.push(lines[i++].trim());
    out.push({ t: 'p', text: para.join(' ') });
  }
  return out;
}

// Blocks to HTML. `link` as in inline(); `img(src, alt)` decides what an image becomes.
export function render(bs, opts = {}) {
  const { img = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}">`, headingOffset = 0 } = opts;
  const li = (it) => `<li>${inline(it.text, opts)}${render(it.children, opts)}</li>`;
  return bs.map((b) => {
    if (b.t === 'h') { const l = Math.min(6, b.level + headingOffset); return `<h${l} id="${esc(b.id)}">${inline(b.text, opts)}</h${l}>`; }
    if (b.t === 'p') return `<p>${inline(b.text, opts)}</p>`;
    if (b.t === 'ol') return `<ol${b.start && b.start !== 1 ? ` start="${b.start}"` : ''}>${b.items.map(li).join('')}</ol>`;
    if (b.t === 'ul') return `<ul>${b.items.map(li).join('')}</ul>`;
    if (b.t === 'img') return img(b.src, b.alt);
    if (b.t === 'table') return `<div class="tbl-wrap"><table><thead><tr>${b.head.map((h) => `<th scope="col">${inline(h, opts)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, k) => k === 0 ? `<th scope="row">${inline(c, opts)}</th>` : `<td>${inline(c, opts)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return '';
  }).join('');
}

// Split blocks into ## sections: { id, title, blocks }, with anything before the first ## as `lead`.
export function sections(bs) {
  const out = { lead: [], sections: [] };
  for (const b of bs) {
    if (b.t === 'h' && b.level === 1) { out.title = b.text; continue; }
    if (b.t === 'h' && b.level === 2) { out.sections.push({ id: b.id, title: b.text, blocks: [] }); continue; }
    (out.sections.at(-1)?.blocks ?? out.lead).push(b);
  }
  return out;
}

const SHOT = /^(.+?):\s*\[iPad\]\(([^)]+)\)\s*·\s*\[iPhone\]\(([^)]+)\)\s*$/;

// The Founder's Guide's task sections in their fixed shape: kicker, introduction, numbered steps,
// Keep in mind, Done when, the screenshots under "See it in the Studio", and any other subsections.
export function task(section) {
  const t = { id: section.id, title: section.title, kicker: null, intro: [], steps: [], keep: [], done: null, shots: [], extra: [] };
  let mode = 'intro';
  for (const b of section.blocks) {
    if (b.t === 'h' && b.level === 3) { mode = /^see it in the studio$/i.test(b.text) ? 'shots' : 'extra'; if (mode === 'extra') t.extra.push({ id: b.id, title: b.text, blocks: [] }); continue; }
    if (mode === 'shots') {
      if (b.t === 'ul') for (const it of b.items) { const m = SHOT.exec(it.text); if (m) t.shots.push({ label: m[1].trim(), ipad: m[2], iphone: m[3] }); }
      continue;
    }
    if (mode === 'extra') { t.extra.at(-1).blocks.push(b); continue; }
    if (b.t === 'p' && /^\*[^*].*\*$/.test(b.text) && !t.kicker && !t.intro.length && !t.steps.length) { t.kicker = b.text.slice(1, -1); continue; }
    if (b.t === 'p' && /^\*\*Keep in mind:\*\*/.test(b.text)) { mode = 'keep'; const rest = b.text.replace(/^\*\*Keep in mind:\*\*\s*/, ''); if (rest) t.keep.push({ t: 'p', text: rest }); continue; }
    if (b.t === 'p' && /^\*\*Done when:\*\*/.test(b.text)) { mode = 'after'; t.done = b.text.replace(/^\*\*Done when:\*\*\s*/, ''); continue; }
    if (mode === 'keep') { t.keep.push(b); continue; }
    if (b.t === 'ol' && mode === 'intro') {
      mode = 'steps';
      for (const it of b.items) { const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(it.text); t.steps.push({ lead: m ? m[1].replace(/\.$/, '') : null, text: m ? m[2] : it.text, children: it.children }); }
      continue;
    }
    if (mode === 'intro') t.intro.push(b); else if (mode !== 'after') t.extra.push({ id: null, title: null, blocks: [b] });
  }
  return t;
}

// The whole guide: { title, lead, route, tasks }. The route is the ordered list of task links in the
// "Make a concept sheet, start to finish" section; Help offers it as the guided walkthrough.
export function parseGuide(md) {
  const s = sections(blocks(md));
  const tasks = s.sections.map(task);
  const routeSection = s.sections.find((x) => /start to finish/i.test(x.title));
  const route = [];
  for (const b of routeSection?.blocks ?? []) if (b.t === 'ol') for (const it of b.items) {
    const m = /\[([^\]]+)\]\(#([^)]+)\)/.exec(it.text);
    if (m) route.push({ id: m[2], title: m[1], note: plain(it.text.replace(m[0], '')).replace(/^[\s.:—–-]+/, '').trim() });
  }
  return { title: s.title, lead: s.lead, sections: s.sections, tasks, route };
}

// Quick reference: groups of one-line answers under ## headings.
export function parseQuick(md) {
  const s = sections(blocks(md));
  return { title: s.title, lead: s.lead, groups: s.sections.map((x) => ({ id: x.id, title: x.title, lines: x.blocks.filter((b) => b.t === 'p').map((b) => b.text) })) };
}

// Contextual notes: each ## heading carries `<!-- id: … · topic: … -->`, then **What it means.** and **What to do next.**
export function parseContext(md) {
  const out = {};
  for (const sec of sections(blocks(md)).sections) {
    const meta = sec.blocks.find((b) => b.t === 'comment')?.text ?? '';
    const id = /id:\s*([\w-]+)/.exec(meta)?.[1];
    if (!id) continue;
    const para = (label) => sec.blocks.find((b) => b.t === 'p' && b.text.startsWith(`**${label}.**`))?.text.replace(`**${label}.**`, '').trim() ?? '';
    out[id] = { id, title: sec.title, topic: /topic:\s*([\w-]+)/.exec(meta)?.[1] ?? null, means: para('What it means'), next: para('What to do next') };
  }
  return out;
}

// Numbered markers over a screenshot, from guide/screenshots/annotations.json: an outline around each named
// control and its number pinned to the outline's top-left corner, so the control's own label stays readable.
// Positions are percentages of the captured viewport. Help and the PDF both draw them with this function.
export function shotMarks(meta) {
  if (!meta?.marks?.length) return '';
  const pc = (v, of) => (100 * v / of).toFixed(2) + '%';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  return meta.marks.map((k) => `<span class="mk-box" style="left:${pc(k.x, meta.width)};top:${pc(k.y, meta.height)};width:${pc(k.w, meta.width)};height:${pc(k.h, meta.height)}" aria-hidden="true"></span>`
    + `<span class="mk" style="left:${pc(clamp(k.x, 12, meta.width - 12), meta.width)};top:${pc(clamp(k.y, 12, meta.height - 12), meta.height)}" aria-hidden="true">${k.n}</span>`).join('');
}

// The legend under a screenshot: each marker's number, the control's exact on-screen name and a short note.
export function shotLegend(meta) {
  if (!meta?.marks?.length) return '';
  return `<ol class="mk-legend">${meta.marks.map((k) => `<li value="${k.n}"><p><b>${esc(k.label)}</b>${k.note ? ` <span>${esc(k.note)}</span>` : ''}</p></li>`).join('')}</ol>`;
}

// Help's three ways in. Each gathers the guide's tasks by their kicker line; the PDF's opening page uses the same.
export const INTENTS = {
  new: { title: 'I want to start something new', sub: 'Pick an assignment, get its plan approved and start the sheet.', kickers: ['Start something new', 'Create art', 'Create art, optional'], quick: 'start-new' },
  continue: { title: 'I want to continue working', sub: 'Find your draft and the very next step.', kickers: ['Keep working', 'Finish and deliver', 'Continue or recover', 'Optional shortcuts', 'Revise art, optional', 'Look after the budget'], quick: 'stop-and-return' },
  stuck: { title: 'I’m stuck or I’ve forgotten what to do', sub: 'Short answers for what you can see on screen.', kickers: [], quick: 'if-you-get-stuck' },
};
