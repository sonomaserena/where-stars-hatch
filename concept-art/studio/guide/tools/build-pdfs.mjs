// Build the illustrated Founder's Guide PDF and the one-page Quick Reference PDF (G4).
// Usage, from concept-art/studio:  node guide/tools/build-pdfs.mjs
//
// Both PDFs come from the same Markdown that Help reads, through the same parser (src/guide-parse.js), and
// draw the same numbered screenshot markers (guide/screenshots/annotations.json). Chromium lays them out with
// guide/print/*.css and writes tagged PDFs with bookmarks; the contents page links to every chapter. A second
// pass fills in page numbers, found with pdftotext (poppler-utils); without it the links still work and the
// page numbers are left out. Writes guide/downloads/*.pdf and records them, with the hash of every source,
// in guide/edition.json, so a test can tell when the PDFs are older than the guide.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { startServer } from '../../serve.mjs';
import { blocks, render, inline, plain, sections, parseGuide, parseQuick, parseContext, esc, shotMarks, shotLegend, INTENTS } from '../../src/guide-parse.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '../..');
const GUIDE = join(STUDIO, 'guide');
const OUT = join(GUIDE, 'downloads');
const BLOB = 'https://github.com/sonomaserena/where-stars-hatch/blob/main';
const STUDIO_URL = 'https://where-stars-hatch-studio.neptune-archives.workers.dev/';
export const PDF_SOURCES = ['founders-guide.md', 'quick-reference.md', 'contextual-help.md', 'troubleshooting-reference.md',
  'screenshots/annotations.json', 'print/print.css', 'print/quick.css', 'tools/build-pdfs.mjs', '../src/guide-parse.js'];

const read = (f) => readFileSync(join(GUIDE, f), 'utf8');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const JPEG_QUALITY = 0.9;
const PDF_SCALE = 1.5; // output pixels per CSS pixel: about 260 per inch on the page, an iPad screen's own density
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const guide = parseGuide(read('founders-guide.md'));
const quick = parseQuick(read('quick-reference.md'));
const notes = parseContext(read('contextual-help.md'));
const trouble = sections(blocks(read('troubleshooting-reference.md')));
const shots = JSON.parse(read('screenshots/annotations.json')).shots;
const edition = JSON.parse(read('edition.json'));
const chapters = guide.tasks.filter((t) => t.steps.length);
chapters.forEach((c, i) => { c.n = i + 1; });
const byId = Object.fromEntries(chapters.map((c) => [c.id, c]));
const APPX = [
  { id: 'quick-reference', letter: 'A', title: 'Quick reference' },
  { id: 'notes-beside-the-controls', letter: 'B', title: 'Notes beside the controls' },
  { id: 'troubleshooting', letter: 'C', title: 'Troubleshooting' },
  { id: 'about-this-edition', letter: 'D', title: 'About this edition' },
];

// Figures: each screenshot pair once, numbered in reading order; later mentions link back to it.
const figures = [];
const figByFile = {};
for (const c of chapters) {
  c.figs = []; c.seeAlso = [];
  for (const s of c.shots) {
    const ipad = s.ipad.replace(/^screenshots\//, ''), iphone = s.iphone.replace(/^screenshots\//, '');
    if (figByFile[ipad]) { c.seeAlso.push(figByFile[ipad]); continue; }
    const f = { n: figures.length + 1, id: `figure-${figures.length + 1}`, label: s.label, ipad, iphone, chapter: c, title: shots[ipad]?.title ?? cap(s.label) };
    figures.push(f); figByFile[ipad] = f; figByFile[iphone] = f; c.figs.push(f);
  }
}

// Links: guide anchors stay inside the PDF; other repository files open on GitHub; web links pass through.
function link(href, text) {
  const a = (h, ext = false) => `<a href="${esc(h)}"${ext ? '' : ''}>${text}</a>`;
  if (/^(https?:|mailto:)/.test(href)) return a(href, true);
  const [path, hash] = href.split('#');
  if (!path || path === 'founders-guide.md') return a('#' + (hash || 'contents'));
  if (path === 'quick-reference.md') return a('#quick-reference');
  if (path === 'contextual-help.md') return a('#notes-beside-the-controls');
  if (path === 'troubleshooting-reference.md') return a('#' + (hash || 'troubleshooting'));
  const shot = /^screenshots\/(.+)$/.exec(path);
  if (shot && figByFile[shot[1]]) return a('#' + figByFile[shot[1]].id);
  return a(BLOB + new URL(href, 'https://x/concept-art/studio/guide/').pathname, true);
}
const L = { link };
const md = (s) => inline(s, L);
const mdBlocks = (bs) => render(bs, { ...L, img: () => '' });
const pg = (pages, id) => (pages?.[id] ? String(pages[id]) : '');

const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#4F202B"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#E9D7B2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function shotBox(file, cls) {
  const m = shots[file];
  const device = /^iphone/.test(file) ? 'iPhone' : 'iPad';
  return `<div class="shot ${cls}"><img data-scale="${m?.scale ?? 2}" src="../screenshots/${esc(file)}" alt="${esc(`Simulated ${device} view: ${m?.alt ?? file}`)}">${shotMarks(m)}</div>`;
}

function figureHtml(f) {
  const a = shots[f.ipad], b = shots[f.iphone];
  const simulated = a?.simulated || b?.simulated;
  return `<section class="figure" id="${f.id}">
    <div class="fig-head"><h2>Figure ${f.n} · ${esc(f.title)}</h2><span>Task ${f.chapter.n}</span></div>
    ${shotBox(f.ipad, 'fig-ipad')}
    <div class="fig-row">
      ${shotBox(f.iphone, 'fig-iphone')}
      <div class="fig-text">
        ${a?.alt ? `<p class="alt">${esc(a.alt)}</p>` : ''}
        ${a?.marks?.length ? `<h3>iPad, above</h3>${shotLegend(a)}` : ''}
        ${b?.marks?.length ? `<h3>iPhone, left</h3>${shotLegend(b)}` : ''}
        <p class="sim">Simulated iPad (${esc(a?.viewport ?? '1194 × 834')}) and iPhone (${esc(b?.viewport ?? '390 × 844')}) views, rendered in Chromium from the Studio source this edition describes. Not photographs of a device; Safari’s own bars, sign-in and the share sheet are not shown.${simulated ? ` <span class="simserver">Sunburst here answers from a ${esc(simulated)}.</span>` : ''}</p>
      </div>
    </div>
  </section>`;
}

function chapterHtml(c) {
  const steps = c.steps.map((s) => `<li>${s.lead ? `<b>${md(s.lead)}.</b> ` : ''}${md(s.text)}${mdBlocks(s.children ?? [])}</li>`).join('');
  const extra = c.extra.map((x) => `<div class="extra">${x.title ? `<h2 id="${esc(x.id)}">${md(x.title)}</h2>` : ''}${mdBlocks(x.blocks)}</div>`).join('');
  const refs = [...c.figs, ...c.seeAlso];
  return `<section class="chapter" id="${esc(c.id)}">
    <div class="chap-head"><div class="chap-num">${c.n}</div><div>${c.kicker ? `<p class="kicker">${esc(c.kicker)}</p>` : ''}<h1>${md(c.title)}</h1></div></div>
    ${mdBlocks(c.intro)}
    <ol class="steps">${steps}</ol>
    ${c.keep.length ? `<div class="keep"><h2>Keep in mind</h2>${mdBlocks(c.keep)}</div>` : ''}
    ${c.done ? `<div class="done">${CHECK}<div><h2>Done when</h2><p>${md(c.done)}</p></div></div>` : ''}
    ${extra}
    ${refs.length ? `<p class="seealso">Pictures: ${refs.map((f) => `<a href="#${f.id}">Figure ${f.n}, ${esc(f.title)}</a>`).join(' · ')}</p>` : ''}
  </section>
  ${c.figs.map(figureHtml).join('')}`;
}

function guideHtml(pages) {
  const leadText = guide.lead.filter((b) => !(b.t === 'p' && /^Where Stars Hatch ·/.test(b.text)) && !(b.t === 'p' && /^\[Open the private Studio\]/.test(b.text)));
  const editionLine = guide.lead.find((b) => b.t === 'p' && /^Where Stars Hatch ·/.test(b.text))?.text ?? '';
  const intentTasks = (k) => chapters.filter((c) => INTENTS[k].kickers.includes(c.kicker));
  const pageRef = (id) => pg(pages, id) ? ` <span class="k">p. ${pg(pages, id)}</span>` : '';
  const route = byId['make-a-concept-sheet-start-to-finish'];
  const intentCard = (k, extra) => `<div class="intent"><h2>${esc(INTENTS[k].title)}</h2><p>${esc(INTENTS[k].sub)}</p><ul>${extra}${intentTasks(k).map((c) => `<li><a href="#${c.id}">${esc(c.title)}</a>${pageRef(c.id)}</li>`).join('')}</ul></div>`;
  const toc = chapters.map((c) => `<li><a href="#${c.id}"><span class="n">${c.n}</span><span class="t">${esc(c.title)}</span>${c.kicker ? `<span class="k">${esc(c.kicker)}</span>` : ''}<span class="dots"></span><span class="p">${pg(pages, c.id)}</span></a></li>`).join('');
  const appx = APPX.map((x) => `<li><a href="#${x.id}"><span class="n">${x.letter}</span><span class="t">${esc(x.title)}</span><span class="dots"></span><span class="p">${pg(pages, x.id)}</span></a></li>`).join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The Founder’s Guide · Concept Art Studio</title>
  <link rel="stylesheet" href="print.css"></head><body>
  <section class="cover">
    <img class="mark" src="../../icons/icon.svg" alt="">
    <p class="series">Where Stars Hatch · Concept Art Studio</p>
    <h1>The Founder’s Guide</h1>
    <p class="sub">How to make, review and deliver a concept sheet on your iPad and iPhone, one task at a time.</p>
    <div class="rule"></div>
    <figure><img src="../screenshots/ipad-repository-pilot.png" alt="Simulated iPad view of the T01 Cloudblossom Tree pilot sheet in the Studio.">
      <figcaption>The T01 Cloudblossom Tree pilot in the Studio, simulated iPad view (Figure ${figByFile['ipad-repository-pilot.png']?.n ?? ''}).</figcaption></figure>
    <p class="edition">${esc(plain(editionLine))}</p>
  </section>

  <section class="opener" id="before-you-begin">
    <p class="kicker">Start here</p>
    <h1>Before you begin</h1>
    <div class="lede">${mdBlocks(leadText.slice(0, 2))}</div>
    <p>Choose the line that sounds like you today, then read only that task.</p>
    <div class="intents">
      ${intentCard('new', `<li><a href="#${route.id}"><b>${esc(route.title)}</b></a>, the guided path${pageRef(route.id)}</li>`)}
      ${intentCard('continue', '')}
      <div class="intent"><h2>${esc(INTENTS.stuck.title)}</h2><p>${esc(INTENTS.stuck.sub)}</p><ul>
        <li><a href="#quick-fixes">Quick fixes</a>${pageRef('quick-fixes')}</li>
        <li><a href="#notes-beside-the-controls">Notes beside the controls</a>, what a faded button or a gate means${pageRef('notes-beside-the-controls')}</li>
        <li><a href="#troubleshooting">Troubleshooting</a>, by the message you can see${pageRef('troubleshooting')}</li>
        <li>In the Studio, tap <b>Help</b> at the top of any screen, then <b>${esc(INTENTS.stuck.title)}</b>.</li></ul></div>
    </div>
    <div class="howto">
      <p><b>Each task starts on a new page</b> with its numbered steps. <b>Keep in mind</b> holds the one or two things that trip people up. <b>Done when</b> tells you when you can stop.</p>
      <p><b>Pictures follow each task</b> on their own pages: the iPad view across the top, the iPhone view beside it. Numbered markers point to the controls named in the legend, spelled exactly as on screen.</p>
      <p><b>Everything here is also in the Studio.</b> Help has the same tasks, a search box, and a small <b>?</b> beside the controls that most often raise a question.</p>
      <p><b>Links work.</b> Tap a task name to jump to it; use the PDF bookmarks to move between tasks and figures.</p>
    </div>
    <p class="note-sim">${mdBlocks(leadText.slice(2)).replace(/<\/?p>/g, ' ')}</p>
  </section>

  <section class="opener" id="contents">
    <h1>Contents</h1>
    <ol class="toc"><li class="grp">Tasks</li>${toc}<li class="grp">Appendices</li>${appx}</ol>
  </section>

  ${chapters.map(chapterHtml).join('')}

  <section class="appendix" id="quick-reference">
    <p class="kicker">Appendix A</p><h1>Quick reference</h1>
    <p>One line per task: exactly what to tap. The same page is available as its own one-page PDF.</p>
    <div class="quick-grid">${quick.groups.map((g) => `<section><h2>${md(g.title)}</h2>${g.lines.filter((l) => !/^\[Full Founder/.test(l)).map((l) => `<p>${md(l)}</p>`).join('')}</section>`).join('')}</div>
  </section>

  <section class="appendix" id="notes-beside-the-controls">
    <p class="kicker">Appendix B</p><h1>Notes beside the controls</h1>
    <p>These are the notes behind each small <b>?</b> in the Studio, and the reason a faded button gives when you tap it. Each says what you are seeing and the next thing you can legitimately do.</p>
    ${Object.values(notes).map((n) => `<div class="ctx" id="note-${esc(n.id)}"><h2>${md(n.title)}</h2><p><b>What it means.</b> ${md(n.means)}</p><p><b>What to do next.</b> ${md(n.next)}</p>${n.topic && byId[n.topic] ? `<p class="go">Steps: <a href="#${n.topic}">${esc(byId[n.topic].title)}</a>${pageRef(n.topic)}</p>` : ''}</div>`).join('')}
  </section>

  <section class="appendix" id="troubleshooting">
    <p class="kicker">Appendix C</p><h1>Troubleshooting</h1>
    ${mdBlocks(trouble.lead)}
    ${trouble.sections.map((s) => `<h2 id="${esc(s.id)}">${md(s.title)}</h2>${mdBlocks(s.blocks)}`).join('')}
  </section>

  <section class="appendix about" id="about-this-edition">
    <p class="kicker">Appendix D</p><h1>About this edition</h1>
    <dl>
      <dt>Edition</dt><dd>${esc(cap(edition.edition))}, ${esc(edition.updated)}</dd>
      <dt>Describes</dt><dd>The Concept Art Studio source released with this edition. The exact repository revision is recorded in <a href="${BLOB}/concept-art/studio/guide/edition.json">guide/edition.json</a>, and Help shows it beside the build you are using.</dd>
      <dt>Screenshots</dt><dd>${figures.length} figures, each an iPad and an iPhone view, captured in Chromium on ${esc((JSON.parse(read('screenshots/annotations.json')).capturedAt ?? '').slice(0, 10))} by the guide’s capture script. Simulated device viewports, not photographs.</dd>
      <dt>Private Studio</dt><dd><a href="${STUDIO_URL}">${STUDIO_URL.replace(/^https:\/\//, '').replace(/\/$/, '')}</a></dd>
    </dl>
    ${mdBlocks(guide.sections.find((s) => s.id === 'source-and-maintenance')?.blocks ?? [])}
  </section>
  </body></html>`;
}

function quickHtml() {
  const ways = byId['find-your-way-around'];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Your Studio, at a glance · Quick Reference</title>
  <link rel="stylesheet" href="print.css"><link rel="stylesheet" href="quick.css"></head><body class="qr">
  <header><img src="../../icons/icon.svg" alt=""><div><p class="series">Where Stars Hatch · Concept Art Studio · Quick Reference</p><h1>Your Studio, at a glance</h1></div>
    <p class="open"><a href="${STUDIO_URL}">Open the Studio</a><br><span>Help is at the top of every screen</span></p></header>
  <ol class="ways">${ways.steps.map((s) => `<li><b>${esc(s.lead)}</b> ${md(s.text)}</li>`).join('')}</ol>
  <div class="groups">${quick.groups.map((g, i) => `<section class="g${i}"><h2>${md(g.title)}</h2>${g.lines.filter((l) => !/^\[Full Founder/.test(l)).map((l) => `<p${/^Remember/.test(l) ? ' class="remember"' : ''}>${md(l).replace(/ → /g, ' <i class="arr">→</i> ')}</p>`).join('')}</section>`).join('')}</div>
  <footer><span>${esc(cap(edition.edition))} · ${esc(edition.updated)}</span><span>Full steps, pictures and fixes: <a href="${STUDIO_URL}concept-art/studio/guide/downloads/founders-guide.pdf">The Founder’s Guide (PDF)</a> or Help in the Studio</span></footer>
  </body></html>`;
}

async function pdf(page, base, name, html) {
  await page.route(base + 'guide/print/' + name + '.html', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
  await page.goto(base + 'guide/print/' + name + '.html', { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })));
  });
  const bad = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (bad.length) throw new Error('Images failed to load: ' + bad.join(', '));
  // Screenshots go into the PDF as high-quality JPEG at full capture resolution: a PDF can carry JPEG as it
  // is, while a palette PNG would be expanded to full colour, roughly doubling the file.
  await page.evaluate(async ([q, scale]) => {
    for (const img of document.querySelectorAll('img[src*="screenshots/"]')) {
      const k = Math.min(1, scale / (Number(img.dataset.scale) || 2));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', q));
      img.src = URL.createObjectURL(blob);
      await img.decode();
    }
  }, [JPEG_QUALITY, PDF_SCALE]);
  const path = join(OUT, name + '.pdf');
  await page.pdf({ path, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await page.unroute(base + 'guide/print/' + name + '.html');
  return path;
}

function pageTexts(path) {
  try { return execFileSync('pdftotext', ['-enc', 'UTF-8', path, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\f'); } catch { return null; }
}
const norm = (s) => s.replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

// Where each chapter, figure and appendix starts: the first page, after the one before it, whose top carries its heading.
function findPages(texts) {
  const out = {};
  let from = texts.findIndex((t) => /^\s*Contents/.test(t)) + 1;
  const seek = (id, heading) => {
    for (let i = from; i < texts.length; i++) if (norm(texts[i]).slice(0, 220).includes(norm(heading))) { out[id] = i + 1; from = i; return; }
    console.warn('  page not found for', id);
  };
  for (const c of chapters) { seek(c.id, c.title); for (const f of c.figs) seek(f.id, `Figure ${f.n} ·`); }
  for (const x of APPX) seek(x.id, `Appendix ${x.letter} ${x.title}`);
  return out;
}

mkdirSync(OUT, { recursive: true });
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
const browser = await chromium.launch();
const results = [];
try {
  const page = await browser.newPage();
  // Pass one lays the guide out; pass two prints the page numbers it found. Repeat once if they moved.
  let path = await pdf(page, base, 'founders-guide', guideHtml(null));
  let texts = pageTexts(path), pages = texts ? findPages(texts) : null;
  for (let pass = 0; pages && pass < 2; pass++) {
    path = await pdf(page, base, 'founders-guide', guideHtml(pages));
    texts = pageTexts(path);
    const again = findPages(texts);
    if (JSON.stringify(again) === JSON.stringify(pages)) break;
    pages = again;
  }
  if (!texts) console.warn('pdftotext not found: the contents page has links but no page numbers.');
  results.push({ path: 'downloads/founders-guide.pdf', title: 'The Founder’s Guide', description: `Every task with numbered steps and ${figures.length} illustrated iPad and iPhone figures`, pages: texts ? texts.length - 1 : null, file: path });

  const qpath = await pdf(page, base, 'quick-reference', quickHtml());
  const qtexts = pageTexts(qpath);
  if (qtexts && qtexts.length - 1 !== 1) throw new Error(`The Quick Reference must be one page; it is ${qtexts.length - 1}. Tighten guide/print/quick.css.`);
  results.push({ path: 'downloads/quick-reference.pdf', title: 'Quick Reference', description: 'One page: what to tap for each task', pages: qtexts ? 1 : null, file: qpath });
  edition.chromium = browser.version();
} finally { await browser.close(); server.close(); }

edition.pdfs = results.map(({ file, ...r }) => { const buf = readFileSync(file); return { ...r, bytes: buf.length, sha256: sha256(buf) }; });
edition.pdfSources = Object.fromEntries(PDF_SOURCES.map((f) => [f, sha256(readFileSync(join(GUIDE, f)))]));
edition.pdfBuiltAt = new Date().toISOString();
writeFileSync(join(GUIDE, 'edition.json'), JSON.stringify(edition, null, 1) + '\n');
for (const p of edition.pdfs) console.log(`${p.path}: ${p.pages} page${p.pages === 1 ? '' : 's'}, ${(p.bytes / 1e6).toFixed(1)} MB`);
