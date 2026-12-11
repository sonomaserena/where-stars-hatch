// The browser half: the Studio itself, opened in Chromium from this repository, does everything that depends on
// real fonts, real image decoding and real exports. Intake analysis decodes every supplied picture and finds where its
// subject sits; inspection opens the delivered project through Projects → Open a project file (the founder's path),
// measures every text box on every page, verifies every source checksum, and renders previews and exports with the
// Studio's own export code. Nothing here edits the project. Emulation only; not a physical-device test.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../../concept-art/studio/serve.mjs';

const require = createRequire(import.meta.url);
let pw = null;
export function playwright() {
  if (pw !== null) return pw || null;
  try { pw = require('playwright'); } catch { pw = false; }
  return pw || null;
}

// One Studio page in Chromium with a private route that serves files the agent hands it (never the network).
export async function withStudio(fn, { device = null, files = new Map() } = {}) {
  const lib = playwright();
  if (!lib) throw Error('Playwright is not available, so the browser checks cannot run; see studio-agent/README.md');
  const server = await startServer(0);
  const browser = await lib.chromium.launch();
  const errors = [];
  try {
    const context = await browser.newContext(device ? { ...lib.devices[device], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`); });
    await page.route('**/__agent__/**', (route) => {
      const key = decodeURIComponent(new URL(route.request().url()).pathname.split('/__agent__/')[1]);
      const f = files.get(key);
      return f ? route.fulfill({ status: 200, body: f.bytes, contentType: f.mime ?? 'application/octet-stream' }) : route.fulfill({ status: 404, body: 'not found' });
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/concept-art/studio/?nosw&view=projects`);
    await page.evaluate(() => window.studio.ready);
    return await fn(page, errors);
  } finally {
    await browser.close();
    server.close();
  }
}

// Bring a Blob held in the page out to Node in chunks (large packages exceed one message comfortably).
async function pullBlob(page, key) {
  const size = await page.evaluate((k) => window.__agentBlobs[k].size, key);
  const parts = [];
  for (let at = 0; at < size; at += 4 * 1048576) {
    const b64 = await page.evaluate(async ({ k, at }) => {
      const part = window.__agentBlobs[k].slice(at, at + 4 * 1048576);
      return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.readAsDataURL(part); });
    }, { k: key, at });
    parts.push(Buffer.from(b64, 'base64'));
  }
  await page.evaluate((k) => { delete window.__agentBlobs[k]; }, key);
  return Buffer.concat(parts);
}

// ---------- intake analysis ----------

// Decode every accepted picture, find the bounding box of its subject against the border colour, and draw numbered
// contact sheets an agent can look at to map pictures to panels. items: inventory items; bytesOf(item) -> Buffer.
export async function analyzeIntake(items, bytesOf, { outDir = null } = {}) {
  const unique = items.filter((i) => !i.duplicateOf);
  const files = new Map(unique.map((it, n) => [`intake/${n}`, { bytes: bytesOf(it), mime: it.mime }]));
  return withStudio(async (page, errors) => {
    const list = unique.map((it, n) => ({ url: `/__agent__/intake/${n}`, sha: it.sha256, file: it.file, n: n + 1 }));
    const analysis = await page.evaluate(async (list) => {
      const out = {};
      for (const it of list) {
        try {
          const blob = await (await fetch(it.url)).blob();
          const bmp = await createImageBitmap(blob);
          const W = bmp.width, H = bmp.height;
          const k = Math.min(1, 720 / Math.max(W, H));
          const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
          const c = new OffscreenCanvas(w, h);
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(bmp, 0, 0, w, h);
          const d = g.getImageData(0, 0, w, h).data;
          const border = [];
          const px = (x, y) => { const i = (y * w + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
          for (let x = 0; x < w; x++) border.push(px(x, 0), px(x, h - 1));
          for (let y = 0; y < h; y++) border.push(px(0, y), px(w - 1, y));
          const med = [0, 1, 2, 3].map((ch) => border.map((p) => p[ch]).sort((a, b) => a - b)[border.length >> 1]);
          const dist = (p) => Math.hypot(p[0] - med[0], p[1] - med[1], p[2] - med[2]);
          const spread = Math.sqrt(border.reduce((s, p) => s + dist(p) ** 2, 0) / border.length);
          const hex = '#' + med.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
          // A picture whose border is not one plain colour runs to its edges (a scene): its subject is the whole frame.
          if (spread > 18) { out[it.sha] = { decoded: true, width: W, height: H, contentBox: { x: 0, y: 0, w: W, h: H }, fullBleed: true, blank: false, background: null, transparent: false, borderNoise: +spread.toFixed(1) }; continue; }
          const T = Math.max(26, 3 * spread);
          const cols = new Uint32Array(w), rows = new Uint32Array(h);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const p = px(x, y);
            const on = Math.abs(p[3] - med[3]) > 48 || (p[3] > 48 && dist(p) > T);
            if (on) { cols[x]++; rows[y]++; }
          }
          const minC = Math.max(1, Math.round(h * 0.004)), minR = Math.max(1, Math.round(w * 0.004));
          let x0 = cols.findIndex((v) => v >= minC), y0 = rows.findIndex((v) => v >= minR);
          let x1 = w - 1 - [...cols].reverse().findIndex((v) => v >= minC), y1 = h - 1 - [...rows].reverse().findIndex((v) => v >= minR);
          if (x0 < 0 || y0 < 0) { out[it.sha] = { decoded: true, width: W, height: H, contentBox: null, blank: true, background: hex, transparent: med[3] < 128, borderNoise: +spread.toFixed(1) }; continue; }
          const touches = { left: x0 <= 0, top: y0 <= 0, right: x1 >= w - 1, bottom: y1 >= h - 1 };
          const X0 = Math.max(0, Math.floor(x0 / k)), Y0 = Math.max(0, Math.floor(y0 / k));
          const X1 = Math.min(W, Math.ceil((x1 + 1) / k)), Y1 = Math.min(H, Math.ceil((y1 + 1) / k));
          out[it.sha] = { decoded: true, width: W, height: H, contentBox: { x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0 }, fullBleed: false, blank: false, touchesEdge: touches,
            background: hex, transparent: med[3] < 128, borderNoise: +spread.toFixed(1) };
        } catch (e) { out[it.sha] = { decoded: false, error: String(e.message ?? e) }; }
      }
      return out;
    }, list);
    const sheets = [];
    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      for (let start = 0; start < list.length; start += 20) {
        const chunk = list.slice(start, start + 20).map((x) => ({ ...x, a: analysis[x.sha] }));
        await page.evaluate(async (chunk) => {
          const cw = 340, ch = 300, cols = 4, rows = Math.ceil(chunk.length / cols);
          const c = new OffscreenCanvas(cols * cw, rows * ch);
          const g = c.getContext('2d');
          g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height);
          for (const [i, it] of chunk.entries()) {
            const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
            g.strokeStyle = '#999'; g.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
            g.fillStyle = '#111'; g.font = 'bold 20px sans-serif'; g.fillText(`#${it.n}`, x + 10, y + 26);
            g.font = '13px sans-serif';
            const name = it.file.length > 40 ? '…' + it.file.slice(-39) : it.file;
            g.fillText(name, x + 60, y + 24);
            if (!it.a?.decoded) { g.fillStyle = '#B00'; g.fillText('could not be decoded', x + 10, y + 60); continue; }
            g.fillStyle = '#555'; g.fillText(`${it.a.width} × ${it.a.height}${it.a.blank ? ' · looks blank' : it.a.fullBleed ? ' · full-bleed scene' : ''}`, x + 10, y + ch - 10);
            const bmp = await createImageBitmap(await (await fetch(it.url)).blob());
            const s = Math.min((cw - 20) / bmp.width, (ch - 70) / bmp.height);
            const ox = x + (cw - bmp.width * s) / 2, oy = y + 36 + (ch - 70 - bmp.height * s) / 2;
            g.drawImage(bmp, ox, oy, bmp.width * s, bmp.height * s);
            const b = it.a.contentBox;
            if (b && !it.a.fullBleed) { g.strokeStyle = '#E0306A'; g.lineWidth = 2; g.strokeRect(ox + b.x * s, oy + b.y * s, b.w * s, b.h * s); g.lineWidth = 1; }
          }
          (window.__agentBlobs ??= {}).sheet = await c.convertToBlob({ type: 'image/png' });
        }, chunk);
        const name = `contact-${String(sheets.length + 1).padStart(2, '0')}.png`;
        writeFileSync(join(outDir, name), await pullBlob(page, 'sheet'));
        sheets.push({ file: name, first: start + 1, last: start + chunk.length });
      }
    }
    return { analysis, numbering: list.map(({ n, file, sha }) => ({ n, file, sha256: sha })), contactSheets: sheets, errors };
  }, { files });
}

// ---------- project inspection ----------

// Open a project file in the Studio exactly as the founder does and report what the Studio sees.
// opts: { outDir, exports (PNG 2× pages + PDF), package (production ZIP), device (Playwright device name) }
export async function inspectProject(projectBytes, project, { outDir, exports = false, packageZip = false, device = null, previews = true } = {}) {
  return withStudio(async (page, errors) => {
    await page.evaluate(() => window.studio.api.showView('projects'));
    // Playwright hands a file over as a buffer only below 50 MB; larger projects (real artwork) go by path, as a
    // file chosen in the picker would.
    // Chromium reads a file chosen by path lazily, so the copy stays until the Studio has opened it.
    const name = `${project.id}.wsh-studio.json`;
    let hold = null;
    if (projectBytes.length < 40 * 1048576) await page.setInputFiles('#open-project', { name, mimeType: 'application/json', buffer: projectBytes });
    else {
      hold = mkdtempSync(join(tmpdir(), 'wsh-agent-open-'));
      writeFileSync(join(hold, name), projectBytes);
      await page.setInputFiles('#open-project', join(hold, name));
    }
    const nSources = Object.keys(project.sources ?? {}).length;
    try {
      await page.waitForFunction(({ id, n }) => window.studio.project?.id === id && window.studio.view === 'sheet' && Object.keys(window.studio.sourceStatus).length >= n,
        { id: project.id, n: nSources }, { timeout: 120000 });
    } catch (e) {
      // Say what the Studio did instead: which project it holds, which view, any message it showed.
      const seen = await page.evaluate(() => ({ project: window.studio.project?.id ?? null, view: window.studio.view, sources: Object.keys(window.studio.sourceStatus ?? {}).length,
        message: [...document.querySelectorAll('[role=alert], .toast, .notice, dialog[open]')].map((x) => x.textContent.trim()).filter(Boolean).slice(0, 3) })).catch(() => null);
      throw Error(`The Studio did not open ${project.id}: ${JSON.stringify({ ...seen, browserErrors: errors.slice(0, 3) })}`);
    } finally {
      if (hold) rmSync(hold, { recursive: true, force: true });
    }
    await page.evaluate(() => window.studio.api.loadLibrary());

    const opened = await page.evaluate(async (original) => {
      const st = window.studio;
      const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
      const measure = () => {
        const out = [];
        for (const el of document.getElementById('stage').querySelectorAll('text[data-box]')) {
          const [x, y, w, h] = el.dataset.box.split(' ').map(Number);
          const bb = el.getBBox();
          if (bb.width === 0) continue;
          const tol = 1.5; // the Studio's own tolerances (app.js runChecks)
          const over = { left: x - tol - 2.5 - bb.x, right: bb.x + bb.width - (x + w + tol), top: y - tol - 2 - bb.y, bottom: bb.y + bb.height - (y + h + tol + 2) };
          if (Object.values(over).some((v) => v > 0)) {
            const slot = el.closest('[data-slot]')?.dataset.slot ?? '?';
            out.push({ slot, text: el.textContent, box: { x, y, w, h }, measured: { w: +bb.width.toFixed(1), h: +bb.height.toFixed(1) },
              by: Object.fromEntries(Object.entries(over).filter(([, v]) => v > 0).map(([k, v]) => [k, +v.toFixed(1)])) });
          }
        }
        return out;
      };
      const pages = st.template.pages?.map((p) => ({ id: p.id, title: p.title })) ?? [{ id: null, title: 'Sheet' }];
      const perPage = [];
      for (const p of pages) {
        if (p.id) st.api.setPage(p.id);
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 120));
        let a = measure();
        await new Promise((r) => setTimeout(r, 120));
        const b = measure(); // measure twice: a late font swap would change the answer
        if (b.length > a.length) a = b;
        perPage.push({ page: p.id, title: p.title, overflow: a });
      }
      const overflowIds = [...new Set(perPage.flatMap((p) => p.overflow.map((o) => o.slot)))];
      const { readinessReview } = await import('./src/production.js');
      const lib = st.library;
      const currentPlan = lib?.plans.find((x) => x.id === st.project.production?.plan?.id) ?? null;
      const readiness = readinessReview(st.template, st.project, { register: lib?.register, currentPlan, sheetChecks: { overflow: overflowIds, sourceStatus: st.sourceStatus } });
      const parked = Object.keys(st.project.parked ?? {});
      return {
        pages: perPage, errors: st.checks.errors, sourceStatus: st.sourceStatus, readiness,
        roundTrip: { slots: stable(st.project.slots) === stable(original.slots), sources: stable(Object.keys(st.project.sources).sort()) === stable(Object.keys(original.sources).sort()), parked },
        draftSaved: st.saveState,
      };
    }, { slots: project.slots, sources: Object.fromEntries(Object.keys(project.sources).map((k) => [k, true])) });

    const files = { previews: [], exports: [] };
    if (outDir && previews) {
      mkdirSync(join(outDir, 'previews'), { recursive: true });
      for (const p of opened.pages) {
        const tag = p.page ?? 'sheet';
        await page.evaluate(async (pg) => { (window.__agentBlobs ??= {}).png = await window.studio.api.exportPngBlob(1, pg); }, p.page);
        writeFileSync(join(outDir, 'previews', `${tag}.png`), await pullBlob(page, 'png'));
        files.previews.push(`previews/${tag}.png`);
        // Every picture panel of the page at 2×, side by side with its caption and status, for detail inspection.
        const has = await page.evaluate(async (pg) => {
          const st = window.studio;
          const { panels } = await import('./src/production.js');
          const list = panels(st.template, st.project).filter((x) => (x.page ?? null) === pg && x.status !== 'hidden');
          if (!list.length) return false;
          const big = await createImageBitmap(await st.api.exportPngBlob(2, pg));
          const cellW = 420, capH = 40, cols = 4;
          const cells = list.map((x) => { const s = Math.min((cellW - 16) / (x.box.w * 2), 300 / (x.box.h * 2)); return { x, s, h: x.box.h * 2 * s }; });
          const rows = Math.ceil(cells.length / cols);
          const rowH = [];
          for (let r = 0; r < rows; r++) rowH.push(Math.max(...cells.slice(r * cols, r * cols + cols).map((c) => c.h)) + capH + 16);
          const c = new OffscreenCanvas(cols * cellW, rowH.reduce((a, b) => a + b, 0));
          const g = c.getContext('2d');
          g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height);
          let y = 0;
          for (let r = 0; r < rows; r++) {
            for (const [i, cell] of cells.slice(r * cols, r * cols + cols).entries()) {
              const b = cell.x.box, x0 = i * cellW + 8;
              g.drawImage(big, b.x * 2, b.y * 2, b.w * 2, b.h * 2, x0, y + 8, b.w * 2 * cell.s, cell.h);
              g.strokeStyle = '#BBB'; g.strokeRect(x0 + 0.5, y + 8.5, b.w * 2 * cell.s, cell.h);
              g.fillStyle = cell.x.status === 'missing' ? '#B00020' : '#222'; g.font = 'bold 13px sans-serif';
              g.fillText(`${cell.x.label} · ${cell.x.status}`.slice(0, 52), x0, y + 8 + cell.h + 17);
              g.fillStyle = '#666'; g.font = '11px sans-serif'; g.fillText(cell.x.id.slice(0, 60), x0, y + 8 + cell.h + 32);
            }
            y += rowH[r];
          }
          (window.__agentBlobs ??= {}).panels = await c.convertToBlob({ type: 'image/png' });
          return true;
        }, p.page);
        if (has) { writeFileSync(join(outDir, 'previews', `${tag}-panels.png`), await pullBlob(page, 'panels')); files.previews.push(`previews/${tag}-panels.png`); }
      }
    }
    if (outDir && (exports || packageZip)) {
      mkdirSync(join(outDir, 'exports'), { recursive: true });
      const pages = opened.pages.map((p) => p.page);
      if (exports) {
        for (const pg of pages) {
          await page.evaluate(async (p) => { (window.__agentBlobs ??= {}).x = await window.studio.api.exportPngBlob(2, p); }, pg);
          const name = `exports/${project.id}${pg && pages.length > 1 ? '-' + pg : ''}@2x.png`;
          writeFileSync(join(outDir, name), await pullBlob(page, 'x')); files.exports.push(name);
        }
        await page.evaluate(async (ps) => { (window.__agentBlobs ??= {}).x = await window.studio.api.exportPdfBlob(ps); }, pages);
        const name = `exports/${project.id}.pdf`;
        writeFileSync(join(outDir, name), await pullBlob(page, 'x')); files.exports.push(name);
      }
      if (packageZip) {
        const root = await page.evaluate(async () => { const r = await window.studio.api.buildPackage({ deliverTo: null }); (window.__agentBlobs ??= {}).x = r.zip; return r.root; });
        const name = `exports/${root}.zip`;
        writeFileSync(join(outDir, name), await pullBlob(page, 'x')); files.exports.push(name);
      }
    }
    return { ...opened, files, browserErrors: errors, device: device ?? 'desktop Chromium 1440 × 1000' };
  }, { device });
}

// Open the same file on emulated phone and tablet screens through the file picker and confirm it opens cleanly.
export async function deviceOpenCheck(projectBytes, project, devices = ['iPhone 13', 'iPad Pro 11']) {
  const out = [];
  for (const d of devices) {
    try {
      const r = await inspectProject(projectBytes, project, { device: d, previews: false });
      const verified = Object.values(r.sourceStatus).every((s) => s === 'verified');
      out.push({ device: d, opened: true, sourcesVerified: verified, projectErrors: r.errors, roundTrip: r.roundTrip.slots && r.roundTrip.sources && !r.roundTrip.parked.length, browserErrors: r.browserErrors });
    } catch (e) { out.push({ device: d, opened: false, error: e.message }); }
  }
  return out;
}
