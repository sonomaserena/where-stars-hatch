// Re-capture every Founder's Guide screenshot from the Studio source in this checkout (G4).
// Usage, from concept-art/studio:  node guide/tools/capture-screenshots.mjs [--only name,name] [--scale 2] [--index-only]
//
// Each shot is a simulated device viewport in local Chromium: iPad Pro 11 landscape (1194 × 834), iPhone 13
// portrait (390 × 844) and one iPad portrait (834 × 1194), at 2 output pixels per CSS pixel for legibility.
// Fresh browser storage per device. The editing example is a disposable "Guide practice sheet" holding the
// repository's striped TEST FIXTURE; the pilot, plan and library shots show existing records read-only.
// Sunburst shots answer every api/ call locally (the same stand-in the M5 tests use): nothing reaches OpenAI.
//
// Besides the PNGs it writes screenshots/annotations.json: for each shot its viewport, alt text and numbered
// markers, each placed on the live control's own position and labelled with its exact on-screen name. Help and
// the PDF draw the markers from this file, so after a layout change one re-capture keeps both correct.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { startServer } from '../../serve.mjs';
import { INTENTS, parseGuide } from '../../src/guide-parse.js';
import { seedBot023 } from '../../test/fixtures/bot023-fixture.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(STUDIO, 'guide/screenshots');
const FIXTURE = join(STUDIO, 'test/fixtures/test-fixture-panel.png');
const args = process.argv.slice(2);
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const SCALE = args.includes('--scale') ? Number(args[args.indexOf('--scale') + 1]) : 2;
const SIMULATED = 'simulated Sunburst server: no request sent, nothing spent';

const DEVICES = {
  ipad: { viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: false, deviceScaleFactor: SCALE },
  iphone: { ...devices['iPhone 13'], deviceScaleFactor: SCALE },
  'ipad-portrait': { viewport: { width: 834, height: 1194 }, hasTouch: true, isMobile: false, deviceScaleFactor: SCALE },
};
const PRACTICE_FRONT = 'object.turnaround.front';
const PRACTICE_NEXT = 'object.turnaround.three-quarter';

// The stand-in for the hosted Sunburst routes: configured, turned on, nothing spent yet.
function mockSunburst(page) {
  return page.route('**/api/sunburst/**', (route) => {
    const path = new URL(route.request().url()).pathname.split('/api/sunburst/')[1];
    if (path === 'status') return route.fulfill({ json: { configured: true, model: 'gpt-image-2.6-sunburst', enabled: true, budgetUsd: 2, spentUsd: 0, reservedUsd: 0, inFlight: null, calibration: {}, entries: [] } });
    return route.fulfill({ status: 409, json: { error: 'capture', plain: 'Screenshots never send requests.' } });
  });
}

const annotations = (() => { try { return JSON.parse(readFileSync(join(OUT, 'annotations.json'), 'utf8')); } catch { return { shots: {} }; } })();
annotations.format = 'wsh-studio-screenshot-annotations';
annotations.note = 'Written by guide/tools/capture-screenshots.mjs. Marker boxes are CSS pixels in the viewport; images are captured at `scale` output pixels per CSS pixel.';
const shotsTaken = [];
let doneHere = new Set();
const ENOUGH = Symbol('every requested shot taken');

async function snap(page, device, name, { title, alt, marks = [], simulated = null, full = false, keepToast = false, noFrame = false } = {}) {
  const file = `${device === 'ipad-portrait' ? 'ipad' : device}-${name}.png`;
  if (only && !only.has(name)) return;
  await page.evaluate(async (keep) => {
    const t = document.getElementById('toast');
    if (t) t.style.visibility = keep ? '' : 'hidden';
    await document.fonts.ready;
    const pending = [...document.images].filter((i) => !i.complete && i.getClientRects().length && i.loading !== 'lazy');
    await Promise.race([Promise.all(pending.map((i) => new Promise((r) => { i.addEventListener('load', r); i.addEventListener('error', r); }))), new Promise((r) => setTimeout(r, 4000))]);
    document.activeElement?.blur?.();
  }, keepToast);
  if (!noFrame) await frame(page, marks.map((m) => m.sel));
  await page.waitForTimeout(250);
  const vp = page.viewportSize();
  const found = [];
  for (const m of marks) {
    const loc = page.locator(m.sel).first();
    if (!(await loc.count()) || !(await loc.isVisible())) { console.warn(`  ${file}: marker not visible: ${m.sel}`); continue; }
    const box = await loc.boundingBox();
    if (!box || box.y + box.height < 0 || box.y > vp.height || box.x > vp.width) { console.warn(`  ${file}: marker off screen: ${m.sel}`); continue; }
    // Only mark a control a person could actually see: nothing (a tool bar, a dialog) may cover its centre.
    const seen = await loc.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
      const hit = document.elementFromPoint(x, y);
      return !!hit && (el.contains(hit) || hit.contains(el) || el.closest('label')?.contains(hit));
    });
    if (!seen) { console.warn(`  ${file}: marker covered: ${m.sel}`); continue; }
    const label = m.label ?? (await loc.evaluate((el) => {
      if (el.tagName === 'SELECT') return el.getAttribute('aria-label') ?? document.querySelector(`label[for="${el.id}"]`)?.textContent ?? el.options[el.selectedIndex]?.text;
      if (el.tagName === 'INPUT' && el.type === 'search') return el.placeholder;
      const t = (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
      return t || el.getAttribute('aria-label') || el.title;
    }));
    const x = Math.max(0, box.x), y = Math.max(0, box.y);
    found.push({ n: found.length + 1, label: label.trim() === '?' ? '?' : label.replace(/\s*\?$/, '').trim(), note: m.note ?? null, x: Math.round(x), y: Math.round(y), w: Math.round(Math.min(box.width, vp.width - x)), h: Math.round(Math.min(box.height, vp.height - y)) });
  }
  await page.screenshot({ path: join(OUT, file), fullPage: full });
  annotations.shots[file] = { title, alt, viewport: `${vp.width} × ${vp.height}`, width: vp.width, height: vp.height, scale: SCALE, simulated, marks: found };
  shotsTaken.push(file);
  doneHere.add(name);
  console.log(`  ${file}${found.length ? ` · ${found.length} marker${found.length === 1 ? '' : 's'}` : ''}`);
  if (only && [...only].every((n) => doneHere.has(n) || n === 'portrait-inspector') && device !== 'ipad-portrait') throw ENOUGH;
}

// Scroll each panel so the controls a shot marks sit in the part of it a person can actually see: below a
// sticky header and above the phone's tool bar. Controls outside scrolling panels (the top bar) are left alone.
async function frame(page, sels) {
  const handles = [];
  for (const sel of sels) { const l = page.locator(sel).first(); if (await l.count()) handles.push(await l.elementHandle()); }
  if (!handles.length) return;
  await page.evaluate((els) => {
    const scroller = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 2) return p; } return null; };
    const groups = new Map();
    for (const el of els) { const sc = scroller(el); if (sc) groups.set(sc, [...(groups.get(sc) ?? []), el]); }
    for (const [sc, group] of groups) {
      const r = sc.getBoundingClientRect();
      const x = Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 60)));
      const inside = (y) => { const h = document.elementFromPoint(x, y); return h && sc.contains(h); };
      let top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom);
      while (top < bottom && !inside(top + 1)) top += 4;
      while (bottom > top && !inside(bottom - 1)) bottom -= 4;
      const rects = group.map((e) => e.getBoundingClientRect());
      const uTop = Math.min(...rects.map((q) => q.top)) - 10, uBottom = Math.max(...rects.map((q) => q.bottom)) + 10;
      const room = bottom - top, need = uBottom - uTop;
      sc.scrollTop += need <= room ? (uTop - top) - (room - need) / 2 : uTop - top;
    }
  }, handles);
  await page.waitForTimeout(150);
}

const api = (page, fn, arg) => page.evaluate(fn, arg);
const settle = (page, ms = 350) => page.waitForTimeout(ms);
const hideToast = (page) => page.evaluate(() => { const t = document.getElementById('toast'); t.style.visibility = 'hidden'; });
const scrollTo = (page, sel, block = 'start') => page.locator(sel).first().evaluate((el, b) => el.scrollIntoView({ block: b }), block);

async function runDevice(browser, base, device) {
  const context = await browser.newContext({ ...DEVICES[device], acceptDownloads: true });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await mockSunburst(page);
  const phone = device === 'iphone';
  console.log(device);

  await page.goto(base + '?nosw');
  await api(page, () => window.studio.ready);
  await settle(page, 600);
  await snap(page, device, 'projects', { title: 'Start a sheet', alt: 'Projects shows template shelves under Start a sheet, each with a New sheet button.',
    marks: [{ sel: '#tabs [data-view="projects"]' }, { sel: '#home-templates .tcard button' }, { sel: '#help-open' }] });

  // Help, opened over Projects.
  await page.click('#help-open');
  await page.waitForSelector('.hintent');
  await snap(page, device, 'help', { title: 'Help', alt: 'Help opens over the Studio with three choices: start something new, continue working, or stuck.',
    marks: [{ sel: '.hintent >> nth=0', label: INTENTS.new.title }, { sel: '.hintent >> nth=1', label: INTENTS.continue.title }, { sel: '.hintent >> nth=2', label: INTENTS.stuck.title }, { sel: '#help-q', label: 'Search Help' }, { sel: '.help-close', label: 'Close' }] });
  await page.click('.help-close');

  // Assets: where to resume, then a planning assignment.
  await api(page, () => window.studio.api.showView('assets'));
  await page.waitForSelector('.rcard button');
  await settle(page, 500);
  await snap(page, device, 'assignments', { title: 'Where to resume', alt: 'Assets Overview: Where to resume offers Most actionable now and Next new sheet to plan, each with Open.',
    marks: [{ sel: '.atabs [data-atab="overview"]' }, { sel: '.rcard >> nth=0 >> button' }, { sel: '.rcard >> nth=1 >> button' }] });
  await page.locator('.rcard').nth(1).locator('button').first().click();
  await page.waitForSelector('[data-plan-prompt]:visible');
  await settle(page);
  const asg = await page.locator('[data-plan-prompt]:visible').first().getAttribute('data-plan-prompt');
  await page.click(`[data-plan-prompt="${asg}"]`);
  await page.waitForSelector('.prompt pre');
  await scrollTo(page, `[data-plan-prompt="${asg}"]`, phone ? 'start' : 'center');
  await settle(page);
  await snap(page, device, 'planning-assignment', { title: 'Prepare the planning prompt', alt: `The ${asg} assignment after Start concept plan: the planning text with Copy and Save as Markdown.`,
    marks: [{ sel: `[data-plan-prompt="${asg}"]` }, { sel: `[data-plan-prompt="${asg}"] ~ .ctx-help`, label: '?', note: 'explains what this button does and does not do' }, { sel: '[data-copy-prompt]' }] });

  // Plans: the approved T01 plan, then its New sheet button.
  await api(page, () => window.studio.api.showView('plans'));
  await page.waitForSelector('#plan-list button');
  await page.click('#plan-list button:has-text("T01 r01")');
  await page.waitForSelector('#plan-brief');
  await settle(page);
  await snap(page, device, 'approved-plan', { title: 'Read an approved plan', alt: 'The T01 r01 plan: its approval status and date, the required panels and the generation brief.',
    marks: [{ sel: '#plan-detail .pill' }, { sel: '#plan-detail .ctx-help', label: '?', note: 'what plan approval does and does not allow' }] });
  await scrollTo(page, '#plan-detail [data-new-for-plan]', 'end');
  await settle(page);
  await snap(page, device, 'create-from-plan', { title: 'Create a sheet from the plan', alt: 'The bottom of the plan detail with New sheet for this plan.',
    marks: [{ sel: '#plan-detail [data-new-for-plan]' }] });

  // The disposable practice sheet.
  await api(page, () => window.studio.api.newSheet('object-turnaround@1'));
  await api(page, () => window.studio.api.showView('sheet'));
  await api(page, () => window.studio.api.showTool('sheet', { open: !matchMedia('(max-width: 900px)').matches }));
  await page.waitForSelector('#pj-title', { state: 'attached' });
  await page.evaluate(() => { const f = document.getElementById('pj-title'); f.value = 'Guide practice sheet'; f.dispatchEvent(new Event('change', { bubbles: true })); });
  await api(page, () => { window.studio.api.fitStage(); });
  if (phone) await api(page, () => window.studio.api.closeTool());
  await settle(page, 1200);
  await hideToast(page);
  await snap(page, device, 'sheet-canvas', { title: 'Orient yourself on the sheet', alt: 'A blank practice sheet with its canvas, page buttons, zoom controls and the seven editing tools.',
    marks: [{ sel: '#project-name', label: 'Sheet name', note: 'the draft you are editing' }, { sel: '#tools [data-tool="artwork"]' }, { sel: '#tools [data-tool="generate"]' }, { sel: '#zoom-fit' }, { sel: '#export-open', label: 'Export and save' }] });

  await api(page, (id) => window.studio.api.select(id), PRACTICE_FRONT);
  await api(page, () => window.studio.api.showTool('artwork'));
  await page.setInputFiles('#ed-import', FIXTURE);
  await page.waitForSelector('#ed-crop');
  await settle(page, 600);
  await hideToast(page);
  await snap(page, device, 'artwork-tools', { title: 'Import and position an image', alt: 'The selected front panel holds the striped TEST FIXTURE; Artwork offers Import image, Choose from library, Crop… and Scale.',
    marks: [{ sel: '.filebtn:has(#ed-import)', label: 'Import image' }, { sel: '#ed-library' }, { sel: '#ed-crop' }, { sel: '#editor .ctx-help', label: '?', note: 'what importing does to the original' }] });
  await page.click('#ed-crop');
  await page.waitForSelector('#crop-dialog:not([hidden])');
  await settle(page);
  await snap(page, device, 'crop', { title: 'Frame a crop', alt: 'The crop frame over the TEST FIXTURE, with corner handles, panel shape, Whole image, Cancel and Apply.',
    marks: [{ sel: '#crop-box i[data-h="se"]', label: 'Corner handle', note: 'drag to resize' }, { sel: '#crop-full' }, { sel: '#crop-apply' }] });
  await page.click('#crop-cancel');

  // Text, swatch, layers, layout.
  await api(page, () => window.studio.api.showTool('text'));
  await settle(page);
  await page.locator('#edit-picker [data-pick]').first().click();
  await page.waitForSelector('#ed-text');
  await settle(page);
  await snap(page, device, 'text', { title: 'Edit a label', alt: 'The Text editor with a selected text slot, its field and the wrapping rule.',
    marks: [{ sel: '#tools [data-tool="text"]' }, { sel: '#ed-text', label: 'Text field' }] });
  const swatchId = await api(page, () => window.studio.template.slots.find((s) => s.kind === 'swatch' && (!s.page || s.page === window.studio.page))?.id ?? null);
  if (swatchId) {
    await api(page, (id) => window.studio.api.select(id), swatchId);
    await settle(page);
    await snap(page, device, 'swatch', { title: 'Change a color', alt: 'A selected swatch with Name, Hex, the color picker and Value from.',
      marks: [{ sel: '#ed-hex', label: 'Hex' }, { sel: '#ed-color', label: 'Color picker' }] });
  } else console.warn('  no swatch slot found for swatch shot');
  await api(page, () => window.studio.api.showTool('layers'));
  await settle(page);
  await snap(page, device, 'layer-list', { title: 'Find a slot by name', alt: 'Layers with visibility checkboxes and the searchable list of slots on this page.',
    marks: [{ sel: '#tools [data-tool="layers"]' }, { sel: '#slot-filter' }] });
  await api(page, () => window.studio.api.showTool('layout'));
  await settle(page);
  await snap(page, device, 'layout', { title: 'Adjust the template', alt: 'The Layout tool with Show layout guides, optional sections, panel counts and row heights.',
    marks: [{ sel: '#tools [data-tool="layout"]' }, { sel: 'label:has(#guides)', label: 'Show layout guides' }] });

  // Review a panel, then group briefs and readiness.
  await api(page, (id) => window.studio.api.select(id), PRACTICE_FRONT);
  await api(page, () => window.studio.api.showTool('artwork'));
  await page.waitForSelector('#rv-status');
  await page.selectOption('#rv-status', 'draft');
  await page.fill('#rv-note', 'Practice note: compare with the plan');
  await page.click('#rv-save');
  await settle(page, 500);
  await hideToast(page);
  await scrollTo(page, '#editor h3.ph:has-text("Review")', 'start');
  await settle(page);
  await snap(page, device, 'panel-review', { title: 'Review one illustration', alt: 'The Review area for the practice panel: decision, note, Record review and Copy generation brief.',
    marks: [{ sel: '#rv-status', label: 'Review decision' }, { sel: '#editor button:has-text("Record review")' }, { sel: '#editor button:has-text("Copy generation brief")' }, { sel: '#editor h3.ph:has-text("Review") .ctx-help', label: '?', note: 'what a panel review records' }] });

  await api(page, () => window.studio.api.showTool('handoff'));
  await page.waitForSelector('#handoff .ready-card');
  await page.locator('#handoff .ready-card').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await settle(page, 500);
  await snap(page, device, 'readiness', { title: 'Resolve blockers', alt: 'Handoff opens on the readiness card: the practice sheet is Incomplete and names what is missing.',
    marks: [{ sel: '#tools [data-tool="handoff"]' }, { sel: '#handoff .ready-card b' }, { sel: '#handoff .ready-card .ctx-help', label: '?', note: 'what each readiness state means' }] });
  await page.locator('#handoff .ready-card .ctx-help').click();
  await page.waitForSelector('#help-tip:not([hidden]) .tip-card');
  await settle(page);
  await snap(page, device, 'help-tip', { title: 'A note beside a control', alt: 'Tapping the ? beside the readiness card opens a short note: what it means, what to do next, and Show me the steps.',
    marks: [{ sel: '#help-tip .tip-card > b' }, { sel: '#help-tip button:has-text("Show me the steps")' }, { sel: '#help-tip button:has-text("Got it")' }] });
  await page.click('#help-tip button:has-text("Got it")');
  const groups = page.locator('#handoff h3, #handoff h4, #handoff summary').filter({ hasText: 'Briefs for groups of panels' }).first();
  if (await groups.count()) { await groups.evaluate((el) => { el.closest('details') && (el.closest('details').open = true); el.scrollIntoView({ block: 'start' }); }); }
  await settle(page);
  await snap(page, device, 'group-briefs', { title: 'Copy coordinated briefs', alt: 'Handoff, Briefs for groups of panels: one button per section and Every panel still without art.',
    marks: [{ sel: '#handoff button:has-text("Every panel still without art")' }] });

  // Library: choose T01 for the next panel, split it, place the crops in order.
  await api(page, (id) => window.studio.api.select(id), PRACTICE_NEXT);
  await api(page, () => window.studio.api.showTool('artwork'));
  await page.click('#ed-library');
  await page.waitForSelector('#library-grid .card');
  await page.fill('#lib-search', 'T01');
  await settle(page, 500);
  await page.locator('#library-grid .card').first().click();
  await page.waitForSelector('[data-lib-use]');
  await settle(page, 500);
  await scrollTo(page, '#library-detail', 'start');
  await snap(page, device, 'artwork-library', { title: 'Inspect a registered image', alt: 'The T01 library detail with its original, recorded status and Use whole image in the chosen panel.',
    marks: [{ sel: '#lib-pick' , label: 'Choosing artwork for…' }, { sel: '[data-lib-use]' }] });
  await page.locator('#library-detail details.splitbox > summary').click();
  await page.fill('#sp-rows', '2'); await page.fill('#sp-cols', '3');
  await page.locator('#sp-cols').dispatchEvent('change');
  await settle(page, 500);
  await scrollTo(page, '#library-detail details.splitbox', phone ? 'start' : 'end');
  await settle(page);
  await snap(page, device, 'split-plate', { title: 'Divide a plate into panels', alt: 'Split into panels: rows, columns, edge trim and gutter define crops of the original, previewed before saving or placing.',
    marks: [{ sel: '#sp-rows', label: 'Rows' }, { sel: '#sp-cols', label: 'Columns' }, { sel: '#sp-place' }] });
  await page.click('#sp-place');
  await page.waitForSelector('#batch-dialog:not([hidden]) footer button:has-text("Close")', { timeout: 60000 });
  await settle(page, 600);
  await hideToast(page);
  await snap(page, device, 'batch-result', { title: 'Read the batch result', alt: 'The finished Place crops in order dialog: each placement, then the summary of filled, skipped and left-over panels.',
    marks: [{ sel: '#batch-dialog .bd-summary', label: 'Summary' }, { sel: '#batch-dialog footer button:has-text("Close")' }] });
  await page.click('#batch-dialog footer button:has-text("Close")');

  // Named revision, export panel, backup, resume.
  await api(page, () => window.studio.api.showView('sheet'));
  await api(page, () => window.studio.api.showTool('sheet'));
  await page.fill('#snapshot-label', 'Practice checkpoint');
  await page.click('#snapshot-save');
  await page.waitForSelector('#snapshots [data-restore]');
  await hideToast(page);
  await scrollTo(page, '#snapshot-label', 'start');
  await settle(page);
  await snap(page, device, 'named-revision', { title: 'Save a checkpoint', alt: 'Sheet shows the saved Practice checkpoint with Restore beside it.',
    marks: [{ sel: '#snapshot-label', label: 'Name this revision' }, { sel: '#snapshot-save' }, { sel: '#snapshots [data-restore]' }] });
  await page.click('#export-open');
  await settle(page);
  await snap(page, device, 'export', { title: 'Choose an output', alt: 'Export and save groups sheet formats, PDF page choices, production exports and the project file.',
    marks: [{ sel: '#export-open', label: 'Export and save' }, { sel: '#export-pdf-all' }, { sel: '#export-package' }, { sel: '#tool-panels h3.ph:has-text("Production") .ctx-help', label: '?', note: 'which file is for what' }] });

  await api(page, () => window.studio.api.showView('projects'));
  await page.waitForSelector('#home-drafts .draft');
  await scrollTo(page, '#backup-all', 'center');
  await settle(page, 500);
  await snap(page, device, 'backup', { title: 'Move work between devices', alt: 'Projects, Backup and recovery: Back up all drafts, Restore a backup and Open a project file.',
    marks: [{ sel: '#backup-all' }, { sel: '.filebtn:has(#restore-backup)', label: 'Restore a backup' }, { sel: '.filebtn:has(#open-project)', label: 'Open a project file' }, { sel: 'h2:has-text("Backup and recovery") .ctx-help', label: '?', note: 'what a backup holds' }] });
  await page.evaluate(() => document.querySelector('#view-projects .page').scrollTo(0, 0));
  await settle(page);
  await snap(page, device, 'resume', { title: 'Continue the last draft', alt: 'Continue where you left off shows the practice draft and its local save time.',
    marks: [{ sel: '#home-continue button' }] });

  // Help's guided path, at stage 5.
  await page.evaluate(() => localStorage.setItem('wsh-studio-help', JSON.stringify({ walk: { stage: 4 } })));
  await api(page, () => window.studio.api.help.open('walk'));
  await page.waitForSelector('.hstages');
  await settle(page);
  if (!phone) await page.locator('.hstages li.cur').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await snap(page, device, 'help-walk', { title: 'The guided path', alt: 'Help’s Make a concept sheet, start to finish: nine stages, the finished ones ticked and the current stage open.',
    marks: [{ sel: '.hstages li.done .dot' , label: 'Finished stage' }, { sel: '.hstages li.cur button' }] });
  await api(page, () => window.studio.api.help.close());
  await page.evaluate(() => localStorage.removeItem('wsh-studio-help'));

  // The T01 production pilot: a composed sheet, its package, and the Generate tool.
  await api(page, () => window.studio.api.openProject(null).catch(() => {}));
  const pilot = await page.evaluate(async () => (await fetch('projects/T01-production-pilot.json')).json());
  await page.evaluate((p) => window.studio.api.openProject(p), pilot);
  await api(page, () => window.studio.api.showView('sheet'));
  await api(page, () => window.studio.api.showTool('sheet'));
  if (phone) await api(page, () => window.studio.api.closeTool());
  await api(page, () => window.studio.api.fitStage());
  await settle(page, 2500);
  await hideToast(page);
  await snap(page, device, 'repository-pilot', { title: 'Inspect a composed sheet', alt: 'Page one of the T01 Cloudblossom pilot at Fit to screen: views, seasons, details and labels.',
    marks: [{ sel: '#pages button >> nth=0' }, { sel: '#zoom-fit' }] });

  await page.click('#export-open');
  await settle(page);
  await page.click('#export-package');
  await page.waitForFunction(() => !document.getElementById('export-package').disabled && document.getElementById('export-package').textContent.includes('Production'), null, { timeout: 120000 });
  await settle(page, 600);
  await scrollTo(page, '#export-package', 'center');
  await snap(page, device, 'production-package', { title: 'Save a production package', keepToast: true,
    alt: 'Export and save after Production package (ZIP): the notice says the package is ready, how many files it holds and that readiness is incomplete. On a real iPhone or iPad a Save or share row follows; this simulated view cannot show it.',
    marks: [{ sel: '#export-package' }, { sel: '#toast', label: 'Package ready', note: 'files, size and readiness' }] });

  await api(page, () => window.studio.api.showTool('generate'));
  await page.waitForSelector('#generate h3');
  await settle(page, 1200);
  await snap(page, device, 'generate-package', { title: 'Make a generation package', alt: 'Generate on the T01 pilot: New artwork for The whole sheet, the plan’s references in order, and what goes into the prompt.',
    marks: [{ sel: '#tools [data-tool="generate"]' }, { sel: '#gen-target', label: 'For' }, { sel: '.ref-list .ref >> nth=0', label: 'Image 1' }, { sel: '#gen-context > summary', label: 'What goes into the prompt' }] });
  await scrollTo(page, '#gen-package', 'center');
  await settle(page);
  await scrollTo(page, phone ? '#sb-generate' : '#generate h3.ph:has-text("Sunburst")', phone ? 'center' : 'start');
  await settle(page, 600);
  await snap(page, device, 'sunburst-estimate', { title: 'Sunburst settings and estimate', alt: 'The Sunburst section: Quality and Complexity on High, the size, the estimate and what is left of the $2.00 Studio budget.',
    simulated: SIMULATED, marks: [{ sel: '#sb-quality', label: 'Quality' }, { sel: '.sb-estimate b', label: 'Estimate' }, { sel: '#sb-generate' }, { sel: '#generate h3.ph:has-text("Sunburst") .ctx-help', label: '?', note: 'what Sunburst spends and when' }] });
  await page.click('#sb-generate');
  await page.waitForSelector('#sb-dialog:not([hidden]) #sb-go');
  await settle(page);
  await snap(page, device, 'sunburst-confirm', { title: 'Confirm a paid request', alt: 'The confirmation before any Sunburst request: the most it can cost, the budget left afterwards, Spend up to and Cancel.',
    simulated: SIMULATED, marks: [{ sel: '#sb-go' }, { sel: '#sb-cancel' }] });
  await page.click('#sb-cancel');
  await page.setInputFiles('#gen-import', FIXTURE);
  await page.waitForSelector('.gen-item');
  await settle(page, 600);
  await hideToast(page);
  await scrollTo(page, '#generate h3.ph:has-text("Generated and imported artwork")', 'start');
  await settle(page);
  await snap(page, device, 'generated-artwork', { title: 'Bring artwork back', alt: 'Generated and imported artwork: the imported TEST FIXTURE with Place in selected panel, Save, Record and Remove.',
    marks: [{ sel: '.gen-item [data-place]' }, { sel: '.gen-item [data-info]' }] });

  if (problems.length) console.warn(`  page errors on ${device}:`, problems);
  await context.close();
}

// G5: the reference selector, naming and plan links on a disposable BOT-023 sheet from the approved plan, filled
// with 28 synthetic illustrations (each says SYNTHETIC on it). Fresh storage; nothing here is real artwork.
const G5_SHOTS = ['reference-selector', 'artwork-import', 'artwork-collection', 'plan-link'];
async function runBot023(browser, base, device) {
  if (only && !G5_SHOTS.some((n) => only.has(n))) return;
  const context = await browser.newContext({ ...DEVICES[device], acceptDownloads: true });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await mockSunburst(page);
  console.log(`${device} (synthetic BOT-023)`);
  await page.goto(base + '?nosw&view=projects');
  await api(page, () => window.studio.ready);
  await page.evaluate(seedBot023, {});
  // Choose three, then move the third up: the order they are sent in.
  await api(page, async () => {
    const g = window.studio.api.generate;
    await g.render();
    const c = g.ui.candidates.filter((x) => x.generatedId);
    g.ui.order = [c[0].key, c[12].key, c[3].key]; g.ui.customized = true;
    return g.render();
  });
  await page.waitForFunction(() => !document.querySelector('#generate [data-thumb-pending]'), null, { timeout: 20000 });
  await hideToast(page);
  await settle(page, 600);
  const phone = device === 'iphone';
  // The phone's tool sheet is short: frame the numbered list with the search box at its foot.
  if (phone) await scrollTo(page, '#ref-search', 'end');
  await snap(page, device, 'reference-selector', { title: 'Choose references', alt: 'References on a synthetic BOT-023 sheet: the chosen pictures numbered in the order they are sent, search, This sheet, Page 1, Page 2, This asset and All, and cards with real previews, names, page, section and panel.',
    marks: [{ sel: '.ref-order .ref-row >> nth=0 >> .ref-num', label: 'Image order' }, { sel: '.ref-order .ref-row >> nth=0 >> [data-move="down"]', label: 'Move later' }, { sel: '#ref-search' },
      ...(phone ? [{ sel: '.ref-order .ref-row >> nth=0 >> .ref-thumb', label: 'Preview' }] : [{ sel: '.chip-row [data-scope="sheet"]' }, { sel: '#refg-sheet .ref-card >> nth=0 >> .ref-thumb', label: 'Preview' }])] });
  await api(page, () => { const st = window.studio; const s = st.template.slots.find((x) => x.kind === 'image' && !x.contentFrom && x.page === st.template.pages[0].id && !st.project.slots[x.id]?.source); st.api.select(s.id); });
  await settle(page, 400);
  await hideToast(page);
  await snap(page, device, 'artwork-import', { title: 'Import and name artwork', alt: 'Import artwork made elsewhere: Made with, For panel set to the selected panel, and the suggested name BOT-023 — panel.',
    marks: [{ sel: '#gen-import-panel' }, { sel: '#gen-import-name', label: 'Name' }, { sel: 'label.filebtn:has(#gen-import)', label: 'Import artwork' }] });
  await api(page, async () => { const g = window.studio.api.generate; g.ui.genScope = 'placed'; await g.render(); });
  const key = await page.locator('#generate .gen-item').first().getAttribute('data-card');
  await api(page, (k) => window.studio.api.generate.rename(k, 'BOT-023 — Recessed Gills'), key);
  await settle(page, 400);
  await hideToast(page);
  await scrollTo(page, '#gen-search', phone ? 'center' : 'start');
  await snap(page, device, 'artwork-collection', { title: 'Find, preview and rename artwork', alt: 'Generated and imported artwork filtered to Placed: each card leads with its name, then the tool, the panels it sits in, the date and size, with Rename beside Place, Save, Record and Remove.',
    marks: [...(phone ? [] : [{ sel: '#gen-search' }]), { sel: '.chip-row [data-genscope="placed"]' }, { sel: `.gen-item[data-card="${key}"] .gen-name`, label: 'Name' }, { sel: `.gen-item[data-card="${key}"] [data-rename]`, label: 'Rename' }] });
  await api(page, () => window.studio.api.showTool('handoff'));
  await page.waitForSelector('#ho-plan');
  await settle(page, 400);
  await hideToast(page);
  await snap(page, device, 'plan-link', { title: 'Link the sheet’s plan', alt: 'Handoff → Plan on the BOT-023 sheet: only BOT-023-species-study-r01 can be linked, with its revision, status and assignment shown.',
    marks: [{ sel: '#ho-plan' }, { sel: '#ho-link' }, { sel: 'label:has(#ho-all-plans)', label: 'Show other sheets’ plans too' }] });
  if (problems.length) console.warn(`  page errors on ${device}:`, problems);
  await context.close();
}

async function runPortrait(browser, base) {
  if (only && !only.has('portrait-inspector')) return;
  console.log('ipad portrait');
  const context = await browser.newContext(DEVICES['ipad-portrait']);
  const page = await context.newPage();
  await page.goto(base + '?nosw');
  await api(page, () => window.studio.ready);
  await api(page, () => window.studio.api.newSheet('object-turnaround@1'));
  await api(page, (id) => window.studio.api.select(id), PRACTICE_FRONT);
  await api(page, () => window.studio.api.showTool('artwork'));
  await page.setInputFiles('#ed-import', FIXTURE);
  await page.waitForSelector('#ed-crop');
  await settle(page, 900);
  await hideToast(page);
  await snap(page, 'ipad-portrait', 'portrait-inspector', { title: 'iPad in portrait', alt: 'In portrait the workspace tabs move to the bottom and the tool opens as a sheet over the canvas.',
    marks: [{ sel: '#tabs [data-view="sheet"]' }, { sel: '#panel-close' }, { sel: '#help-open' }] });
  await context.close();
}

if (args.includes('--index-only')) { writeIndex(); console.log('screenshot-index.md written.'); process.exit(0); }
mkdirSync(OUT, { recursive: true });
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
const browser = await chromium.launch();
try {
  for (const d of ['ipad', 'iphone']) {
    doneHere = new Set();
    try { await runDevice(browser, base, d); } catch (e) { if (e !== ENOUGH) throw e; }
    try { await runBot023(browser, base, d); } catch (e) { if (e !== ENOUGH) throw e; }
  }
  await runPortrait(browser, base);
} finally { await browser.close(); server.close(); }
// 256-colour PNGs, about a quarter of the size: Help keeps every screenshot for offline use on the phone.
const squeeze = spawnSync('python3', [join(STUDIO, 'guide/tools/compress-screenshots.py'), ...shotsTaken.map((f) => join(OUT, f))], { encoding: 'utf8' });
if (squeeze.status !== 0) console.warn('Screenshots left uncompressed (needs python3 with Pillow):', squeeze.stderr.trim());
else console.log(squeeze.stdout.trim());
for (const f of shotsTaken) annotations.shots[f].bytes = statSync(join(OUT, f)).size;
annotations.capturedAt = new Date().toISOString();
annotations.chromium = browser.version();
annotations.scale = SCALE;
annotations.shots = Object.fromEntries(Object.entries(annotations.shots).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(join(OUT, 'annotations.json'), JSON.stringify(annotations, null, 1) + '\n');
console.log(`${shotsTaken.length} screenshots, annotations written.`);

// The screenshot index, rewritten from the annotations in the order each picture first appears in the guide.
function writeIndex() {
  const guide = parseGuide(readFileSync(join(STUDIO, 'guide/founders-guide.md'), 'utf8'));
  const seen = new Set(), rows = [];
  for (const t of guide.tasks) for (const sh of t.shots) {
    const a = sh.ipad.replace('screenshots/', ''), b = sh.iphone.replace('screenshots/', '');
    if (seen.has(a)) continue;
    seen.add(a);
    const m = annotations.shots[a] ?? {};
    const names = (m.marks ?? []).map((k) => k.label).filter((l) => l !== '?');
    rows.push(`| ${m.title ?? sh.label} | [${a}](screenshots/${a}) | [${b}](screenshots/${b}) | ${(m.alt ?? '').replace(/\|/g, '/')}${names.length ? ` Marked: ${names.join(', ')}.` : ''}${m.simulated ? ' Simulated Sunburst server.' : ''} |`);
  }
  const pairs = rows.length, total = Object.keys(annotations.shots).length;
  const md = `# Screenshot index

All ${total} PNGs are screenshots of the Studio source this guide edition describes, captured by [capture-screenshots.mjs](tools/capture-screenshots.mjs) on ${annotations.capturedAt.slice(0, 10)} in Chromium ${annotations.chromium}. Do not edit them by hand: run the script again after an interface change.

Each of the ${pairs} pairs shows a simulated iPad landscape viewport (1194 × 834 CSS pixels) and a simulated iPhone 13 viewport (390 × 664 CSS pixels, the page area below Safari's bars). One extra image shows iPad portrait (834 × 1194). Images are captured at ${annotations.scale} output pixels per CSS pixel with touch enabled, then reduced to 256-colour PNGs. They are local renders without Safari chrome, sign-in screens, the Files picker or the iOS share sheet, and they are not photographs of a device.

Each run starts with fresh browser storage. The editing example is **Guide practice sheet**, a disposable object-turnaround draft. Its imported picture is the repository's striped [TEST FIXTURE](../test/fixtures/test-fixture-panel.png). Plan, library and pilot views show existing records read-only. Sunburst pictures come from a simulated server inside the script: no request reaches OpenAI and nothing is spent.

Numbered markers and their legends come from [annotations.json](screenshots/annotations.json). The script records each named control's position from the live layout and its exact on-screen name. It leaves out any control that is off screen or covered. Help and the PDF both draw markers from that file.

| Task | iPad screenshot | iPhone screenshot | What it shows |
| --- | --- | --- | --- |
${rows.join('\n')}

**iPad portrait.** The practice sheet with bottom workspace tabs and the tool sheet over the canvas. Use it to explain why rotating an iPad moves the controls. [ipad-portrait-inspector.png](screenshots/ipad-portrait-inspector.png)
`;
  writeFileSync(join(STUDIO, 'guide/screenshot-index.md'), md);
}
writeIndex();
console.log('screenshot-index.md written.');
