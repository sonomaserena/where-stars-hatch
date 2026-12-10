// Built-in Help (G4). The Founder's Guide inside the Studio, read from the same Markdown files that make the
// PDFs (guide/*.md, through guide-parse.js), so there is one set of instructions. Help opens over whatever you
// are doing and never changes it: no view switch, no save, no selection change. Closing returns you exactly
// where you were. Three levels: Quick help (one-line answers), walkthroughs (numbered steps for a whole task)
// and detailed reference (the technical, workflow and troubleshooting references). Contextual notes (the small
// "?" beside a control, or a tap on a faded control) come from guide/contextual-help.md. No tutorial runs by
// itself, nothing pops up unasked, and there is no chatbot. Help remembers only your place in its walkthrough
// and the steps you ticked, on this device.
import { blocks, render, inline, plain, parseGuide, parseQuick, parseContext, sections, esc, shotMarks, shotLegend, INTENTS } from './guide-parse.js';

const KEY = 'wsh-studio-help';
const GITHUB = 'https://github.com/sonomaserena/where-stars-hatch/blob/main/';
const REFS = {
  technical: { file: 'technical-reference.md', title: 'Interface reference', blurb: 'Every workspace and tool, what each control does, and how the layout changes with screen width.' },
  workflow: { file: 'workflow-reference.md', title: 'Workflow reference', blurb: 'The full production paths, step by step, with every on-screen word.' },
  troubleshooting: { file: 'troubleshooting-reference.md', title: 'Troubleshooting and recovery', blurb: 'What each message means and what to do, from sign-in to lost drafts.' },
  context: { file: 'contextual-help.md', title: 'Notes beside the controls', blurb: 'Every short note the small ? buttons show, in one place.' },
  shots: { file: 'screenshot-index.md', title: 'Screenshot index', blurb: 'Every interface picture, what it shows, and how it was captured.' },
};
// Where a task happens in the Studio. "Go there" closes Help, opens that workspace or tool and outlines the control.
export const GO = {
  'find-your-way-around': { view: 'projects', label: 'Projects' },
  'choose-your-next-assignment': { view: 'assets', label: 'Assets' },
  'prepare-and-approve-a-plan': { view: 'assets', label: 'Assets' },
  'create-the-sheet-and-copy-briefs': { view: 'plans', label: 'Plans' },
  'make-a-generation-package': { tool: 'generate', label: 'Generate' },
  'generate-with-sunburst': { tool: 'generate', label: 'Generate' },
  'edit-artwork-with-sunburst': { tool: 'generate', label: 'Generate' },
  'check-sunburst-spending-or-turn-it-off': { tool: 'generate', label: 'Generate' },
  'import-and-position-artwork': { tool: 'artwork', label: 'Artwork' },
  'edit-text-color-and-layout': { tool: 'text', label: 'Text' },
  'review-artwork': { tool: 'artwork', label: 'Artwork' },
  'reuse-images-and-fill-several-panels': { view: 'library', label: 'Library' },
  'reuse-layouts-palettes-and-packages': { tool: 'layout', label: 'Layout' },
  'understand-production-readiness': { tool: 'handoff', label: 'Handoff' },
  'export-and-send-your-work': { tool: 'export', label: 'Export and save' },
  'save-your-work-and-switch-devices': { view: 'projects', target: '#backup-all', label: 'Projects' },
  'resume-when-you-lose-your-place': { view: 'projects', target: '#home-continue', label: 'Projects' },
};
const SYNONYMS = { save: ['backup', 'export', 'saved'], backup: ['restore', 'save'], money: ['sunburst', 'cost', 'budget', 'spend'], cost: ['sunburst', 'budget', 'estimate'], pay: ['sunburst', 'spend'],
  lost: ['missing', 'resume', 'restore'], missing: ['lost', 'restore'], picture: ['artwork', 'image'], image: ['artwork', 'picture'], art: ['artwork'], delete: ['remove'], stuck: ['quick', 'fix'],
  faded: ['disabled', 'studio'], greyed: ['disabled', 'faded'], pdf: ['export'], phone: ['iphone'], tablet: ['ipad'], print: ['pdf', 'export'], approve: ['approved', 'review'], hold: ['paused', 'held'] };
const stem = (w) => w.toLowerCase().replace(/[’']s$/, '').replace(/(ing|ed|es|s)$/, '') || w.toLowerCase();

export function createHelp({ STUDIO, toast, state, store, showView, showTool, openDraft }) {
  const $ = (id) => document.getElementById(id);
  const url = (p) => new URL('guide/' + p, STUDIO).href;
  let data = null, loading = null, stack = [], opener = null;
  const mem = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
  const remember = (patch) => { try { localStorage.setItem(KEY, JSON.stringify({ ...mem(), ...patch })); } catch { /* private mode: Help still works, it just forgets */ } };

  async function load() {
    if (data) return data;
    loading ??= (async () => {
      const text = async (f) => { const r = await fetch(url(f)); if (!r.ok) throw Error(`${f}: ${r.status}`); return r.text(); };
      const json = async (p) => { try { const r = await fetch(p); return r.ok ? await r.json() : null; } catch { return null; } };
      const [guide, quick, context, ...refs] = await Promise.all(['founders-guide.md', 'quick-reference.md', 'contextual-help.md', ...Object.values(REFS).map((r) => r.file)].map(text));
      const [edition, notes, build] = await Promise.all([json(url('edition.json')), json(url('screenshots/annotations.json')), json(new URL('build.json', STUDIO).href)]);
      const d = { guide: parseGuide(guide), quick: parseQuick(quick), context: parseContext(context), refs: {}, edition, notes: notes ?? { shots: {} }, build };
      Object.keys(REFS).forEach((k, i) => { d.refs[k] = sections(blocks(refs[i])); });
      d.task = new Map(d.guide.tasks.map((t) => [t.id, t]));
      d.index = buildIndex(d);
      data = d;
      return d;
    })().catch((e) => { loading = null; throw e; });
    return loading;
  }

  // ---------- links inside rendered guide text ----------
  function link(href, text) {
    if (/^https?:/.test(href)) return `<a href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
    const [path, hash] = href.split('#');
    let route = null;
    if (!path && hash) route = data?.task.has(hash) ? `task:${hash}` : `anchor:${hash}`;
    else if (path === 'founders-guide.md') route = hash && data?.task.has(hash) ? `task:${hash}` : 'walks';
    else if (path === 'quick-reference.md') route = 'quick';
    else if (/^screenshots\/.+\.png$/.test(path)) route = `shot:${path.slice(12)}`;
    else { const k = Object.keys(REFS).find((x) => REFS[x].file === path); if (k) route = `ref:${k}`; }
    if (route) return `<a href="#" data-route="${esc(route)}">${text}</a>`;
    // Anything else is a repository file: open it on GitHub rather than leave a broken link.
    const repo = new URL(path, 'https://x/concept-art/studio/guide/').pathname.slice(1);
    return `<a href="${esc(GITHUB + repo + (hash ? '#' + hash : ''))}" target="_blank" rel="noopener">${text}</a>`;
  }
  const md = (bs) => render(bs, { link, img: (src, alt) => figure(src.replace(/^screenshots\//, ''), alt) });
  const il = (s) => inline(s, { link });

  // ---------- screenshots with their numbered markers ----------
  function shotMeta(file) { return data.notes.shots?.[file] ?? null; }
  function figure(file, alt = '') {
    const m = shotMeta(file);
    const device = /^iphone/.test(file) ? 'iPhone' : 'iPad';
    return `<figure class="hshot ${device === 'iPhone' ? 'phone' : 'tablet'}">
      <button class="hshot-img" data-route="shot:${esc(file)}" aria-label="Enlarge: ${esc(alt || file)}">
        <img src="${esc(url('screenshots/' + file))}" alt="${esc(alt || m?.alt || file)}" loading="lazy" ${m ? `width="${m.width}" height="${m.height}"` : ''}>
        ${shotMarks(m)}
      </button>
      ${shotLegend(m)}
      <figcaption>Simulated ${device} view${m ? ` · ${m.viewport}` : ''}${m?.simulated ? ` · ${esc(m.simulated)}` : ''}. Not a photo of a device.</figcaption>
    </figure>`;
  }
  // A pair of screenshots: the one for this screen size first, the other a tap away.
  function shotPair(s) {
    const phone = matchMedia('(max-width: 900px)').matches;
    const [a, b] = phone ? [s.iphone, s.ipad] : [s.ipad, s.iphone];
    const f = (p) => p.replace(/^screenshots\//, '');
    return `<div class="hpair"><h4>${esc(cap(s.label))}</h4>${figure(f(a), s.label)}
      <p class="muted"><a href="#" data-route="shot:${esc(f(b))}">See the ${phone ? 'iPad' : 'iPhone'} version</a></p></div>`;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- search ----------
  function buildIndex(d) {
    const out = [];
    const add = (title, body, route, kind) => out.push({ title: plain(title), body: plain(body), route, kind, hay: (plain(title) + ' ' + plain(body)).toLowerCase() });
    const txt = (bs) => bs.map((b) => b.t === 'p' ? b.text : b.t === 'ol' || b.t === 'ul' ? b.items.map((i) => i.text + ' ' + txt(i.children)).join(' ') : b.t === 'table' ? [b.head, ...b.rows].flat().join(' ') : '').join(' ');
    for (const t of d.guide.tasks) {
      if (!t.steps.length && !t.intro.length) continue;
      add(t.title, [txt(t.intro), ...t.steps.map((s) => `${s.lead ?? ''} ${s.text} ${txt(s.children)}`), txt(t.keep), t.done, ...t.extra.map((x) => txt(x.blocks)), t.kicker].join(' '), `task:${t.id}`, 'Walkthrough');
      if (t.id === 'quick-fixes') t.steps.forEach((s, i) => add(s.lead ?? s.text, s.text, `task:${t.id}`, 'Quick fix'));
    }
    for (const g of d.quick.groups) for (const l of g.lines) add(g.title, l, 'quick', 'Quick help');
    for (const c of Object.values(d.context)) add(c.title, `${c.means} ${c.next}`, `tip:${c.id}`, 'Note');
    for (const [k, doc] of Object.entries(d.refs)) {
      if (k === 'context' || k === 'shots') continue;
      for (const sec of doc.sections) {
        for (const b of sec.blocks) {
          if (b.t === 'table') for (const r of b.rows) add(r[0], r.slice(1).join(' '), `ref:${k}#${sec.id}`, REFS[k].title);
          else if (b.t === 'ol' || b.t === 'ul') for (const it of b.items) add(sec.title, it.text, `ref:${k}#${sec.id}`, REFS[k].title);
          else if (b.t === 'p') add(sec.title, b.text, `ref:${k}#${sec.id}`, REFS[k].title);
        }
      }
    }
    return out;
  }
  function search(q) {
    const terms = q.toLowerCase().split(/[^\p{L}\p{N}#×]+/u).filter((w) => w.length > 1);
    if (!terms.length) return [];
    const forms = terms.map((t) => [t, stem(t), ...(SYNONYMS[t] ?? SYNONYMS[stem(t)] ?? [])]);
    const score = (e, needAll) => {
      let s = 0, hit = 0;
      for (const f of forms) {
        let best = 0;
        for (const w of f) { const inTitle = e.title.toLowerCase().includes(w); const inBody = e.hay.includes(w); best = Math.max(best, inTitle ? 6 : inBody ? 2 : 0) * (w === f[0] ? 1 : 0.6); }
        if (best) hit++; s += best;
      }
      if (needAll && hit < forms.length) return 0;
      if (e.hay.includes(q.toLowerCase().trim())) s += 8;
      return s + (e.kind === 'Walkthrough' ? 1 : e.kind === 'Quick fix' || e.kind === 'Quick help' ? 1.5 : 0);
    };
    let res = data.index.map((e) => ({ e, s: score(e, true) })).filter((x) => x.s > 0);
    if (!res.length) res = data.index.map((e) => ({ e, s: score(e, false) })).filter((x) => x.s > 0);
    const seen = new Set();
    return res.sort((a, b) => b.s - a.s).filter(({ e }) => { const k = e.kind === 'Quick help' ? e.route + '|' + e.body : e.route; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 14).map(({ e }) => ({ ...e, snippet: snippet(e.body, forms.flat()) }));
  }
  function snippet(body, words) {
    const lower = body.toLowerCase();
    const at = Math.min(...words.map((w) => lower.indexOf(w)).filter((i) => i >= 0), body.length);
    const start = at === body.length ? 0 : Math.max(0, at - 50);
    let s = (start ? '…' : '') + body.slice(start, start + 170) + (start + 170 < body.length ? '…' : '');
    s = esc(s);
    const ws = [...new Set(words)].filter((x) => x.length > 2).sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (ws.length) s = s.replace(new RegExp(`(?<![\\p{L}&])((?:${ws.join('|')})\\p{L}*)`, 'giu'), '<mark>$1</mark>');
    return s;
  }

  // ---------- pages ----------
  const tasksFor = (kickers) => data.guide.tasks.filter((t) => kickers.includes(t.kicker)).sort((a, b) => kickers.indexOf(a.kicker) - kickers.indexOf(b.kicker));
  const taskList = (ts) => `<ul class="hlist">${ts.map((t) => `<li><a href="#" data-route="task:${t.id}"><b>${esc(t.title)}</b><span>${t.steps.length} steps${t.kicker ? ' · ' + esc(t.kicker.toLowerCase()) : ''}</span></a></li>`).join('')}</ul>`;
  const quickGroup = (id) => { const g = data.quick.groups.find((x) => x.id === id); return g ? `<div class="hquick">${g.lines.map((l) => `<p>${il(l)}</p>`).join('')}</div>` : ''; };
  const walk = () => data.guide.route;
  function walkCard() {
    const w = mem().walk;
    const r = walk();
    if (!w || w.stage == null || !r[w.stage]) return '';
    const st = r[w.stage];
    return `<div class="hresume"><span class="muted">Your place in Help</span><b>Stage ${w.stage + 1} of ${r.length}: ${esc(st.title)}</b><span class="muted">Make a concept sheet, start to finish</span>
      <div class="row"><button class="primary" data-route="task:${esc(st.id)}">Continue this stage</button><button data-route="walk">See all stages</button></div></div>`;
  }

  const PAGES = {
    home() {
      return { title: 'Help', html: `
        <p class="hlede">What would you like to do?</p>
        <div class="hintents">${Object.entries(INTENTS).map(([k, v]) => `<button class="hintent" data-route="${k}"><b>${esc(v.title)}</b><span>${esc(v.sub)}</span></button>`).join('')}</div>
        ${walkCard()}
        <h3>Other ways in</h3>
        <ul class="hlist hways">
          <li><a href="#" data-route="quick"><b>Quick help</b><span>One line per task: exactly what to tap.</span></a></li>
          <li><a href="#" data-route="walks"><b>Walkthroughs</b><span>Numbered steps for a whole task, with pictures.</span></a></li>
          <li><a href="#" data-route="refs"><b>Detailed reference</b><span>Every control, workflow and message, when you want the full detail.</span></a></li>
          <li><a href="#" data-route="downloads"><b>Downloads and offline</b><span>The illustrated guide and the one-page quick reference as PDFs.</span></a></li>
        </ul>
        ${edition()}` };
    },
    async continue() {
      const v = INTENTS.continue;
      let draft = '';
      if (state.project) draft = `<div class="hresume"><span class="muted">Your open sheet</span><b>${esc(document.getElementById('project-name')?.textContent || 'This sheet')}</b><span class="muted">${esc(state.saveState || '')}</span><div class="row"><button class="primary" data-act="back-to-sheet">Back to this sheet</button></div></div>`;
      else {
        const d = (await store.listDrafts().catch(() => [])).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))[0];
        draft = d ? `<div class="hresume"><span class="muted">Your last draft on this device</span><b>${esc(d.title)}</b><span class="muted">Saved ${esc(new Date(d.updatedAt).toLocaleString())}</span><div class="row"><button class="primary" data-act="open-draft" data-id="${esc(d.id)}">Open it</button></div></div>`
          : `<div class="hresume"><span class="muted">No draft on this device</span><b>Nothing to reopen here yet.</b><span class="muted">If you worked on another device or browser, bring it here with a backup. To find the next assignment, use Assets → Overview → Where to resume.</span><div class="row"><button data-route="task:save-your-work-and-switch-devices">Move work between devices</button><button data-go="choose-your-next-assignment">Open Assets</button></div></div>`;
      }
      return { title: v.title, html: `${draft}${walkCard()}<h3>The next step, in one line</h3>${quickGroup(v.quick)}<h3>Step-by-step</h3>${taskList([data.task.get('resume-when-you-lose-your-place'), ...tasksFor(v.kickers).filter((t) => t.id !== 'resume-when-you-lose-your-place')])}` };
    },
    new() {
      const v = INTENTS.new;
      const w = mem().walk;
      return { title: v.title, html: `
        <div class="hresume"><span class="muted">Guided</span><b>Make a concept sheet, start to finish</b><span class="muted">${walk().length} stages, from choosing the assignment to backing up the finished sheet. Stop after any stage; Help remembers where.</span>
          <div class="row"><button class="primary" data-route="walk">${w?.stage != null ? `Continue at stage ${w.stage + 1}` : 'Start the walkthrough'}</button></div></div>
        <h3>Just one task</h3>${taskList(tasksFor(v.kickers))}
        <h3>In one line</h3>${quickGroup(v.quick)}` };
    },
    stuck() {
      const qf = data.task.get('quick-fixes');
      return { title: INTENTS.stuck.title, html: `
        <p>Find what you can see on screen. Each answer is the next thing to tap.</p>
        <div class="hfixes">${qf.steps.map((s) => `<details class="hfix"><summary>${esc(s.lead)}</summary><p>${il(s.text)}</p></details>`).join('')}</div>
        <p class="muted">${il(plain(qf.keep.map((b) => b.text ?? '').join(' ')))}</p>
        <h3>Search for the words on your screen</h3><p class="muted">Type a message or a button name in the search box above, for example “locked”, “Waits for” or “backup”.</p>
        <h3>What does this mean?</h3>
        <div class="hfixes">${Object.values(data.context).map((c) => `<details class="hfix"><summary>${esc(c.title)}</summary><p>${il(c.means)}</p><p><b>Next:</b> ${il(c.next)}</p>${c.topic ? `<p><a href="#" data-route="task:${esc(c.topic)}">The full steps</a></p>` : ''}</details>`).join('')}</div>
        <h3>Still stuck</h3>
        <ul class="hlist"><li><a href="#" data-route="ref:troubleshooting"><b>Troubleshooting and recovery</b><span>Every message, by where it appears.</span></a></li></ul>
        <p class="muted">${il(qf.done ?? '')}</p>` };
    },
    quick() {
      return { title: 'Quick help', html: `<p class="muted">One line per task. Follow each line from left to right; the words are the button names.</p>
        ${data.quick.groups.map((g) => `<h3>${esc(g.title)}</h3><div class="hquick">${g.lines.map((l) => `<p>${il(l)}</p>`).join('')}</div>`).join('')}` };
    },
    walks() {
      const groups = [];
      for (const t of data.guide.tasks) { if (!t.steps.length || t.id === 'quick-fixes') continue; const g = groups.find((x) => x.k === t.kicker); g ? g.ts.push(t) : groups.push({ k: t.kicker, ts: [t] }); }
      return { title: 'Walkthroughs', html: `<div class="hresume"><b>Make a concept sheet, start to finish</b><span class="muted">The whole path, one stage at a time.</span><div class="row"><button class="primary" data-route="walk">Open the guided path</button></div></div>
        ${groups.map((g) => `<h3>${esc(g.k ?? '')}</h3>${taskList(g.ts)}`).join('')}` };
    },
    walk() {
      const w = mem().walk ?? {};
      const cur = w.stage ?? 0;
      const t = data.task.get('make-a-concept-sheet-start-to-finish');
      return { title: t.title, html: `${md(t.intro)}
        <ol class="hstages">${walk().map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"><span class="dot" aria-hidden="true">${i < cur ? '✓' : i + 1}</span><div><a href="#" data-route="task:${esc(s.id)}" data-stage="${i}"><b>${esc(s.title)}</b></a><span class="muted">${esc(s.note)}</span>${i === cur ? `<div class="row"><button class="primary" data-route="task:${esc(s.id)}" data-stage="${i}">Open this stage</button></div>` : ''}</div></li>`).join('')}</ol>
        <div class="hkeep">${md(t.keep)}</div>
        <p class="hdone"><b>Done when:</b> ${il(t.done)}</p>
        <div class="row">${w.stage != null ? '<button data-act="walk-reset">Start over</button>' : ''}</div>` };
    },
    task(id) {
      const t = data.task.get(id);
      if (!t) return PAGES.home();
      const w = mem().walk;
      const stage = walk().findIndex((s) => s.id === id);
      const inWalk = stage >= 0 && w?.stage === stage;
      const ticks = new Set(mem().ticks?.[id] ?? []);
      const go = GO[id];
      return { title: t.title, html: `
        ${inWalk ? `<p class="hbanner">Stage ${stage + 1} of ${walk().length} · <a href="#" data-route="walk">Make a concept sheet, start to finish</a></p>` : ''}
        ${t.kicker ? `<p class="hkicker">${esc(t.kicker)}</p>` : ''}
        ${md(t.intro)}
        ${go ? `<div class="row"><button class="hgo" data-go="${esc(id)}">Go there: ${esc(go.label)}</button></div>` : ''}
        ${t.steps.length ? `<ol class="hsteps">${t.steps.map((s, i) => `<li class="${ticks.has(i) ? 'ticked' : ''}"><label class="htick"><input type="checkbox" data-tick="${esc(id)}" data-i="${i}" ${ticks.has(i) ? 'checked' : ''}><span class="sr">Done</span></label><div>${s.lead ? `<b class="lead">${il(s.lead)}.</b> ` : ''}${il(s.text)}${md(s.children)}</div></li>`).join('')}</ol>` : ''}
        ${t.keep.length ? `<div class="hkeep"><b>Keep in mind</b>${md(t.keep)}</div>` : ''}
        ${t.done ? `<p class="hdone"><b>Done when:</b> ${il(t.done)}</p>` : ''}
        ${inWalk ? `<div class="row"><button class="primary" data-act="stage-done" data-stage="${stage}">${stage + 1 < walk().length ? `Finished. Next: ${esc(walk()[stage + 1].title)}` : 'Finished the whole sheet'}</button></div>` : ''}
        ${t.extra.filter((x) => x.title).map((x) => `<details class="hmore"><summary>${esc(x.title)}</summary>${md(x.blocks)}</details>`).join('')}
        ${t.shots.length ? `<details class="hmore hshots"><summary>See it in the Studio <span class="muted">${t.shots.length} picture${t.shots.length === 1 ? '' : 's'}</span></summary>${t.shots.map(shotPair).join('')}</details>` : ''}
        ${ticks.size ? `<p><button class="ghost" data-act="clear-ticks" data-id="${esc(id)}">Clear my ticks</button></p>` : ''}` };
    },
    refs() {
      return { title: 'Detailed reference', html: `<p class="muted">The full detail behind the walkthroughs. Open one section at a time.</p>
        <ul class="hlist">${Object.entries(REFS).map(([k, r]) => `<li><a href="#" data-route="ref:${k}"><b>${esc(r.title)}</b><span>${esc(r.blurb)}</span></a></li>`).join('')}</ul>` };
    },
    ref(arg) {
      const [k, anchor] = arg.split('#');
      const doc = data.refs[k];
      if (!doc) return PAGES.refs();
      return { title: REFS[k].title, anchor, html: `${md(doc.lead)}${doc.sections.map((s) => `<details class="hsec" id="hs-${esc(s.id)}" ${anchor === s.id ? 'open' : ''}><summary>${il(s.title)}</summary>${md(s.blocks)}</details>`).join('')}` };
    },
    tip(id) {
      const c = data.context[id];
      if (!c) return PAGES.stuck();
      return { title: c.title, html: `<p>${il(c.means)}</p><p><b>What to do next.</b> ${il(c.next)}</p>${c.topic ? `<div class="row"><button class="primary" data-route="task:${esc(c.topic)}">Show me the steps</button></div>` : ''}` };
    },
    async downloads() {
      const e = data.edition;
      const pdfs = e?.pdfs ?? [];
      return { title: 'Downloads and offline', html: `
        <p>Both PDFs come from the same words as this Help. Open one, then use the share button to save it in Files.</p>
        <ul class="hlist">${pdfs.map((p) => `<li><a href="${esc(url(p.path))}" target="_blank" rel="noopener" data-pdf><b>${esc(p.title)}</b><span>${esc(p.description)} · PDF, ${p.pages} page${p.pages === 1 ? '' : 's'}, ${(p.bytes / 1e6).toFixed(1)} MB</span></a></li>`).join('') || '<li class="muted">The PDFs are not in this build.</li>'}</ul>
        <h3>Using Help offline</h3>
        <p>Help’s words are saved with the Studio, so they open without a connection once the Studio has loaded online. Pictures and PDFs are saved when you open them, or all at once here.</p>
        <p id="help-offline-state" class="muted" aria-live="polite">Checking what is saved on this device…</p>
        <div class="row"><button id="help-offline" class="primary">Keep Help available offline</button></div>
        ${edition(true)}` , after: offlineState };
    },
    shot(file) {
      const m = shotMeta(file);
      const other = /^ipad/.test(file) ? file.replace(/^ipad-/, 'iphone-') : file.replace(/^iphone-/, 'ipad-');
      return { title: m?.title ?? 'Screenshot', wide: true, html: `${figure(file, m?.alt ?? '')}${m?.alt ? `<p class="muted">${esc(m.alt)}</p>` : ''}
        <div class="row">${shotMeta(other) ? `<button data-route="shot:${esc(other)}">See the ${/^ipad/.test(file) ? 'iPhone' : 'iPad'} version</button>` : ''}<a class="filebtn" href="${esc(url('screenshots/' + file))}" target="_blank" rel="noopener">Open full size</a></div>` };
    },
    search(q) {
      const res = search(q);
      return { title: 'Search', html: res.length ? `<p class="muted">${res.length === 14 ? 'Best' : res.length} match${res.length === 1 ? '' : 'es'} for “${esc(q)}”.</p><ul class="hlist hresults">${res.map((r) => `<li><a href="#" data-route="${esc(r.route)}"><span class="kind">${esc(r.kind)}</span><b>${esc(r.title)}</b><span>${r.snippet}</span></a></li>`).join('')}</ul>`
        : `<p>Nothing matched “${esc(q)}”. Try a single word from the screen, such as a button name, or <a href="#" data-route="stuck">see the quick fixes</a>.</p>` };
    },
  };

  function edition(full = false) {
    const e = data.edition;
    if (!e) return '';
    const build = data.build?.commit ? data.build.commit.slice(0, 8) : null;
    return `<p class="hed muted">Founder’s Guide, ${esc(e.edition)}. Written for Studio revision ${esc((e.studioRevision ?? '').slice(0, 8) || 'recorded in guide/edition.json')}${build ? `; this Studio build is ${esc(build)}` : ''}.${full ? ` Last updated ${esc(e.updated)}.` : ''}</p>`;
  }

  async function offlineState() {
    const el = $('help-offline-state');
    if (!el) return;
    const urls = offlineUrls();
    if (!('caches' in window)) { el.textContent = 'This browser cannot keep files offline.'; return; }
    let n = 0;
    for (const u of urls) if (await caches.match(u, { ignoreSearch: true })) n++;
    const text = await caches.match(url('founders-guide.md'), { ignoreSearch: true });
    const btn = $('help-offline');
    if (!el.isConnected || !btn) return; // the reader moved on while the check ran
    el.textContent = `${text ? 'Help’s words are saved on this device.' : 'Help’s words are not saved yet: open the Studio online once.'} Pictures and PDFs saved: ${n} of ${urls.length}.${navigator.serviceWorker?.controller ? '' : ' Offline saving starts after the Studio is reloaded once online.'}`;
    btn.disabled = !navigator.onLine || n === urls.length;
    if (n === urls.length) btn.textContent = 'Everything is saved for offline';
  }
  function offlineUrls() {
    const files = new Set();
    for (const t of data.guide.tasks) for (const s of t.shots) { files.add(s.ipad); files.add(s.iphone); }
    return [...[...files].map((f) => url(f)), ...(data.edition?.pdfs ?? []).map((p) => url(p.path))];
  }
  async function saveOffline(btn) {
    if (!navigator.serviceWorker?.controller) { toast('Reload the Studio once online, then try again.'); return; }
    btn.disabled = true;
    const urls = offlineUrls();
    let done = 0, failed = 0;
    for (const u of urls) {
      try { const r = await fetch(u); if (!r.ok) failed++; await r.arrayBuffer(); } catch { failed++; }
      btn.textContent = `Saving ${++done} of ${urls.length}…`;
    }
    await new Promise((r) => setTimeout(r, 400));
    btn.textContent = 'Keep Help available offline';
    if (failed) toast(`${failed} file${failed === 1 ? '' : 's'} could not be saved. Try again online.`);
    offlineState();
  }

  // ---------- frame ----------
  function frame() {
    if ($('help')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="help" hidden>
        <div class="help-scrim" data-act="close"></div>
        <section class="help-card" role="dialog" aria-modal="true" aria-labelledby="help-title">
          <header class="help-head">
            <button class="ghost help-back" data-act="back" aria-label="Back">‹ Back</button>
            <h2 id="help-title" tabindex="-1">Help</h2>
            <button class="ghost help-close" data-act="close">Close</button>
          </header>
          <form class="help-search" role="search" data-act="search"><input type="search" id="help-q" placeholder="Search Help" aria-label="Search Help" enterkeyhint="search"><button type="submit">Search</button></form>
          <div class="help-body" id="help-body" tabindex="-1"></div>
        </section>
      </div>
      <div id="help-tip" hidden role="dialog" aria-labelledby="help-tip-title"></div>`);
    const root = $('help');
    root.addEventListener('click', onClick);
    root.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.tick) {
        const ticks = mem().ticks ?? {};
        const set = new Set(ticks[t.dataset.tick] ?? []);
        t.checked ? set.add(Number(t.dataset.i)) : set.delete(Number(t.dataset.i));
        remember({ ticks: { ...ticks, [t.dataset.tick]: [...set] } });
        t.closest('li').classList.toggle('ticked', t.checked);
      }
    });
    root.querySelector('.help-search').addEventListener('submit', (e) => { e.preventDefault(); const q = $('help-q').value.trim(); if (q) go(`search:${q}`); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') { // keep focus inside Help while it is open
        const f = [...root.querySelectorAll('.help-card button:not([disabled]), .help-card a[href], .help-card input, .help-card summary')].filter((x) => x.getClientRects().length);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    $('help-tip').addEventListener('click', onClick);
  }

  async function onClick(e) {
    const a = e.target.closest('[data-route],[data-act],[data-go],#help-offline');
    if (!a) return;
    if (a.matches('a[target=_blank]:not([data-route])')) return;
    if (a.id === 'help-offline') { saveOffline(a); return; }
    if (a.tagName === 'A' || a.tagName === 'BUTTON' || a.dataset.act === 'close') e.preventDefault();
    if (a.dataset.stage != null && a.dataset.route) remember({ walk: { stage: Number(a.dataset.stage), updatedAt: new Date().toISOString() } });
    if (a.dataset.route) { hideTip(); if (!isOpen()) open(a.dataset.route); else go(a.dataset.route); return; }
    if (a.dataset.go) { goThere(a.dataset.go); return; }
    const act = a.dataset.act;
    if (act === 'close') { if (a.closest('#help-tip')) hideTip(); else close(); }
    if (act === 'back') back();
    if (act === 'back-to-sheet') { close(); showView('sheet'); }
    if (act === 'open-draft') { close(); await openDraft(a.dataset.id); }
    if (act === 'walk-reset') { remember({ walk: null }); go('walk', { replace: true }); }
    if (act === 'clear-ticks') { const t = mem().ticks ?? {}; delete t[a.dataset.id]; remember({ ticks: t }); go(stack.at(-1), { replace: true }); }
    if (act === 'stage-done') {
      const i = Number(a.dataset.stage);
      const next = walk()[i + 1];
      remember({ walk: { stage: next ? i + 1 : walk().length, updatedAt: new Date().toISOString() } });
      if (next) go(`task:${next.id}`, { replace: true }); else { go('walk', { replace: true }); toast('The whole sheet is done. Start over when you begin the next one.'); }
    }
  }

  // Close Help, open where a task happens and outline the control there, so the next tap is obvious.
  function goThere(id) {
    const g = GO[id];
    if (!g) return;
    if (g.tool && !state.project) {
      $('help-body').insertAdjacentHTML('afterbegin', `<div class="hnotice" role="status"><b>${esc(g.label)} is inside a sheet.</b> Open a sheet first: Projects → Continue, or New sheet for this plan in Plans. <div class="row"><button class="primary" data-go="resume-when-you-lose-your-place">Open Projects</button></div></div>`);
      $('help-body').scrollTop = 0;
      return;
    }
    close();
    let target;
    if (g.tool) { showView('sheet'); showTool(g.tool); target = g.tool === 'export' ? '#export-open' : `#tools [data-tool="${g.tool}"]`; }
    else { showView(g.view); target = g.target ?? `#tabs [data-view="${g.view}"]`; }
    setTimeout(() => flash(target), 120);
  }
  function flash(sel) {
    const el = document.querySelector(sel);
    if (!el) return;
    el.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    el.classList.remove('help-flash'); void el.offsetWidth; el.classList.add('help-flash');
    setTimeout(() => el.classList.remove('help-flash'), 2600);
  }

  async function show(route, { replace = false } = {}) {
    const body = $('help-body');
    body.innerHTML = '<p class="muted">Opening Help…</p>';
    try { await load(); } catch (e) {
      body.innerHTML = `<div class="hnotice"><b>Help could not load.</b> ${esc(e.message)}. Help’s words are saved with the Studio after it has opened online once; reconnect and try again. The printed guide works too.</div>`;
      return;
    }
    const [name, ...rest] = route.split(':');
    const arg = rest.join(':');
    if (name === 'anchor') { route = data.task.has(arg) ? `task:${arg}` : 'home'; return show(route, { replace }); }
    const page = await (PAGES[name] ?? PAGES.home)(arg);
    if (replace) stack[stack.length - 1] = route; else if (stack.at(-1) !== route) stack.push(route);
    $('help-title').textContent = page.title;
    $('help').classList.toggle('wide', !!page.wide);
    body.innerHTML = page.html;
    body.scrollTop = 0;
    if (page.anchor) { const s = document.getElementById('hs-' + page.anchor); if (s) { s.open = true; s.scrollIntoView({ block: 'start' }); } }
    $('help').querySelector('.help-back').hidden = stack.length < 2;
    if (name === 'search') $('help-q').value = arg; else if (name === 'home') $('help-q').value = '';
    if (name !== 'shot' && name !== 'search') remember({ last: route });
    page.after?.();
    $('help-title').focus({ preventScroll: true });
  }
  const go = (route, opts) => show(route, opts);
  function back() { if (stack.length > 1) { stack.pop(); const r = stack.pop(); show(r); } }
  const isOpen = () => !!$('help') && !$('help').hidden;

  function open(route = 'home') {
    frame();
    hideTip();
    if (!isOpen()) { opener = document.activeElement; stack = []; }
    $('help').hidden = false;
    document.documentElement.classList.add('help-open');
    $('help-open')?.setAttribute('aria-expanded', 'true');
    return show(route);
  }
  function close() {
    if (!isOpen()) return;
    $('help').hidden = true;
    document.documentElement.classList.remove('help-open');
    $('help-open')?.setAttribute('aria-expanded', 'false');
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  // ---------- contextual notes ----------
  async function tip(id, anchor, why = null) {
    frame();
    const box = $('help-tip');
    let c;
    if (id) { try { await load(); } catch { return; } c = data.context[id]; }
    const title = c?.title ?? 'Why is this faded?';
    box.innerHTML = `<div class="tip-card"><b id="help-tip-title">${esc(title)}</b>
      ${c ? `<p>${il(c.means)}</p><p><b>Next:</b> ${il(c.next)}</p>` : `<p>${esc(why)}</p>`}
      <div class="row">${c?.topic ? `<button class="primary" data-route="task:${esc(c.topic)}">Show me the steps</button>` : '<button data-route="stuck">Open Help</button>'}<button class="ghost" data-act="close">Got it</button></div></div>`;
    box.hidden = false;
    place(box, anchor);
    tip.anchor = anchor;
    box.querySelector('.tip-card').focus?.();
    setTimeout(() => box.querySelector('button')?.focus({ preventScroll: true }), 0);
  }
  function place(box, anchor) {
    if (matchMedia('(max-width: 900px)').matches || !anchor) { box.className = 'sheet'; box.style.cssText = ''; return; }
    box.className = 'pop';
    const r = anchor.getBoundingClientRect();
    const w = Math.min(360, innerWidth - 24);
    const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    box.style.cssText = `width:${w}px;left:${left}px;top:0px`;
    const h = box.offsetHeight;
    const below = r.bottom + 8;
    box.style.top = `${below + h < innerHeight - 8 ? below : Math.max(8, r.top - h - 8)}px`;
  }
  function hideTip() { const b = $('help-tip'); if (b && !b.hidden) { b.hidden = true; if (tip.anchor && document.contains(tip.anchor)) tip.anchor.focus?.({ preventScroll: true }); tip.anchor = null; } }

  // One listener for every "?" note and every faded control that says why it is faded.
  function bind() {
    document.addEventListener('click', (e) => {
      const q = e.target.closest('[data-help-tip]');
      if (q) { e.preventDefault(); e.stopPropagation(); const box = $('help-tip'); if (box && !box.hidden && tip.anchor === q) hideTip(); else tip(q.dataset.helpTip, q); return; }
      if ($('help-tip') && !$('help-tip').hidden && !e.target.closest('#help-tip')) hideTip();
      // A faded button takes no taps itself (see help.css), so the tap lands behind it: find it by position.
      if (e.target.closest('button:not(:disabled), a, input, select, textarea, label, summary, #help, #help-tip')) return;
      const faded = [...document.querySelectorAll('button:disabled[data-why]')].find((b) => { const r = b.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      if (faded) { e.preventDefault(); const w = faded.dataset.why; w.startsWith('#') ? tip(w.slice(1), faded) : tip(null, faded, w); }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('help-tip') && !$('help-tip').hidden) { hideTip(); return; }
      if (e.key === '?' && !isOpen() && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) { e.preventDefault(); open(); }
    });
    $('help-open')?.addEventListener('click', () => (isOpen() ? close() : open()));
    addEventListener('resize', () => { const b = $('help-tip'); if (b && !b.hidden) place(b, tip.anchor); });
  }
  bind();

  return { open, close, isOpen, tip, hideTip, search: async (q) => { await load(); return search(q); }, load, goThere, route: () => stack.at(-1) ?? null };
}

// The small "?" beside a control. Views call this while rendering.
export const helpTip = (id, label = 'What does this mean?') => `<button type="button" class="ctx-help" data-help-tip="${esc(id)}" aria-label="${esc(label)}">?</button>`;
