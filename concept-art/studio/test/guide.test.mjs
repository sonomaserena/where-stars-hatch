// G4: the Founder's Guide stays one consistent source. Help, the contextual notes, the screenshots and the PDFs
// must agree with the Markdown and with the Studio's controls; these checks fail the moment one drifts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { blocks, parseGuide, parseQuick, parseContext, shotMarks, shotLegend, INTENTS } from '../src/guide-parse.js';
import { GO } from '../src/help.js';

const at = (p) => new URL('../' + p, import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8');
const guide = parseGuide(read('guide/founders-guide.md'));
const notes = parseContext(read('guide/contextual-help.md'));
const annotations = JSON.parse(read('guide/screenshots/annotations.json'));
const edition = JSON.parse(read('guide/edition.json'));
const ids = new Set(guide.sections.map((s) => s.id));
const tasks = guide.tasks.filter((t) => t.steps.length);
const code = ['index.html', ...readdirSync(at('src')).filter((f) => f.endsWith('.js')).map((f) => 'src/' + f)].map(read).join('\n');

test('every task keeps the shape Help and the PDF depend on', () => {
  assert.ok(tasks.length >= 18, `${tasks.length} tasks`);
  for (const t of tasks) {
    assert.ok(t.kicker, `${t.id}: kicker line`);
    assert.ok(t.done, `${t.id}: Done when`);
    if (!/start-to-finish/.test(t.id)) for (const s of t.steps) assert.ok(s.lead, `${t.id}: every step starts with a bold lead`);
  }
  assert.ok(guide.route.length >= 8, 'the start-to-finish path lists its stages');
  for (const r of guide.route) assert.ok(ids.has(r.id), `route stage ${r.id}`);
  for (const k of Object.keys(INTENTS)) for (const kicker of INTENTS[k].kickers) assert.ok(tasks.some((t) => t.kicker === kicker), `${k}: some task has kicker ${kicker}`);
});

test('links inside the guide sources resolve', () => {
  for (const f of ['founders-guide.md', 'quick-reference.md', 'contextual-help.md', 'technical-reference.md', 'workflow-reference.md', 'troubleshooting-reference.md', 'screenshot-index.md', 'MAINTAINING.md']) {
    const md = read('guide/' + f);
    const own = new Set(blocks(md).filter((b) => b.t === 'h').map((b) => b.id));
    for (const [, href] of md.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:)/.test(href)) continue;
      const [path, hash] = href.split('#');
      if (!path) { assert.ok(own.has(hash), `${f}: #${hash}`); continue; }
      const target = new URL(path, at('guide/' + f));
      assert.ok(existsSync(target), `${f}: ${href}`);
      if (hash && path.endsWith('.md')) assert.ok(blocks(readFileSync(target, 'utf8')).some((b) => b.t === 'h' && b.id === hash), `${f}: ${href}`);
    }
  }
});

test('contextual notes: each is complete, points at a real section and is used by a control', () => {
  assert.ok(Object.keys(notes).length >= 12);
  for (const n of Object.values(notes)) {
    assert.ok(n.title && n.means && n.next, `${n.id}: title, What it means, What to do next`);
    assert.ok(ids.has(n.topic), `${n.id}: topic ${n.topic}`);
    assert.ok(code.includes(`'${n.id}'`) || code.includes(`"#${n.id}"`) || code.includes(`'#${n.id}'`) || code.includes(`data-help-tip="${n.id}"`), `${n.id} is used by a control`);
  }
  for (const [, id] of code.matchAll(/helpTip\('([\w-]+)'/g)) assert.ok(notes[id], `helpTip('${id}') has a note`);
  for (const [, id] of code.matchAll(/data-why="#([\w-]+)"/g)) assert.ok(notes[id], `data-why #${id} has a note`);
  for (const [, id] of code.matchAll(/data-help-tip="([\w-]+)"/g)) assert.ok(notes[id], `data-help-tip ${id} has a note`);
});

test('Go there buttons name real guide sections and real Studio controls', () => {
  const html = read('index.html');
  for (const [id, g] of Object.entries(GO)) {
    assert.ok(ids.has(id), `GO ${id} is a guide section`);
    if (g.view) assert.match(html, new RegExp(`data-view="${g.view}"`), `${id}: view ${g.view}`);
    if (g.tool && g.tool !== 'export') assert.match(html, new RegExp(`data-tool="${g.tool}"`), `${id}: tool ${g.tool}`);
    if (g.target) assert.ok(html.includes(`id="${g.target.slice(1)}"`), `${id}: ${g.target}`);
  }
});

test('every screenshot the guide shows exists, with its markers recorded', () => {
  const files = new Set();
  for (const t of guide.tasks) for (const s of t.shots) { files.add(s.ipad.replace('screenshots/', '')); files.add(s.iphone.replace('screenshots/', '')); }
  for (const [, f] of read('guide/screenshot-index.md').matchAll(/\(screenshots\/([\w.-]+\.png)\)/g)) files.add(f);
  assert.ok(files.size >= 60, `${files.size} screenshots`);
  for (const f of files) {
    assert.ok(existsSync(at('guide/screenshots/' + f)), `${f} exists`);
    const m = annotations.shots[f];
    assert.ok(m, `${f} has an annotations entry`);
    assert.ok(m.alt && m.width && m.height, `${f}: alt text and viewport`);
    for (const k of m.marks) assert.ok(k.label && k.x >= 0 && k.y >= 0 && k.x + k.w <= m.width + 1 && k.y + k.h <= m.height + 1, `${f}: marker ${k.n} inside the view`);
  }
  for (const f of Object.keys(annotations.shots)) assert.ok(files.has(f), `${f} is shown somewhere in the guide`);
  const m = Object.values(annotations.shots).find((s) => s.marks.length);
  assert.equal((shotMarks(m).match(/class="mk"/g) ?? []).length, m.marks.length);
  assert.equal((shotLegend(m).match(/<li /g) ?? []).length, m.marks.length);
  for (const f of files) if (/sunburst/.test(f)) assert.match(annotations.shots[f].simulated ?? '', /simulated/, `${f} is labelled simulated`);
});

test('the PDFs exist and were built from the current guide sources', () => {
  assert.equal(edition.format, 'wsh-founders-guide-edition');
  assert.equal(edition.pdfs.length, 2);
  for (const p of edition.pdfs) {
    const buf = readFileSync(at('guide/' + p.path));
    assert.equal(buf.length, p.bytes, `${p.path} size`);
    assert.equal(createHash('sha256').update(buf).digest('hex'), p.sha256, `${p.path} checksum`);
    assert.equal(buf.subarray(0, 5).toString(), '%PDF-');
  }
  assert.equal(edition.pdfs.find((p) => /quick/.test(p.path)).pages, 1, 'the Quick Reference is one page');
  for (const [f, h] of Object.entries(edition.pdfSources)) {
    assert.equal(createHash('sha256').update(readFileSync(at('guide/' + f))).digest('hex'), h, `${f} changed after the PDFs were built: run node guide/tools/build-pdfs.mjs`);
  }
});

test('Help is part of the offline shell and the hosted build', () => {
  const sw = read('sw.js');
  for (const f of ['src/help.js', 'src/help.css', 'src/guide-parse.js', 'guide/founders-guide.md', 'guide/quick-reference.md', 'guide/contextual-help.md', 'guide/edition.json', 'guide/screenshots/annotations.json']) {
    assert.ok(sw.includes(`'${f}'`), `sw.js caches ${f}`);
    assert.ok(existsSync(at(f)), `${f} exists`);
  }
  const build = read('tools/build-site.mjs');
  assert.match(build, /'guide'/);
  assert.equal(parseQuick(read('guide/quick-reference.md')).groups.length, 5);
});
