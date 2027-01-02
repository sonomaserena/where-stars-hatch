// The clouds over the two of you while you're lying in the grass (2.15). Tufts of wool, painted once each and then only moved, behind the garden
// like the stars are. Five of them come over in the shape of something, each in time for you to point at it (core/resting.js, core/content.js).
import { TURNS } from '../core/resting.js';
import { rng, smooth } from '../core/math.js';

// circles, [across, down, how big], about the middle
export const SHAPES = {
  teapot: [[-.16, .04, .34], [.14, .04, .34], [0, -.06, .36], [0, .16, .32], [-.50, .02, .12], [-.62, -.10, .10], [-.73, -.22, .08], [.46, -.18, .09], [.60, -.12, .09], [.66, .02, .09], [.58, .15, .09], [.45, .22, .09], [0, -.44, .13], [0, -.60, .08]],
  snail: [[.12, -.10, .34], [.26, -.02, .26], [-.02, -.02, .26], [-.56, .24, .13], [-.34, .28, .14], [-.1, .30, .14], [.16, .30, .14], [.42, .30, .11], [.62, .33, .07], [-.64, .08, .14], [-.74, -.12, .05], [-.78, -.22, .06], [-.58, -.13, .05], [-.57, -.24, .06]],
  boat: [[-.56, .12, .09], [-.42, .20, .13], [-.20, .25, .15], [.04, .26, .16], [.28, .24, .15], [.48, .18, .12], [.62, .10, .08], [.02, -.02, .11], [.18, -.02, .12], [.32, .0, .08], [.06, -.20, .11], [.18, -.18, .08], [.03, -.36, .09], [.02, -.50, .06]],
  whale: [[-.30, .08, .27], [-.08, .06, .30], [.16, .08, .26], [.38, .05, .18], [.54, -.04, .12], [.64, -.16, .10], [.54, -.30, .09], [.78, -.28, .09], [-.24, -.36, .05], [-.36, -.48, .07], [-.24, -.50, .05], [-.12, -.48, .07]],
  hare: [[.14, .12, .29], [.34, .16, .22], [-.06, .14, .22], [-.34, -.02, .19], [-.48, .04, .10], [-.24, -.24, .08], [-.18, -.38, .08], [-.12, -.51, .07], [-.40, -.24, .08], [-.38, -.39, .08], [-.35, -.53, .07], [.60, .08, .10], [-.22, .32, .09]],
};
export const ORDER = ['teapot', 'snail', 'boat', 'whale', 'hare'];
const puffs = r => { const n = 5 + Math.floor(r() * 4); return Array.from({ length: n }, (_, i) => { const u = (i + .5) / n * 2 - 1; return [u * .68 + (r() - .5) * .1, .10 - (1 - u * u) * (.08 + r() * .14), .13 + (1 - u * u) * (.13 + r() * .09)]; }).concat([[-.3, .14, .16], [0, .16, .18], [.3, .14, .16]]); };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k)), css = (c, a = 1) => `rgba(${c.join()},${a})`;
/** One cloud, as a picture `w` across */
function paint(circles, w, [light, shade], seed) {
  const el = document.createElement('canvas'), c = el.getContext('2d'), r = rng(seed), h = Math.round(w * .78); el.width = w; el.height = h; if (!c) return el;
  const X = x => w / 2 + x * w * .46, Y = y => h * .56 + y * w * .46, S = q => q * w * .46;
  for (const [x, y, q] of circles) { const g = c.createRadialGradient(X(x), Y(y), S(q) * .55, X(x), Y(y), S(q) * 1.16); g.addColorStop(0, css(light)); g.addColorStop(.62, css(light, .92)); g.addColorStop(1, css(light, 0)); c.fillStyle = g; c.beginPath(); c.arc(X(x), Y(y), S(q) * 1.16, 0, 7); c.fill(); }
  // each tuft in its own soft shadow underneath, so the shape holds together as wool and not as one flat patch
  c.globalCompositeOperation = 'source-atop';
  for (const [x, y, q] of circles) { const g = c.createRadialGradient(X(x) - S(q) * .2, Y(y) - S(q) * .34, S(q) * .3, X(x), Y(y), S(q) * 1.14); g.addColorStop(0, css(light, .7)); g.addColorStop(.6, css(light, .1)); g.addColorStop(.84, css(shade, .15)); g.addColorStop(1, css(shade, 0)); c.fillStyle = g; c.beginPath(); c.arc(X(x), Y(y), S(q) * 1.14, 0, 7); c.fill(); }
  const low = c.createLinearGradient(0, h * .35, 0, h * .95); low.addColorStop(0, css(shade, 0)); low.addColorStop(1, css(shade, .62)); c.fillStyle = low; c.fillRect(0, 0, w, h);
  // and the fibres, a few of them straying out past the edge
  c.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) { c.globalCompositeOperation = pass ? 'source-over' : 'source-atop'; for (const [x, y, q] of circles) for (let i = 0, n = Math.round(S(q) * (pass ? .35 : 1.5)); i < n; i++) { const a = r() * 6.283, d = S(q) * (pass ? .96 + r() * .1 : Math.sqrt(r())), px = X(x) + Math.cos(a) * d, py = Y(y) + Math.sin(a) * d, t = a + 1.57 + (r() - .5) * 1.6, l = S(q) * (.12 + r() * .24); c.strokeStyle = css(r() < .5 ? light : mix(light, shade, .6), pass ? .34 : .4); c.lineWidth = Math.max(.7, w / 330); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(t) * l * .5 + (r() - .5) * l * .5, py + Math.sin(t) * l * .5, px + Math.cos(t) * l, py + Math.sin(t) * l); c.stroke(); } }
  return el;
}

/** canvas: behind the garden. Gives update(rest, sky, dt, still): rest is the frame's, or null */
export function cloudsOver(canvas) {
  let amount = 0, time = 0, drawn = '', soft = [], shaped = [], last = 0, seen = { turn: 0, tilt: 0, t: 0 };
  const drift = Array.from({ length: 6 }, (_, i) => { const r = rng(71 + i * 13); return { x: i / 6 + r() * .06, y: [.10, .25, .05, .31, .17, .37][i], size: .40 + r() * .26, speed: .0052 + r() * .0035, puffs: puffs(r), seed: 9 + i }; });
  return function update(rest, sky, dt, still) {
    amount = Math.max(0, Math.min(1, amount + (rest?.k ? dt / 2.4 : -dt / 1.2))); canvas.hidden = amount <= 0; if (amount <= 0) { drawn = ''; soft = []; shaped = []; time = 0; return; }
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (rest) seen = rest; time += dt; last += dt; if (last < 1 / 32 && drawn) return; last = 0;
    const ratio = Math.min(2, devicePixelRatio || 1), W = Math.round(w * ratio), H = Math.round(h * ratio), night = Math.round(sky.stars * 5) / 5, hue = sky.sky[2], key = [W, H, night, rgb(hue).map(x => x >> 4)].join();
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const wide = Math.min(W, H * .8), c = canvas.getContext('2d'); if (!c) return;
    if (key !== drawn) { drawn = key; const light = mix(mix([255, 252, 244], rgb(hue), .16), rgb(sky.sky[1]), night * .72), shade = mix(rgb(sky.sky[1]), rgb(sky.sky[0]), .25 + night * .5), tint = [light, shade]; soft = drift.map(d => paint(d.puffs, Math.round(wide * d.size), tint, d.seed)); shaped = ORDER.map((n, i) => paint(SHAPES[n], Math.round(wide * .5), tint, 40 + i)); }
    c.clearRect(0, 0, W, H); const pan = seen.turn * W * .9, lower = seen.tilt * H * .34, go = still ? 0 : time, alpha = smooth(amount) * (1 - night * .55), span = W + wide * .9;
    drift.forEach((d, i) => { const im = soft[i], near = .6 + d.size, x = (((d.x + go * d.speed) * span + pan * near) % span + span) % span - wide * .45; c.globalAlpha = alpha * (.72 + .2 * (i % 2)); c.drawImage(im, x - im.width / 2, d.y * H - im.height / 2 + lower * near); });
    // the one worth pointing at, over your heads as your hand goes up. By night there are only stars
    if (night < .5) ORDER.forEach((n, i) => { const at = seen.t - (TURNS.first + i * TURNS.every), a = smooth((at + 4) / 3) * smooth((8 - at) / 3); if (a <= 0) return; const im = shaped[i]; c.globalAlpha = alpha * a; c.drawImage(im, W * (.5 + (still ? 0 : at * .006)) + pan * 1.1 - im.width / 2, H * .19 + lower * 1.1 - im.height / 2); });
    c.globalAlpha = 1;
  };
}
