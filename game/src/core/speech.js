// The speech card (D-089, design 10, "Talking, with their face still in view"): how a thought becomes pages of two short
// lines, who is being talked to, and which side the camera goes. The card itself is in src/app/speech.js. Engine-free.
import { v, tangent, rotate, signedAngle } from './math.js';
import { RADIUS } from './world.js';

const surface = (n, h = 0) => v.mul(n, RADIUS + h);
const words = s => s.trim().split(/\s+/).filter(Boolean);
export const sentences = text => text.match(/[^.?!]+[.?!]+[”’"]?|[^.?!]+$/g)?.map(s => s.trim()).filter(Boolean) || [];

// fits(text): does it go in two lines? Whole sentences stay together while they fit. One that doesn't is turned at a comma
// if there's a good one, and never leaves a word or two alone on the last page. `beat` is the last sentence begun by then.
export function pagesOf(text, fits) {
  const out = [];
  sentences(text).forEach((s, i) => {
    const last = out[out.length - 1];
    if (last && fits(last.text + ' ' + s)) { last.text += ' ' + s; last.beat = i; return; }
    let rest = words(s);
    while (rest.length) {
      let n = rest.length;
      while (n > 1 && !fits(rest.slice(0, n).join(' '))) n--;
      if (n < rest.length) {
        if (rest.length - n < 3 && n > 5) n = rest.length - 3;
        for (let k = n; k >= Math.max(3, n * 0.45); k--) if (/[,;:]$/.test(rest[k - 1])) { n = k; break; }
      }
      out.push({ text: rest.slice(0, n).join(' '), beat: i });
      rest = rest.slice(n);
    }
  });
  return out;
}
// the page to go back to when the words change size: the one that holds the same place in the line
export function pageAt(pages, letters) {
  let n = 0;
  for (let i = 0; i < pages.length; i++) { n += pages[i].text.length + 1; if (n > letters) return i; }
  return Math.max(0, pages.length - 1);
}

// Where to look from while someone talks: over your shoulder, more or less where they're looking, with you at the edge of the
// picture and never across their face. `who`: { n, f, eye, turns } with eye the height of their eyes and turns how far they
// look round at you (0 to 1); `you`: where you stand. `clear(n)`: how much room there is at a place, for posts and
// telescope legs. Settled once, when they begin.
export const TALK = { far: 3.8, up: 0.42, low: 0.5, widest: 1.2, step: 0.1 };
const from = (who, s, far) => v.norm(rotate(who.n, v.cross(who.n, rotate(who.f, who.n, s)), far / RADIUS));
const gap = (a, b) => v.len(v.sub(a, b)) * RADIUS;
// how the picture falls from a side: how far apart you and they are across it, and how much air there is between your
// outline and their face (below zero, you're covering them)
export function twoShot(who, you, s, far = TALK.far) {
  const eye = from(who, s, far), to = tangent(v.sub(who.n, eye), eye), a = signedAngle(to, tangent(v.sub(you, eye), eye), eye), near = gap(you, eye), theirs = gap(who.n, eye);
  return { eye, apart: Math.abs(a), air: near < theirs + 0.1 ? Math.abs(a) - 0.36 / Math.max(0.4, near) - 0.24 / theirs : 9 };
}
export function talkSide(who, you, { clear = () => 9, far = TALK.far } = {}) {
  const round = signedAngle(who.f, tangent(v.sub(you, who.n), who.n), who.n), gaze = Math.max(-0.5, Math.min(0.5, round)) * (who.turns ?? 1);
  let best = 0, most = -Infinity;
  for (let s = -TALK.widest; s <= TALK.widest + 1e-6; s += TALK.step) {
    const { eye, apart, air } = twoShot(who, you, s, far);
    const score = -Math.abs(s - gaze) - Math.max(0, -air) * 14 - Math.max(0, apart - 0.36) * 4 - Math.max(0, 0.7 - clear(eye)) * 4;
    if (score > most) { most = score; best = s; }
  }
  return best;
}
export function talkPose(who, side, you, far = TALK.far) {
  const eye = from(who, side, far), across = v.cross(tangent(v.sub(who.n, eye), who.n), who.n);
  const over = Math.max(-0.3, Math.min(0.3, v.dot(v.sub(you, who.n), across) * RADIUS * 0.45));
  // aimed below their eyes, so the face sits in the upper half and the card lies under it, and a little toward you
  return { pos: surface(eye, who.eye + TALK.up), target: v.add(surface(who.n, who.eye - TALK.low), v.mul(across, over)), up: who.n };
}
