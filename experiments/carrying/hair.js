// Her hanging hair, worked out by the game's own sway, with the little one added to what it can lie against. (game/src/render/player-hair.js
// swayHair does the same without them. If this is approved, that is the one line to carry into the game: more solids.)
import { createSway, solidsFrom } from '../../game/src/core/hair-sway.js';
export function swayWith(pc, body, hair) {
  const bones = []; for (let i = 0, a; (a = hair.findByName(`Sway ${i} a`)); i++) bones.push(['a', 'b', 'c'].map(k => k === 'a' ? a : hair.findByName(`Sway ${i} ${k}`))); if (!bones.length) return null;
  const sum = (p, q) => p.map((x, i) => x + q[i]), at = e => { const p = e.getLocalPosition(); return [p.x, p.y, p.z]; }, head = body.findByName('Head'), v = new pc.Vec3(), q = new pc.Quat(), named = {};
  const sway = createSway(bones.map(([a, b, c]) => { const p = at(a), r = sum(p, at(b)); return { a: p, b: r, c: sum(r, at(c)) }; }));
  return (dt, still = false, more = []) => {
    const big = head.getWorldTransform().getScale(v).x, spot = (n, p) => { (named[n] ||= body.findByName(n)).getWorldTransform().transformPoint(v.set(p[0], p[1], p[2]), v); return [v.x / big, v.y / big, v.z / big]; }, r = head.getRotation(), quat = [r.x, r.y, r.z, r.w], u = body.up;
    sway.step(dt, { pos: spot('Head', [0, 0, 0]), quat }, [...solidsFrom(spot, quat, sway.long), ...more], { still, up: [u.x, u.y, u.z] }).forEach((turns, i) => turns.forEach((t, k) => bones[i][k].setLocalRotation(q.set(t[0], t[1], t[2], t[3]))));
  };
}
