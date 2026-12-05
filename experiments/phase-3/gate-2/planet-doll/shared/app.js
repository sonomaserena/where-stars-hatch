// Shared test harness: loading, controls, camera, the timed test and the results card.
// Each engine supplies an adapter; everything the player touches is identical.
import { RADIUS, WALK_RATE, WALK_SPEED, JOG_SPEED, JOG_ON, JOG_OFF, buildPlanet, buildDecor, createWalker, walk, turnToward,
  cameraPose, basisQuat, tangent, rotate, v, PLACES, DECOR_COUNTS } from './planet.js';

// Which variant the menu chose: the baseline planet, or the Busy planet stress test (P3-04C).
const BUSY = window.__planetVariant === 'busy';
const VARIANT = BUSY ? 'Busy planet' : 'Planet';

// Busy planet: two more copies of the doll walk their own loops round the four places, pausing at
// each one. Their walk and idle cycles start at different points, so the three dolls never move in step.
const WANDERERS = [
  { route: ['hill', 'dock', 'cottage', 'orchard'], start: 0, pause: 3.5, phase: 0.33 },
  { route: ['orchard', 'cottage', 'dock', 'hill'], start: 2, pause: 5.0, phase: 0.67 },
];
const ARRIVE = { cottage: 2.7, dock: 2.0, hill: 1.1, orchard: 1.0 }; // metres: the cottage is walked up to, not into

// the timed test walks toward the place after the nearest one on the loop, so it never walks into a wall
const ROUTE = ['cottage', 'dock', 'hill', 'orchard'];
const nextPlace = n => { let best = 0, bd = -2; ROUTE.forEach((k, i) => { const d = v.dot(n, PLACES[k]); if (d > bd) { bd = d; best = i; } }); return PLACES[ROUTE[(best + 1) % ROUTE.length]]; };

const $ = id => document.getElementById(id);
const T = { nav: 0 };
const mark = k => { T[k] = Math.round(performance.now()); };
const errors = [];
addEventListener('error', e => { errors.push(String(e.message || e.error)); showError(); });
addEventListener('unhandledrejection', e => { errors.push(String(e.reason?.message || e.reason)); showError(); });
function showError() { const el = $('error'); if (el) { el.hidden = false; el.textContent = 'Something went wrong: ' + errors.at(-1); } }

// ---------- loading the doll ----------
// The dolls travel inside the page itself, because the private host serves a page's separate files through
// a cookie that iPhone browsers block in embedded pages. To fit two dolls in the page (issue #7), their
// shared texture images travel once and the rest of each doll is byte-shuffled; see build.mjs. Here the
// chosen doll is put back together and checked against the recorded file's SHA-256.
const DOLL_KEY = window.__planetDoll === 'now' ? 'now' : 'slim';
async function readModel() {
  const el = document.getElementById('doll-' + DOLL_KEY);
  if (!el) throw new Error('the doll is missing from this page');
  const [rest, textures] = await Promise.all([window.__unpack('doll-' + DOLL_KEY), window.__unpack('textures')]);
  const m = Math.floor(rest.length / 4), cut = new Uint8Array(rest.length);
  for (let k = 0; k < 4; k++) { const plane = rest.subarray(k * m, (k + 1) * m); for (let i = 0; i < m; i++) cut[i * 4 + k] = plane[i]; }
  cut.set(rest.subarray(m * 4), m * 4);
  const out = new Uint8Array(+el.dataset.bytes);
  let from = 0, to = 0, tex = 0;
  for (const [offset, length] of JSON.parse(el.dataset.images)) {
    out.set(cut.subarray(from, from + offset - to), to); from += offset - to; to = offset;
    out.set(textures.subarray(tex, tex + length), to); tex += length; to += length;
  }
  out.set(cut.subarray(from), to);
  let check = 'not checked';
  try {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out));
    const hexd = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hexd === el.dataset.sha256 ? 'matches the recorded file' : 'DOES NOT MATCH (' + hexd.slice(0, 12) + ')';
  } catch { check = 'could not be checked on this browser'; }
  return { bytes: out, check, total: out.length, name: el.dataset.name, source: 'inside the page' };
}

// The walk clip moves the doll forward by itself. The planet test moves the doll in code,
// identically for both engines, so the clip's forward travel is zeroed in a working copy.
function walkInPlace(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLen)));
  const bin = 20 + jsonLen + 8;
  const rootNode = json.nodes.findIndex(n => n.name === 'Root');
  const anim = json.animations.find(a => a.name === 'Walk');
  let zeroed = 0;
  for (const ch of anim?.channels || []) {
    if (ch.target.node !== rootNode || ch.target.path !== 'translation') continue;
    const acc = json.accessors[anim.samplers[ch.sampler].output], bv = json.bufferViews[acc.bufferView];
    const base = bin + (bv.byteOffset || 0) + (acc.byteOffset || 0);
    for (let i = 0; i < acc.count; i++) { dv.setFloat32(base + i * 12 + 8, 0, true); zeroed++; }
  }
  return zeroed;
}
// triangles drawn for one doll, read from the file itself so both engines report the same number
function dollTriangles(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + dv.getUint32(12, true))));
  let t = 0;
  for (const n of json.nodes) if (n.mesh != null) for (const p of json.meshes[n.mesh].primitives) t += json.accessors[p.indices].count / 3;
  return t;
}

// ---------- the run ----------
export async function run(createAdapter) {
  if (window.__planetRunning) return; // the page may try more than one way to start this code
  window.__planetRunning = true;
  const canvas = $('scene');
  const status = $('status'), bar = $('bar');
  mark('downloadStart');
  status.textContent = 'Unpacking the doll…';
  bar.style.width = '50%';
  const model = await readModel();
  bar.style.width = '100%';
  mark('downloadEnd');
  const zeroed = walkInPlace(model.bytes);
  const dollTris = dollTriangles(model.bytes);
  status.textContent = 'Starting the engine…';
  mark('engineStart');
  const A = await createAdapter(canvas);
  $('engine').textContent = A.name + ' ' + A.version;
  const planet = buildPlanet(), decor = buildDecor(BUSY);
  A.addStatic(planet, 'planet');
  A.addStatic(decor, 'decor');
  const stageTris = (planet.indices.length + decor.indices.length) / 3;
  mark('worldReady');
  status.textContent = BUSY ? 'Preparing the three dolls…' : 'Preparing the doll…';
  const doll = await A.loadDoll(model.bytes, BUSY ? WANDERERS.length : 0);
  const HAS_JOG = doll.clips.includes('Jog');
  mark('dollReady');
  const sceneTris = stageTris + dollTris * (1 + doll.copies.length);

  // the wandering dolls, each driven by the same shared walking code as the player's doll
  const wanderers = doll.copies.map((handle, i) => {
    const cfg = WANDERERS[i], n0 = PLACES[cfg.route[0]];
    const w = { n: n0, f: tangent(PLACES[cfg.route[1]], n0) };
    walk(w, w.f, ARRIVE[cfg.route[0]] + 0.4); // step off the place onto the path
    return { handle, cfg, w, leg: 1, wait: cfg.start, clip: '', best: Infinity, stall: 0, veer: 0 };
  });
  const along = (a, b) => Math.acos(Math.min(1, v.dot(a, b))) * RADIUS;
  const wanderClip = (o, name, rate) => { if (o.clip === name) return; o.clip = name; o.handle.play(name, rate, o.cfg.phase); };
  function wanderStep(dt) {
    for (const o of wanderers) {
      if (o.wait > 0) { o.wait -= dt; wanderClip(o, 'Idle', 1); }
      else {
        const key = o.cfg.route[o.leg], goal = PLACES[key], gd = along(o.w.n, goal);
        if (gd < ARRIVE[key]) { o.leg = (o.leg + 1) % o.cfg.route.length; o.wait = o.cfg.pause; o.best = Infinity; }
        else {
          // the bench and the pond leave too narrow a gap to walk straight through, so a wanderer that
          // has made no progress for half a second veers aside for a moment and then heads on again
          if (gd < o.best - 0.02) { o.best = gd; o.stall = 0; } else if ((o.stall += dt) > 0.5 && o.veer <= 0) o.veer = 1.2;
          let dir = tangent(goal, o.w.n);
          if (o.veer > 0) { o.veer -= dt; dir = rotate(dir, o.w.n, 1.3); if (o.veer <= 0) { o.stall = 0; o.best = gd; } }
          turnToward(o.w, dir, dt * 5); walk(o.w, o.w.f, WALK_SPEED * dt); wanderClip(o, 'Walk', WALK_RATE);
        }
      }
      o.handle.set(v.mul(o.w.n, RADIUS), basisQuat(o.w.n, o.w.f));
    }
  }

  // state
  const w = createWalker();
  const cam = { heading: w.f, distance: 4.2, pitch: 0.38, lift: 1.0 };
  const views = { wander: { distance: 4.2, pitch: 0.38, lift: 1.0 }, closer: { distance: 2.3, pitch: 0.08, lift: 1.15 }, planet: { distance: 26, pitch: 1.05, lift: 0 } };
  let view = 'wander', clip = '', waveUntil = 0, time = 0;
  const input = { x: 0, y: 0 }, keys = new Set();
  const frames = []; let test = null, firstFrame = true, fpsAcc = [], fpsShown = 0;

  // The walk clip's pace follows the stick for the whole walk. (Before December 5 it was fixed at the
  // moment walking began, so a gentle first push left the legs at half pace while the doll moved faster.)
  let clipRate = 1, gait = 'Walk', speed = 0;
  const gaitLog = { Walk: { t: 0, d: 0 }, Jog: { t: 0, d: 0 } }; // time and ground covered in each gait
  function setClip(name, rate = 1) {
    if (clip === name) { if (Math.abs(rate - clipRate) > 0.05) { clipRate = rate; A.setRate(rate); } return; }
    clip = name; clipRate = rate; A.play(name, rate);
  }
  setClip('Idle');

  function setView(name) {
    view = name;
    for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', b.dataset.view === view);
  }
  function wave() { setClip('Greeting'); waveUntil = time + doll.durations.Greeting * 0.98; }

  // ---------- per-frame update ----------
  let stamp = 0;
  function step(dt) {
    // frame times come from the page clock, not the engine, so both are measured the same way
    const now = performance.now(), real = stamp ? (now - stamp) / 1000 : dt; stamp = now;
    dt = Math.min(dt, 0.1);
    time += dt;
    if (firstFrame) { firstFrame = false; mark('firstFrame'); $('loading').hidden = true; }
    frames.push(real);
    fpsAcc.push(real);
    if (time - fpsShown > 0.5) { const avg = fpsAcc.reduce((a, b) => a + b, 0) / fpsAcc.length; $('fps').textContent = Math.round(1 / avg) + ' fps'; fpsAcc = []; fpsShown = time; }
    if (test) test.tick(dt);
    wanderStep(dt);

    // movement input: joystick, keys or the timed test
    let ix = input.x, iy = input.y;
    if (keys.size) { ix = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')); iy = (keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown')); }
    let mag = Math.min(1, Math.hypot(ix, iy)), dir = null;
    if (test?.walking) { mag = 1; dir = tangent(test.goal, w.n); }
    else if (mag > 0.15) { const h = tangent(cam.heading, w.n), right = v.cross(h, w.n); dir = v.norm(v.add(v.mul(h, iy), v.mul(right, ix))); }
    if (dir) {
      if (view === 'closer') setView('wander');
      turnToward(w, dir, dt * 7);
      // Walk at a gentle push, Jog at a firm one (with a little overlap so the gait doesn't flicker).
      // Speed eases toward its target over about a quarter second, matching the clip crossfade, and the
      // jog's playback rate always follows the actual speed so its planted feet hold still.
      if (gait === 'Walk' && mag >= JOG_ON && HAS_JOG) gait = 'Jog'; else if (gait === 'Jog' && mag < JOG_OFF) gait = 'Walk';
      const target = (gait === 'Jog' ? JOG_SPEED : WALK_SPEED) * mag;
      speed += (target - speed) * Math.min(1, dt * 10);
      walk(w, w.f, speed * dt);
      gaitLog[gait].t += dt; gaitLog[gait].d += speed * dt;
      cam.heading = tangent(cam.heading, w.n);
      // ease the camera round behind the doll while walking
      const behind = Math.atan2(v.dot(v.cross(tangent(cam.heading, w.n), w.f), w.n), v.dot(tangent(cam.heading, w.n), w.f));
      cam.heading = rotate(tangent(cam.heading, w.n), w.n, behind * Math.min(1, dt * 0.9 * mag));
      waveUntil = 0;
      if (gait === 'Jog') setClip('Jog', Math.max(0.5, speed / JOG_SPEED));
      else setClip('Walk', WALK_RATE * Math.max(0.5, speed / WALK_SPEED));
    } else { speed = 0; gait = 'Walk'; if (time >= waveUntil) setClip('Idle'); }

    // camera eases toward the chosen view
    const goal = views[view], k = Math.min(1, dt * 3.5);
    for (const key of ['distance', 'pitch', 'lift']) cam[key] += (goal[key] - cam[key]) * k;
    if (view === 'closer') { const front = v.mul(w.f, -1); const h = tangent(cam.heading, w.n); const a = Math.atan2(v.dot(v.cross(h, front), w.n), v.dot(h, front)); cam.heading = rotate(h, w.n, a * k); }
    if (test?.orbiting) cam.heading = rotate(tangent(cam.heading, w.n), w.n, dt * Math.PI * 2 / 8);

    const pose = cameraPose(w, cam);
    A.setDoll(v.mul(w.n, RADIUS), basisQuat(w.n, w.f));
    A.setCamera(pose.pos, pose.target, pose.up);
    const h = tangent(cam.heading, w.n);
    const toSun = v.norm(v.add(w.n, v.add(v.mul(v.cross(h, w.n), -0.45), v.mul(h, -0.55))));
    A.setSun(v.mul(toSun, -1), v.mul(w.n, RADIUS));
  }

  // ---------- controls ----------
  const stick = $('stick'), knob = $('knob');
  let stickId = null;
  const stickMove = e => {
    const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, max = r.width / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.x = dx / max; input.y = -dy / max;
  };
  stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); stickMove(e); e.preventDefault(); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickMove(e); });
  const stickEnd = e => { if (e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);

  // Camera gestures are deliberately calm: a drag must travel 12 px before the camera turns, a
  // pinch must change by 8% before it zooms, and both respond more gently than raw finger travel
  // (founder test: the first version turned and zoomed at the slightest shake).
  const touches = new Map(); let pinch = null;
  const DEAD = 12, TURN = 0.0045, TILT = 0.003;
  canvas.addEventListener('pointerdown', e => {
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, live: false });
    for (const t of touches.values()) { t.sx = t.x; t.sy = t.y; t.live = false; } // a new finger restarts the dead zone
    pinch = null; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t) return;
    const px = t.x, py = t.y; t.x = e.clientX; t.y = e.clientY;
    if (touches.size === 1) {
      if (!t.live) { if (Math.hypot(t.x - t.sx, t.y - t.sy) < DEAD) return; t.live = true; return; }
      cam.heading = rotate(tangent(cam.heading, w.n), w.n, (t.x - px) * TURN);
      views[view].pitch = Math.max(0.02, Math.min(view === 'planet' ? 1.5 : 1.25, views[view].pitch + (t.y - py) * TILT));
    } else if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (!pinch) { pinch = { start: d, last: d, live: false }; return; }
      if (!pinch.live) { if (Math.abs(d / pinch.start - 1) < 0.08) return; pinch.live = true; pinch.last = d; return; }
      const lim = view === 'planet' ? [12, 40] : [1.2, 9];
      views[view].distance = Math.max(lim[0], Math.min(lim[1], views[view].distance * (pinch.last / d) ** 0.75));
      pinch.last = d;
    }
  });
  const end = e => { touches.delete(e.pointerId); pinch = null; for (const t of touches.values()) { t.sx = t.x; t.sy = t.y; t.live = false; } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => { const lim = view === 'planet' ? [12, 40] : [1.2, 9]; views[view].distance = Math.max(lim[0], Math.min(lim[1], views[view].distance * Math.exp(e.deltaY * 0.001))); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => keys.add(e.key.toLowerCase()));
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  $('wave').onclick = wave;
  for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => setView(view === b.dataset.view ? 'wander' : b.dataset.view);
  $('test').onclick = () => startTest();
  $('results-btn').onclick = () => showResults();
  $('close').onclick = () => { $('results').hidden = true; };
  $('copy').onclick = async () => {
    const text = $('report').textContent;
    try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents($('report')); getSelection().removeAllRanges(); getSelection().addRange(r); $('copy').textContent = 'Selected: tap Copy'; }
    setTimeout(() => { $('copy').textContent = 'Copy results'; }, 2500);
  };

  // ---------- the 30-second test ----------
  // 0-12 s walk ahead, 12-20 s camera circles the doll, 20-25 s close-up wave, 25-30 s whole planet.
  let lastTest = null;
  function startTest() {
    if (test) return;
    setView('wander');
    const btn = $('test'); btn.disabled = true;
    const start = frames.length; let t = 0;
    test = {
      walking: true, orbiting: false, goal: nextPlace(w.n),
      tick(dt) {
        t += dt;
        btn.textContent = 'Testing ' + Math.max(0, Math.ceil(30 - t)) + ' s';
        this.walking = t < 12; this.orbiting = t >= 12 && t < 20;
        if (t >= 20 && t < 25 && view !== 'closer') { setView('closer'); wave(); }
        if (t >= 25 && view !== 'planet') setView('planet');
        if (t >= 30) finish();
      },
    };
    function finish() {
      const dts = frames.slice(start).map(d => d * 1000).sort((a, b) => a - b);
      const q = p => dts[Math.min(dts.length - 1, Math.floor(p * dts.length))];
      const sum = dts.reduce((a, b) => a + b, 0);
      lastTest = { frames: dts.length, fps: dts.length / (sum / 1000), median: q(0.5), p95: q(0.95), worst: dts.at(-1), slow: dts.filter(d => d > 34).length / dts.length, stats: A.stats() };
      test = null; btn.disabled = false; btn.textContent = 'Run test'; setView('wander');
      showResults();
    }
  }

  function showResults() {
    const s = A.stats(), r = lastTest, f = n => Math.round(n);
    const lines = [
      'Where Stars Hatch · planet doll test · ' + VARIANT + ' · ' + (DOLL_KEY === 'slim' ? 'slimmer doll' : 'doll as now'),
      'Engine: ' + A.name + ' ' + A.version + ' · build ' + BUILD_ID,
      'Doll: ' + (DOLL_KEY === 'slim' ? 'slimmer (half the triangles)' : 'as now') + ' · Variant: ' + VARIANT + ' · ' + (1 + doll.copies.length) + (doll.copies.length ? ' dolls' : ' doll') + ', ' + DECOR_COUNTS.trees + ' trees, ' + DECOR_COUNTS.bushes + ' bushes',
      'Triangles in the scene: ' + sceneTris.toLocaleString('en-US') + ' (stage ' + stageTris.toLocaleString('en-US') + ', each doll ' + dollTris.toLocaleString('en-US') + ')',
      'Device: ' + navigator.userAgent,
      'Screen: ' + innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '× · drawing ' + s.width + ' × ' + s.height,
      'Doll file: ' + model.name + ', ' + (model.total / 1048576).toFixed(1) + ' MB, ' + model.source + ', ' + model.check + (zeroed ? ', walk set to walk in place' : ''),
      'Download: ' + f(T.downloadEnd - T.downloadStart) + ' ms',
      'Engine start to world built: ' + f(T.worldReady - T.engineStart) + ' ms',
      'Doll prepared in engine: ' + f(T.dollReady - T.worldReady) + ' ms',
      'Page open to first picture: ' + f(T.firstFrame) + ' ms',
      'Draw calls per frame: ' + (s.drawCalls ?? 'n/a'),
      'Gaits: ' + (HAS_JOG ? ['Jog', 'Walk'].map(g => g + ' ' + f(gaitLog[g].t) + ' s, ' + f(gaitLog[g].d) + ' m' + (gaitLog[g].t > 1 ? ' (' + (gaitLog[g].d / gaitLog[g].t).toFixed(1) + ' m/s)' : '')).join(' · ') + ' · a lap is ' + f(2 * Math.PI * RADIUS) + ' m' : 'this doll file has no jog'),
      r ? '30-second test: ' + r.frames + ' frames, average ' + r.fps.toFixed(1) + ' fps, typical frame ' + r.median.toFixed(1) + ' ms, slowest 5% ' + r.p95.toFixed(1) + ' ms, worst ' + r.worst.toFixed(1) + ' ms, ' + (r.slow * 100).toFixed(1) + '% of frames slower than 30 fps'
        : '30-second test: not run yet',
      'Errors: ' + (errors.length ? errors.join(' | ') : 'none'),
    ];
    $('report').textContent = lines.join('\n');
    $('results').hidden = false;
  }

  A.start(step);
  status.textContent = 'Ready';
  window.__planetTest = { clipRate: () => clipRate, gait: () => gait, speed: () => speed, gaitLog, clip: () => clip, variant: VARIANT, sceneTris, wanderers, T, frames, stats: () => A.stats(), startTest, setView, wave, input, showResults, lastTest: () => lastTest, w, cam };
}
