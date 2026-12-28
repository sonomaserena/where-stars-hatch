// How Mrs. Birdsong's face and hands act (CH-02 expressions sheet; Volume I). What to do and when, as plain numbers:
// render/acting.js moves her with them. Engine-independent.
import { smooth } from './math.js';

// the seven faces on the sheet. up/down/worry/flat are brows, half/mend/laugh are lids, side/up are where she looks.
// pitch, yaw and roll are degrees of the head
export const FACES = {
  neutral: {},
  glad: { browUp: 0.4, wide: 0.8, roll: 5 },
  doubt: { browUpL: 1, browDownR: 0.6, browWorryR: 0.6, half: 1, side: 1, level: 1, yaw: 7, roll: 3 },
  interrupt: { browUp: 0.75, browWorry: 0.4, open: 1, yaw: 3 },
  finish: { browDown: 0.3, browFlat: 0.8, half: 0.75, level: 1 },
  mend: { browFlat: 0.5, browWorry: 0.5, mend: 1, small: 1, pitch: 13, yaw: 9 },
  laugh: { browUp: 0.8, laugh: 1, wide: 1, roll: -3 },
  // the Angler's (CH-01): glad of the company, and bothered by a cardigan button. His clips already turn his head
  room: { browUp: 0.4, wide: 0.8 },
  snag: { browWorry: 1, level: 1 },
  // the Gardener's (CH-17), by the names on their sheet. rose: a warmer blush. A minus `up` looks down, a minus `side` looks to their right
  gPleased: { laugh: 1, browUp: 0.35, wide: 0.55, rose: 0.3, roll: -4 },
  gWrong: { browWorry: 0.95, browDown: 0.15, side: 0.9, frown: 1, yaw: 9, roll: -5, pitch: 2 },
  gRather: { browUpL: 0.55, browWorry: 0.25, side: 0.75, smirk: 1, yaw: 7, roll: 4 },
  gShy: { browWorry: 0.85, up: -0.8, side: 0.55, small: 0.8, rose: 1, pitch: 9, yaw: 10, roll: -8 },
  gColour: { browUp: 0.25, up: -0.85, side: 0.7, grin: 0.42, rose: 0.25, pitch: 9, yaw: 9, roll: -7 },
  gCome: { browUp: 0.85, wide: 1, up: 0.3, rose: 0.3, pitch: -2, roll: 4 },
  gDoubt: { browWorry: 1, side: 0.6, frown: 1, yaw: 5, roll: -4 },
  gAgain: { browUpL: 0.6, browWorry: 0.3, side: -0.6, up: -0.35, open: 0.8, roll: 3 },
  gDelight: { laugh: 1, browUp: 0.7, grin: 1, rose: 0.45, roll: -3 },
  gWelcome: { laugh: 1, browUp: 0.3, wide: 0.7, rose: 0.3, roll: 3 },
  gFlustered: { browWorry: 0.6, mend: 1, small: 0.7, rose: 1, pitch: 12, yaw: 7, roll: -6 },
  // the ones their sheet draws with a whole pose. The movement already turns their head
  gKneel: { up: -1, small: 0.3 }, gConsider: { up: -0.8, small: 0.4 }, gAngle: { side: 0.5, up: -0.4, browUp: 0.2 }, gCuff: { mend: 0.9, small: 0.5 }, gRest: { rest: 1, small: 0.6 },
  // Juniper's (CH-20), by the names on their sheet: experiments/lookdev-room/juniper/faces.js, in this file's words. oh: a small round mouth
  jHello: { browUp: 0.9, wide: 0.4, grin: 0.9, rose: 0.3, yaw: 5, roll: 4 },
  jTwentyFour: { browWorry: 0.9, mend: 0.85, up: -0.5, frown: 1, pitch: 5, yaw: 4 },
  jWhere: { browUp: 0.7, browWorry: 0.35, side: 0.7, up: 0.25, oh: 1, yaw: 10, roll: 6 },
  jButton: { mend: 0.8, side: 1, browUpL: 0.35, browDownR: 0.2, smirk: 1, yaw: 8, roll: 4 },
  jRemembered: { browWorry: 0.65, browUp: 0.8, grin: 0.42, rose: 0.5, side: 0.3, yaw: 9, roll: 3 },
  jSmall: { small: 0.35, side: 0.3, browUp: 0.2, yaw: 4, roll: 3 },
  jUnsure: { mend: 0.8, side: 0.9, browUpL: 0.8, browDownR: 0.7, browFlatR: 0.5, frown: 0.9, yaw: 7 },
  jDelight: { laugh: 1, browUp: 0.45, small: 0.15, rose: 0.4, roll: 3 },
  jListening: { browUp: 0.3, wide: 0.1, side: 0.2, yaw: 5, roll: 2 },
  // with a whole pose, which already turns their head
  jWave: { grin: 0.85, browUp: 0.8, rose: 0.3 }, jSilently: { rest: 1, browUp: 0.45, oh: 0.7 }, jCount: { oh: 0.85, browWorry: 0.5, browUp: 0.5, side: 0.5, up: 0.3 }, jPockets: { up: -1, small: 0.1 }, jBranches: { up: 1, side: 0.7, browUp: 0.5, small: 0.2 },
  // yours (CH-10), by the names on the sheet. Its small round mouth is `open`, the nearest your face has
  pCurious: { browUpL: 1, browWorryR: 0.9, side: 0.9, up: 0.3, smirk: 0.6, yaw: 8, roll: -8 },
  pDelighted: { laugh: 1, browUp: 0.7, wide: 0.7 },
  pWorried: { browWorry: 1, browUp: 0.25, frown: 1, pitch: 3 },
  pSleepy: { mend: 0.7, browUp: 0.6, browWorry: 0.6, up: -0.5, level: 1, pitch: 7 },
  pSurprised: { browUp: 1, open: 1, ah: 1, pitch: -3 },
  pContent: { half: 0.6, browUp: 0.7, side: 0.5, wide: 0.5, roll: 3 },
  jApple: { grin: 0.6, browUp: 0.8, browWorry: 0.3 }, jPencil: { browWorry: 0.9, browUp: 0.4, side: -0.6, up: 0.4, small: 0.3, rose: 0.6 }, jWalk: { wide: 0.4, browUp: 0.2 },
};

// 0 before a, 1 from b, eased between
const ramp = (t, a, b) => smooth(Math.max(0, Math.min(1, (t - a) / (b - a))));
const between = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

// the gestures. `face(t)` names the face at t seconds; `hands(t)` says what the rest does:
// point: left arm up. finger: out of the fist. curl: 0 straight to 3 folded. fix: both hands to the cuff. cuff: turned back. lens: glasses down her nose
export const GESTURES = {
  // up quickly, held, then away
  interrupt: { seconds: 3.2, face: t => (t < 2.3 ? 'interrupt' : 'neutral'), hands: t => ({ point: between(t, 0, 0.32, 2.4, 3.1), finger: between(t, 0.05, 0.25, 2.3, 2.6), curl: 3 * (1 - between(t, 0.08, 0.34, 2.1, 2.5)) }) },
  // the same finger, and then she lets you finish: it folds back down slowly (Volume I)
  letFinish: { seconds: 5.6, face: t => (t < 1.5 ? 'interrupt' : t < 5 ? 'finish' : 'neutral'), hands: t => ({ point: between(t, 0, 0.32, 4, 5.2), finger: between(t, 0.05, 0.25, 3.7, 4.2), curl: 3 * (1 - between(t, 0.08, 0.34, 1.6, 3.7)) }) },
  // one finger for a thought worth having
  thought: { seconds: 3.4, face: () => 'glad', hands: t => ({ point: between(t, 0.2, 0.7, 2.5, 3.3), finger: between(t, 0.3, 0.55, 2.4, 2.8), curl: 3 * (1 - between(t, 0.32, 0.7, 2.1, 2.7)) }) },
  // she turns the cuff over to look at the repair, and turns it back
  mend: { seconds: 6.4, face: t => (t > 0.3 && t < 5.4 ? 'mend' : 'neutral'), hands: t => ({ fix: between(t, 0, 0.8, 5.4, 6.3), cuff: between(t, 0.7, 1.4, 4.7, 5.3) }) },
  // head down a little, eyes up over the rims
  listen: { seconds: 6, face: () => 'neutral', hands: t => ({ lens: between(t, 0, 0.6, 5.2, 6) }) },
  // reading to herself, doing the voices
  aloud: { seconds: 5.5, face: t => (t > 3.6 && t < 4.8 ? 'doubt' : 'neutral'), hands: () => ({}), talks: true },
};

const PAIRS = { browUp: 1, browDown: 1, browWorry: 1, browFlat: 1 };
// everything render/acting.js needs for this moment. act: { face, gesture, t, talk } (talk: seconds of speech left).
// lively: false when motion is reduced: the faces still change, the hands stay in her lap (Volume I)
export function pose({ face = 'neutral', gesture = null, t = 0, talk = 0 } = {}, { lively = true, cuffOut = false, atScope = false } = {}) {
  const g = lively && GESTURES[gesture], still = !g && GESTURES[gesture] ? GESTURES[gesture].face(1) : face;
  const out = { point: 0, finger: 0, curl: 3, fix: 0, cuff: 0, lens: 0, open: 0, ah: 0, pitch: 0, yaw: 0, roll: 0, ...(g ? g.hands(t) : {}) };
  for (const [k, v] of Object.entries(FACES[g ? g.face(t) : still] || {})) if (PAIRS[k]) { out[k + 'L'] = v; out[k + 'R'] = v; } else out[k] = v;
  if (cuffOut) out.cuff = 1;
  out.knob = atScope && lively ? 1 : 0;   // one hand up at the brass while she finds something in the telescope
  out.pitch += 11.5 * out.lens; if (out.lens) out.up = Math.max(out.up || 0, out.lens);
  // small mouth shapes while she speaks, with rests between words
  if (lively && (talk > 0 || g && g.talks && t < 5)) { const w = Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3 + 1) * 0.6; out.open = Math.max(out.open, Math.min(1, Math.max(0, w))); }
  return out;
}
// how long a face stays after a line of this many letters
export const faceTime = text => Math.max(3, Math.min(8, text.length * 0.06));
