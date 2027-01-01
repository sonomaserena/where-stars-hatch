// D-185. Run from repo root. No game imports this file.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, normalize } from 'node:path';
import { speedChoices } from '../game/src/core/speed.js';
import { stageOf } from '../game/src/core/growth.js';
import { COTTAGE, DOORWAY, dist } from '../game/src/core/world.js';
import { tangent, v } from '../game/src/core/math.js';
import { DOOR, STAIRS } from '../game/src/core/rooms.js';
import { encode, decode } from '../game/src/core/save.js';
import { KEEP } from '../game/src/core/timing.js';
import { stickBudget, watchLeg, exitSettle } from './journey-check.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
execFileSync(process.execPath, ['build.mjs', '--host'], { cwd: 'game', timeout: 180000 });
const types = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp' };
const server = createServer((req, res) => {
  const path = normalize(new URL(req.url, 'http://localhost').pathname);
  const file = join('game/dist-host', path === '/' ? 'index.html' : path);
  try {
    const body = readFileSync(file);
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
const start = Date.now(), elapsed = () => Date.now() - start;
const errors = [], error = msg => { if (errors.length < 8) errors.push(String(msg).slice(0, 250)); };
let blockedFrames = 0;
let browser, page, state, leg = 'load', input = 'none';
const round = (_, n) => typeof n === 'number' ? +n.toFixed(4) : n;
function report(result, extra = {}) {
  const { floor, p, h, mode, action, frames, memory, speed } = state || {};
  console.log(JSON.stringify({ result, leg, ms: elapsed(), input, floor, p, h, mode, action, speed, frames, memory, blockedFrames, ...extra }, round));
}
const deadline = setTimeout(() => { report('unverified: browser deadline', { errors }); process.exit(2); }, 2100000);

async function observe() {
  state = await page.evaluate(() => {
    const { game, rooms, parts, timing, R, errors } = window.__wsh;
    const { player, hatch, cam } = game.debug;
    const inside = document.querySelector('#game').classList.contains('indoors');
    const w = rooms.walker, a = document.querySelector('#action');
    const roots = [parts.player.entity, parts.creature.entity];
    const copies = roots.map(e => e.parent.children.filter(c => c.name === e.name && c.enabled && c !== parts.button?.entity).length);
    return {
      floor: inside ? w.floor : 'garden', s: w.s, auto: !!rooms.auto,
      p: inside ? [w.x, w.z] : player.w.n, h: inside ? [rooms.pet.x, rooms.pet.z] : hatch.w.n,
      mode: inside ? (rooms.pet.on ? 'together' : 'alone') : hatch.mode,
      time: game.debug.visit.time, speed: inside ? w.speed : player.speed, petSpeed: hatch.speed,
      yaw: rooms.cam.yaw, heading: cam.heading, action: a.hidden ? null : a.dataset.id,
      fading: document.querySelector('#fade').classList.contains('full'),
      frames: timing.size, memory: R.memory(), copies, fallback: ['body', 'eyes', 'earL', 'earR'].some(k => parts[k].entity.enabled),
      scenes: document.querySelectorAll('canvas#scene').length, errors: errors.slice(0, 5)
    };
  });
  state.errors.forEach(error);
  if (errors.length) throw Error('browser errors');
  assert.equal(state.scenes, 1);
  assert.deepEqual(state.copies, [1, 1]);
  assert.equal(state.fallback, false);
  assert.notEqual(state.mode, 'alone');
  assert.ok(state.frames <= KEEP && [...state.p, ...state.h].every(Number.isFinite));
  return state;
}

async function until(name, reached, distance = () => Infinity, steer) {
  leg = name;
  const watch = watchLeg(elapsed(), state.frames, distance(state));
  const send = stickBudget();
  let commanded = false;
  while (true) {
    const before = state;
    const s = await observe();
    // No public contact counter. Count stationary samples under commanded input only.
    if (commanded && s.frames > before.frames && s.p.every((x, k) => x === before.p[k]))
      blockedFrames += s.frames - before.frames;
    const result = watch(elapsed(), s.frames, distance(s), reached(s));
    if (result === 'arrived') return report(result);
    if (result) throw Error(result + (Number.isFinite(distance(s)) ? ' remaining=' + distance(s) : ''));
    if (steer && send(s.frames)) {
      await steer(s);
      commanded = true;
    }
    await page.waitForTimeout(45);
  }
}

async function walk(name, target, tolerance, sample) {
  leg = name;
  const outside = state.floor === 'garden';
  const scene = state.floor;
  const distance = ({ p }) => outside ? dist(p, target) : Math.hypot(target[0] - p[0], target[1] - p[1]);
  const box = await page.locator('#stick').boundingBox();
  assert.ok(box, 'stick unavailable');
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  input = 'pointer stick';
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  try {
    await until(name, s => { sample?.(s, false); return distance(s) < tolerance; }, distance, async ({ p, heading, yaw, floor }) => {
      assert.equal(floor, scene);
      let x, y;
      if (outside) {
        const f = tangent(heading, p), d = tangent(v.sub(target, p), p);
        x = v.dot(d, v.cross(f, p));
        y = v.dot(d, f);
      } else {
        const dx = target[0] - p[0], dz = target[1] - p[1];
        x = dx * Math.cos(yaw) - dz * Math.sin(yaw);
        y = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
      }
      const scale = box.width / 2 * (distance({ p }) < 0.45 ? 0.33 : 0.68) / Math.hypot(x, y);
      await page.mouse.move(cx + x * scale, cy - y * scale);
    });
  } finally { await page.mouse.up(); }
}

async function click(id) {
  leg = id;
  input = 'click ' + id;
  await page.locator('#action[data-id="' + id + '"]').click();
}
async function stairs(up) {
  await click('room:stairs');
  await until(up ? 'ascending' : 'descending', s => s.floor === 'stair');
  await until(up ? 'loft' : 'downstairs', s => s.floor === (up ? 'loft' : 'ground'),
    s => up ? STAIRS.long - s.s : s.s);
  await until('landing', s => !s.auto);
}

async function saveCheck() {
  const garden = await page.evaluate(() => {
    if (Object.keys(localStorage).some(k => k.startsWith('wsh.garden.'))) throw Error('persistent garden written');
    return __wsh.garden;
  });
  assert.ok(garden.pretend && garden.hatched.family === 'bunny' && stageOf(garden.hatched) === 'hatchling');
  const saved = decode(encode(garden));
  assert.ok(saved.ok, saved.error);
  assert.deepEqual(saved.data.charts, garden.charts);
  return JSON.stringify([garden.createdAt, garden.charts]);
}

try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({
    executablePath: ['/usr/bin/chromium', '/opt/pw-browsers/chromium'].find(existsSync),
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  page = await browser.newPage({ viewport: { width: 390, height: 664 }, timezoneId: 'UTC' });
  page.setDefaultTimeout(90000);
  page.on('pageerror', error);
  page.on('console', m => { if (m.type() === 'error') error(m.text()); });
  page.on('response', r => { if (r.status() >= 400) error(r.status() + ' ' + new URL(r.url()).pathname); });
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  await page.route('**/*', r => r.request().url().startsWith(url) ? r.continue() : r.abort());
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
  await page.route('**/favicon.ico', r => r.fulfill({ status: 204 }));
  await page.addInitScript(c => {
    if (sessionStorage.getItem('wsh-testroom')) throw Error('unexpected reload');
    sessionStorage.setItem('wsh-testroom', JSON.stringify(c));
  },
    { ...speedChoices, place: 'doorstep', evening: 'first' });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => (window.__wsh?.T.firstFrame && __wsh.game.rooms.open &&
    document.querySelector('#title').hidden) || !document.querySelector('#error').hidden, null, { timeout: 300000, polling: 250 });
  if (errors.length) throw Error('browser errors');
  await observe();
  const identity = await saveCheck();
  assert.ok(dist(state.p, COTTAGE.at(0.35, 9.2)) < 0.05);
  report('ready');
  input = 'W';
  await page.keyboard.down('w');
  await until('approach', s => dist(s.p, DOORWAY) < 4.7, s => dist(s.p, DOORWAY));
  await page.keyboard.up('w');
  await walk('mat', DOORWAY, 0.5);
  await click('door');
  await until('entry', s => s.floor === 'ground' && !s.fading);
  await walk('beside bed', [0, 1.55], 0.14);
  await walk('past bed', [1.77, 1.55], 0.11);
  await stairs(true);
  await walk('loft edge', STAIRS.top, 0.34);
  await stairs(false);
  await walk('clear bed', [0, 1.45], 0.18);
  await walk('exit', DOOR, 0.5);
  await click('room:out');
  await until('outside', s => s.floor === 'garden' && !s.fading);
  assert.ok(dist(state.p, DOORWAY) < 0.1);
  const from = state.h, outsideBytes = state.memory.pictures + state.memory.shapes;
  const settled = exitSettle(state.p);
  await walk('dock path', COTTAGE.at(0, 12), 0.35, settled);
  input = 'released';
  await until('rejoined', s => settled(s, s.floor === 'garden' && s.mode === 'follow' && s.speed < 0.05 &&
    s.petSpeed < 0.05 && dist(from, s.h) > 4));
  assert.equal(await saveCheck(), identity);
  const timing = await page.evaluate(() => __wsh.timing.recent());
  await observe();
  // A short smoke guard against retaining another whole scene during ordinary walking.
  assert.ok(state.memory.pictures + state.memory.shapes < 2 * outsideBytes, 'graphics memory doubled after exit');
  report('pass', { timing, errors, save: 'synthetic round trip' });
} catch (e) {
  error(e.message);
  report(/slow rendering|Timeout|timeout .*exceeded/i.test(e.message) ? 'unverified' : 'failed', { errors, copies: state?.copies, fallback: state?.fallback });
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
  clearTimeout(deadline);
}
