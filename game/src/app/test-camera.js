import { v, tangent, rotate } from '../core/math.js';
import { COTTAGE_FRAME } from '../core/world.js';
import { PLAN } from '../core/cottagePlan.js';

// A real garden camera, with a little space below the subject for the drawer.
// Never move the doll or the ordinary camera to take a closer look.
export function testCamera() {
  let view = 'Play', fixed, yaw = 0, pitch = 0, zoom = 1, rendered;
  const pointers = new Map();
  const gap = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x-b.x, a.y-b.y); };
  return {
    /** in front of the cottage door, which it can stay at with the panel shut */
    get door() { return view === 'Door'; },
    set(next, angle = 0) {
      fixed = next === 'Lock' && rendered ? structuredClone(rendered) : null;
      view = next; yaw = angle; pitch = 0; zoom = 1; pointers.clear();
    },
    bind(canvas) {
      for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) canvas.addEventListener(name, e => {
        if (view === 'Play') return;
        e.stopImmediatePropagation();
        if (name === 'pointerdown') { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e); return; }
        const prev = pointers.get(e.pointerId);
        if (!prev || name !== 'pointermove') { pointers.delete(e.pointerId); return; }
        const dist = pointers.size === 2 && gap();
        pointers.set(e.pointerId, e);
        if (view === 'Lock') return;
        if (dist) zoom = Math.max(0.45, Math.min(3, zoom * dist / Math.max(1, gap())));
        else {
          yaw -= (e.x - prev.x) * 0.013;
          pitch = Math.max(-0.6, Math.min(1.1, pitch + (e.y - prev.y) * 0.009));
        }
      }, true);
    },
    frame(base, f, parts, folk, aspect) {
      if (view === 'Play') return rendered = base;
      if (view === 'Lock') return rendered = fixed ||= structuredClone(base);
      if (view === 'Door') {
        const { o, u, f: out, r } = COTTAGE_FRAME, [x, y, z] = PLAN.spec.joints.hinge, at = (a, b, c) => v.add(o, v.add(v.mul(r, a), v.add(v.mul(u, b), v.mul(out, c))));
        const centre = at(x - 0.67, PLAN.up + y + (aspect < 1 ? 1.52 : 1.36), z), k = Math.max(-0.9, Math.min(0.9, yaw)), side = rotate(out, u, k), up = Math.max(0, Math.min(0.5, pitch + 0.06));
        return rendered = { pos: v.add(centre, v.mul(v.add(v.mul(side, Math.cos(up)), v.mul(u, Math.sin(up))), 2 * Math.max(0.6, Math.min(2.4, zoom)) * Math.max(1, 0.72 / aspect))), target: centre, up: u, fov: 50 };
      }
      const pet = view === 'Animal', who = view === 'Resident' ? (folk === 'bird' ? 'birdsong' : folk) : pet ? 'hatchling' : 'player';
      const subject = who === 'button' ? parts.buttonTrial : f[who], pos = subject?.pos;
      if (!pos || subject.hidden || subject.show === false) return rendered = base;
      const up = v.norm(pos), front = subject.quat ? tangent([
        2*(subject.quat[0]*subject.quat[2]+subject.quat[3]*subject.quat[1]),
        2*(subject.quat[1]*subject.quat[2]-subject.quat[3]*subject.quat[0]),
        1-2*(subject.quat[0]**2+subject.quat[1]**2)], up) : tangent(v.sub(base.pos, pos), up);
      const hand = view === 'Hand', hair = view === 'Hair', face = hair || view === 'Face';
      const node = (hand || face) && parts.player.entity?.findByName(hand ? 'Hand.R' : 'Head');
      const point = node && node.getPosition();
      const small = who === 'button' || who === 'frog';
      const anchor = point ? [point.x, point.y, point.z] : v.add(pos, v.mul(up, pet ? 0.35 : small ? 0.06 : 0.88));
      const centre = hair ? v.add(anchor, v.mul(up, 0.23)) : anchor;
      const distance = (view === 'Outfit' ? 2.85 : hair ? 1.95 : hand ? 1.16 : face ? 1.85 : pet ? 2.25 : small ? 1 : 3.75) * zoom * Math.max(1, (hair ? 1 : 0.53)/aspect);
      const side = rotate(front, up, yaw + (hand ? -0.38 : 0));
      const eye = v.add(centre, v.mul(v.add(v.mul(side, Math.cos(pitch + 0.12)), v.mul(up, Math.sin(pitch + 0.12))), distance));
      return rendered = { pos: eye, target: centre, up, fov: 50 };
    },
  };
}
