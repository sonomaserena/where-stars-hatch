// D-102. Proximity belongs to the encounter, but a name is earned only
// when its stitched line fits on screen. Each resident has their own clock.
import { smooth } from '../core/math.js';

export function encounter() {
  let near = false, time = 0, showing = false, weight = 0;
  return (distance, dt, still, visible, known, remember) => {
    near = distance < (near ? 3.6 : 2.8);
    if (!near) { showing = false; time = 0; }
    if (near && visible) {
      if (!known && !showing) { showing = true; time = 0; remember(); }
      time += dt;
    }
    const look = near && (still || time < 5);
    weight = still ? Number(look) : Math.max(0, Math.min(1, weight + dt * (look ? 3 : -2)));
    const opacity = showing && visible ? still ? 1 : Math.min(1, Math.max(0, (4 - time) / .8)) : 0;
    if (time >= 4 && !still) showing = false;
    return { look: smooth(weight), opacity };
  };
}

export function introductions(root) {
  const style = document.createElement('style');
  style.textContent = `
    .resident-name{position:absolute;top:0;left:0;pointer-events:none;white-space:nowrap;
      font:bold 1rem Georgia,serif;color:#ffe292;background:#302334ed;padding:3px 9px;
      border-radius:9px;border-bottom:2px dashed #efbf60;opacity:0}
    #game:is(.talking,.spot,.indoors,.far,.clean,.photo) .resident-name,body.testing .resident-name{visibility:hidden}`;
  root.append(style);
  const labels = new Map();
  return (id, name, distance, dt, still, point, known, remember) => {
    if (!labels.has(id)) {
      const el = document.createElement('span');
      el.className = 'resident-name';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-atomic', 'true');
      root.append(el);
      labels.set(id, { el, step: encounter() });
    }
    const { el, step } = labels.get(id);
    const [x,y] = point || [-1,-1];
    const visible = x > .03 && x < .97 && y > .12 && y < .81;
    const { look, opacity } = step(distance, dt, still, visible, known, remember);
    const text = opacity ? name : '';
    if (el.textContent !== text) el.textContent = text;
    el.style.opacity = opacity;
    if (opacity) {
      const left = Math.max(6, Math.min(root.clientWidth - el.offsetWidth - 6, x * root.clientWidth - el.offsetWidth / 2));
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(y * root.clientHeight + 5) + 'px)';
    }
    return look;
  };
}
