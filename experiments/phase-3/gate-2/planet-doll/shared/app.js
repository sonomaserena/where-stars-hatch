// Shared test harness: loading, controls, camera, the timed test and the results card.
// Each engine supplies an adapter; everything the player touches is identical.
import { RADIUS, WALK_RATE, WALK_SPEED, buildPlanet, buildDecor, createWalker, walk, turnToward,
  cameraPose, basisQuat, tangent, rotate, v, PLACES } from './planet.js';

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
const concat = (chunks, n) => { const all = new Uint8Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; } return all; };
function fromBase64(s) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
  const bin = atob(s), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}
// The checked doll is kept in the browser's cache, so the second engine (or a reload) starts
// without downloading it again. Where the cache is unavailable the page simply downloads again.
const CACHE = 'planet-doll-test';
async function cachedModel(manifest) {
  try {
    const hit = await (await caches.open(CACHE)).match('model/' + manifest.sha256);
    if (!hit) return null;
    const bytes = new Uint8Array(await hit.arrayBuffer());
    return bytes.length === manifest.bytes ? bytes : null;
  } catch { return null; }
}
async function fetchModel(onProgress) {
  const manifest = await (await fetch('model/manifest.json')).json();
  const total = manifest.parts.reduce((s, p) => s + p.bytes, 0);
  const saved = await cachedModel(manifest);
  if (saved) { onProgress(1, total, total); return { bytes: saved, check: 'matched when first downloaded', total, name: manifest.name, source: 'saved copy on this phone' }; }
  const wire = manifest.parts.reduce((s, p) => s + (p.encoding === 'base64' ? Math.ceil(p.bytes / 3) * 4 : p.bytes), 0);
  let wireGot = 0;
  const out = new Uint8Array(total);
  let got = 0, offset = 0;
  for (const part of manifest.parts) {
    const res = await fetch('model/' + part.file);
    if (!res.ok) throw new Error(part.file + ' HTTP ' + res.status);
    const reader = res.body.getReader();
    const chunks = []; let partGot = 0;
    const scale = part.encoding === 'base64' ? 3 / 4 : 1; // progress in decoded bytes
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (part.encoding === 'base64') chunks.push(value); else out.set(value, offset + partGot);
      partGot += value.length; wireGot += value.length;
      onProgress(Math.min(1, (got + partGot * scale) / total), wireGot, wire);
    }
    if (part.encoding === 'base64') {
      const text = new TextDecoder().decode(chunks.length === 1 ? chunks[0] : concat(chunks, partGot));
      chunks.length = 0;
      const bytes = fromBase64(text);
      if (bytes.length !== part.bytes) throw new Error(part.file + ' decoded to ' + bytes.length + ' bytes');
      out.set(bytes, offset);
    }
    offset += part.bytes; got += part.bytes;
  }
  let check = 'not checked';
  try {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out));
    const hexd = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hexd === manifest.sha256 ? 'matches the frozen file' : 'DOES NOT MATCH (' + hexd.slice(0, 12) + ')';
  } catch { check = 'could not be checked on this browser'; }
  if (check === 'matches the frozen file') {
    try { await (await caches.open(CACHE)).put('model/' + manifest.sha256, new Response(out.slice())); } catch {}
  }
  return { bytes: out, check, total, name: manifest.name, source: 'downloaded' };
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

// ---------- the run ----------
export async function run(createAdapter) {
  if (window.__planetRunning) return; // the page may try more than one way to start this code
  window.__planetRunning = true;
  const canvas = $('scene');
  const status = $('status'), bar = $('bar');
  status.textContent = 'Downloading the doll…';
  mark('downloadStart');
  const mb = n => (n / 1e6).toFixed(1);
  let lastProgress = performance.now(), lastText = '';
  const stallWatch = setInterval(() => {
    if (performance.now() - lastProgress > 20000) status.textContent = lastText + ' (no data for ' + Math.round((performance.now() - lastProgress) / 1000) + ' s; the connection may have stalled)';
  }, 2000);
  const model = await fetchModel((p, got, wire) => {
    lastProgress = performance.now();
    bar.style.width = (p * 100).toFixed(1) + '%';
    lastText = 'Downloading the doll… ' + Math.round(p * 100) + '% (' + mb(got) + ' of ' + mb(wire) + ' MB)';
    status.textContent = lastText;
  }).finally(() => clearInterval(stallWatch));
  mark('downloadEnd');
  const zeroed = walkInPlace(model.bytes);
  status.textContent = 'Starting the engine…';
  mark('engineStart');
  const A = await createAdapter(canvas);
  $('engine').textContent = A.name + ' ' + A.version;
  A.addStatic(buildPlanet(), 'planet');
  A.addStatic(buildDecor(), 'decor');
  mark('worldReady');
  status.textContent = 'Preparing the doll…';
  const doll = await A.loadDoll(model.bytes);
  mark('dollReady');

  // state
  const w = createWalker();
  const cam = { heading: w.f, distance: 4.2, pitch: 0.38, lift: 1.0 };
  const views = { wander: { distance: 4.2, pitch: 0.38, lift: 1.0 }, closer: { distance: 2.3, pitch: 0.08, lift: 1.15 }, planet: { distance: 26, pitch: 1.05, lift: 0 } };
  let view = 'wander', clip = '', waveUntil = 0, time = 0;
  const input = { x: 0, y: 0 }, keys = new Set();
  const frames = []; let test = null, firstFrame = true, fpsAcc = [], fpsShown = 0;

  function setClip(name, rate = 1) { if (clip === name) return; clip = name; A.play(name, rate); }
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

    // movement input: joystick, keys or the timed test
    let ix = input.x, iy = input.y;
    if (keys.size) { ix = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')); iy = (keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown')); }
    let mag = Math.min(1, Math.hypot(ix, iy)), dir = null;
    if (test?.walking) { mag = 1; dir = tangent(test.goal, w.n); }
    else if (mag > 0.15) { const h = tangent(cam.heading, w.n), right = v.cross(h, w.n); dir = v.norm(v.add(v.mul(h, iy), v.mul(right, ix))); }
    if (dir) {
      if (view === 'closer') setView('wander');
      turnToward(w, dir, dt * 7);
      walk(w, w.f, WALK_SPEED * mag * dt);
      cam.heading = tangent(cam.heading, w.n);
      // ease the camera round behind the doll while walking
      const behind = Math.atan2(v.dot(v.cross(tangent(cam.heading, w.n), w.f), w.n), v.dot(tangent(cam.heading, w.n), w.f));
      cam.heading = rotate(tangent(cam.heading, w.n), w.n, behind * Math.min(1, dt * 0.9 * mag));
      waveUntil = 0;
      setClip('Walk', WALK_RATE * Math.max(0.5, mag));
    } else if (time >= waveUntil) setClip('Idle');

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

  const touches = new Map(); let pinch = 0;
  canvas.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!touches.has(e.pointerId)) return;
    const [px, py] = touches.get(e.pointerId); touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 1) {
      cam.heading = rotate(tangent(cam.heading, w.n), w.n, (e.clientX - px) * 0.008);
      views[view].pitch = Math.max(0.02, Math.min(view === 'planet' ? 1.5 : 1.25, views[view].pitch + (e.clientY - py) * 0.005));
    } else if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) { const lim = view === 'planet' ? [12, 40] : [1.2, 9]; views[view].distance = Math.max(lim[0], Math.min(lim[1], views[view].distance * pinch / d)); }
      pinch = d;
    }
  });
  const end = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; };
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
      'Where Stars Hatch · planet doll test',
      'Engine: ' + A.name + ' ' + A.version + ' · build ' + BUILD_ID,
      'Device: ' + navigator.userAgent,
      'Screen: ' + innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '× · drawing ' + s.width + ' × ' + s.height,
      'Doll file: ' + model.name + ', ' + (model.total / 1048576).toFixed(1) + ' MB, ' + model.source + ', ' + model.check + (zeroed ? ', walk set to walk in place' : ''),
      'Download: ' + f(T.downloadEnd - T.downloadStart) + ' ms',
      'Engine start to world built: ' + f(T.worldReady - T.engineStart) + ' ms',
      'Doll prepared in engine: ' + f(T.dollReady - T.worldReady) + ' ms',
      'Page open to first picture: ' + f(T.firstFrame) + ' ms',
      'Draw calls per frame: ' + (s.drawCalls ?? 'n/a'),
      r ? '30-second test: ' + r.frames + ' frames, average ' + r.fps.toFixed(1) + ' fps, typical frame ' + r.median.toFixed(1) + ' ms, slowest 5% ' + r.p95.toFixed(1) + ' ms, worst ' + r.worst.toFixed(1) + ' ms, ' + (r.slow * 100).toFixed(1) + '% of frames slower than 30 fps'
        : '30-second test: not run yet',
      'Errors: ' + (errors.length ? errors.join(' | ') : 'none'),
    ];
    $('report').textContent = lines.join('\n');
    $('results').hidden = false;
  }

  A.start(step);
  status.textContent = 'Ready';
  window.__planetTest = { T, frames, stats: () => A.stats(), startTest, setView, wave, input, showResults, lastTest: () => lastTest, w };
}
