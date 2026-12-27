// The orchard (design 3; D-023): the rows on the path home, dressed for the real season. Two things to
// do there, with nothing to finish: give a tree a shake and see what the season brings down (blossom,
// leaves, an apple, a glitter of frost), and take a stored apple from the basket to hand to your
// hatchling. Plain rules and numbers only; game.js moves the hatchling, the drawing layer shows frame().
import { v, tangent, basisQuat, quatAxis, quatMul } from './math.js';
import { RADIUS, ORCHARD, TREES, dist } from './world.js';
import { ORCHARD_TEXT, GROWTH } from './content.js';

const O = ORCHARD;
const surface = (n, h = 0) => v.mul(n, RADIUS + h);
const along = (n, dir, m) => v.norm(v.add(n, v.mul(dir, m / RADIUS)));
const APPLE_R = 0.1, DROPS_PER_EVENING = 3, FALLS = 18, SWAY_TIME = 1.8;

export function createOrchard({ garden, visit, emit, rand, season }) {
  const mem = garden.orchard || (garden.orchard = { shakes: 0, apples: 0, shared: 0, lines: {} });
  const T = ORCHARD_TEXT, trunks = O.trees.map(([x, z]) => O.at(x, z));
  const basketN = O.at(O.basket[0], O.basket[1]);
  const st = { falls: [], apples: [], held: false, gift: null, drops: 0, shakes: 0, given: 0, chirpT: 4 };
  const caption = (text, delay) => emit('caption', { text, delay });
  // each set of lines in turn, kept with the garden, never the same one twice running
  const line = (key, list) => { const i = (mem.lines[key] || 0) % list.length; mem.lines[key] = i + 1; return list[i]; };

  // where you stand to shake tree i: a step from the trunk toward the path
  const shakeSpot = i => { const [x, z] = O.trees[i]; return O.at(x - Math.sign(x) * O.shake, z); };
  const basketSpot = () => O.at(O.basket[0] + 0.55, O.basket[1]);

  function shake(i) {
    st.shakes++; mem.shakes++; st.shook = { i, age: 0 };
    emit('sound', { name: 'rustle' });
    const n = trunks[i], up = n, f = O.frame.f, r = v.cross(up, f), crown = O.treeInfo?.[i]?.crown ?? 1.55;
    const kind = season === 'spring' ? 'petal' : season === 'winter' ? 'frost' : 'leaf';
    for (let k = 0; k < FALLS; k++) {
      const a = rand() * 6.28, rr = 0.6 + rand() * 0.8;   // from the crown's rim and underside, where you can see them
      const p = v.add(surface(n, crown - 0.45 + rand() * 0.35), v.add(v.mul(r, Math.cos(a) * rr), v.mul(f, Math.sin(a) * rr)));
      st.falls.push({ p, vx: (rand() - 0.5) * 0.3, vz: (rand() - 0.5) * 0.3, fall: kind === 'frost' ? 0.35 + rand() * 0.2 : 0.45 + rand() * 0.35,
        life: kind === 'frost' ? 1.8 : 2.6, age: -rand() * 0.25, spin: rand() * 6.28, kind });
    }
    while (st.falls.length > FALLS * 2) st.falls.shift();
    let text;
    if (season === 'autumn') {
      if (st.drops < DROPS_PER_EVENING) {
        st.drops++;
        // an apple lets go from the side nearest the path and rolls toward it
        const toPath = tangent(v.sub(shakeSpot(i), n), n), start = along(n, toPath, 0.55 + rand() * 0.3);
        st.apples.push({ n: start, lift: crown - 0.3, vlift: 0, dir: v.norm(v.add(toPath, v.mul(v.cross(n, toPath), (rand() - 0.5) * 0.8))), speed: 0, turn: 0, state: 'falling', sniffed: false, bounced: false });
        text = line('autumn', T.shake.autumn);
      } else text = T.autumnKept;
    } else text = line(season, T.shake[season]);
    caption(text);
    emit('save');
  }
  // one that comes off by itself and rolls away along dir (juniper.js). Never more than the garden draws
  function letGo(n, dir) { if (st.apples.length > 3) st.apples.splice(st.apples.findIndex(a => a.state === 'resting'), 1); st.apples.push({ n, lift: 1.2, vlift: 0, dir, speed: 0, turn: 0, state: 'falling', sniffed: false, bounced: false }); }
  function takeApple(fromGround = null) {
    if (st.held) return;
    if (fromGround) { st.apples.splice(st.apples.indexOf(fromGround), 1); caption(T.pickUp); }
    else { mem.apples++; caption(season === 'winter' ? T.basket.winter : line('basket', T.basket.take)); }
    st.held = true;
    emit('sound', { name: 'tap' });
    emit('save');
  }
  // hand it over: it goes down on the grass in front of the hatchling, which settles to it. A budling
  // carries it about instead (design 5), until it's set down to be eaten (putDown).
  function give(hatchN, playerN, carry = false) {
    if (!st.held) return false;
    st.held = false; st.given++; mem.shared++;
    if (carry) {
      st.carried = true;
      caption(line('carry', GROWTH.carry));
      emit('sound', { name: 'trill' });
      emit('save');
      return 'carry';
    }
    const toPlayer = tangent(v.sub(playerN, hatchN), hatchN);
    const n = along(hatchN, toPlayer, 0.22);
    st.gift = { n, stand: hatchN, bite: 0, bites: 0, said: false, dir: toPlayer };
    caption(mem.shared === 1 ? T.give.first : line('give', T.give.again));
    emit('sound', { name: 'trill' });
    emit('save');
    return true;
  }
  // the budling sets down what it carried in front of you and eats it
  function putDown(hatchN, playerN) {
    if (!st.carried) return false;
    st.carried = false;
    const toPlayer = tangent(v.sub(playerN, hatchN), hatchN);
    st.gift = { n: along(hatchN, toPlayer, 0.26), stand: hatchN, bite: 0, bites: 0, said: false, dir: toPlayer };
    caption(GROWTH.carryDown);
    return true;
  }
  // a budling picks a windfall up to bring it to you, and hands it over if your hands are free
  function pickUp(a) {
    const k = st.apples.indexOf(a);
    if (k < 0 || st.carried || st.fetched) return false;
    st.apples.splice(k, 1); st.fetched = true;
    caption(GROWTH.fetch);
    emit('sound', { name: 'tap' });
    return true;
  }
  function handOver(hatchN, playerN) {
    if (!st.fetched) return false;
    st.fetched = false;
    if (!st.held) { st.held = true; caption(GROWTH.fetchGiven); emit('sound', { name: 'tap' }); emit('save'); return true; }
    st.carried = true; return putDown(hatchN, playerN);   // your hands are full: it has this one itself
  }
  // what the hatchling is drawn to: the apple it's been given, or a windfall it hasn't sniffed yet
  function wanted(playerN) {
    if (st.carried || st.fetched) return null;   // its mouth is full
    if (st.gift) return { n: st.gift.n, stand: st.gift.stand, gift: true };
    const a = st.apples.find(x => x.state === 'resting' && !x.sniffed && dist(x.n, playerN) < 4);
    if (!a) return null;
    const away = tangent(v.sub(playerN, a.n), a.n);
    return { n: a.n, stand: along(a.n, away, 0.24), apple: a };
  }
  // the hatchling is beside it: sniff a windfall, or eat the gift in three small bites
  function attend(w, dt) {
    if (w.apple) {
      w.apple.sniffT = (w.apple.sniffT || 0) + dt;
      if (!w.apple.saidSniff) { w.apple.saidSniff = true; caption(T.sniff); }
      if (w.apple.sniffT > 2.2) w.apple.sniffed = true;
      return w.apple.sniffT % 0.7 < dt;   // a little nose-bob now and then
    }
    const g = st.gift;
    g.bite += dt;
    if (g.bite > 1.4) {
      g.bite = 0; g.bites++;
      emit('sound', { name: 'nibble' });
      if (g.bites >= 3) { st.gift = null; caption(T.give.done, 0.6); }
      return true;
    }
    return false;
  }

  function update(dt, { playerN, hour, near }) {
    if (st.shook) { st.shook.age += dt; if (st.shook.age > SWAY_TIME) st.shook.done = true; }
    for (let i = st.falls.length - 1; i >= 0; i--) {
      const q = st.falls[i];
      q.age += dt;
      if (q.age < 0) continue;
      if (q.age > q.life) { st.falls.splice(i, 1); continue; }
      const up = v.norm(q.p), f = O.frame.f, r = v.cross(up, f), sway = Math.sin(q.age * 3 + q.spin) * 0.35;
      q.p = v.add(q.p, v.add(v.mul(up, -q.fall * dt), v.add(v.mul(r, (q.vx + sway) * dt), v.mul(f, q.vz * dt))));
      if (v.len(q.p) < RADIUS + 0.02) q.p = v.mul(up, RADIUS + 0.02);
    }
    for (const a of st.apples) {
      if (a.state === 'falling') {
        a.vlift -= 9.8 * dt; a.lift += a.vlift * dt;
        if (a.lift <= APPLE_R) {
          a.lift = APPLE_R;
          if (!a.bounced && a.vlift < -1.5) { a.vlift = -a.vlift * 0.28; a.bounced = true; emit('sound', { name: 'thump' }); }
          else { a.state = 'rolling'; a.speed = 0.9; }
        }
      } else if (a.state === 'rolling') {
        a.speed = Math.max(0, a.speed - dt * 1.1);
        a.n = along(a.n, a.dir, a.speed * dt); a.dir = tangent(a.dir, a.n);
        a.turn += a.speed * dt / APPLE_R;
        if (a.speed <= 0) a.state = 'resting';
      }
    }
    // birds in the orchard by day (design 10: orchard leaves and birds); fewer in winter, none after dark
    if (near && hour < 19.2) {
      st.chirpT -= dt;
      if (st.chirpT <= 0) { emit('sound', { name: 'chirp' }); st.chirpT = (season === 'winter' ? 9 : 4) + rand() * 5; }
    }
  }

  // a shaken tree rocks about the foot of its trunk, away from and back toward whoever shook it, and settles
  function sway() {
    const k = st.shook; if (!k) return null;
    const n = trunks[k.i], tree = TREES.findIndex(t => t.n === O.treeInfo?.[k.i]?.n);
    if (tree < 0) return null;
    const a = k.done ? 0 : 0.07 * Math.sin(k.age * 16) * Math.exp(-k.age * 2.6);
    const toPath = tangent(v.sub(shakeSpot(k.i), n), n), axis = v.cross(n, toPath);
    if (k.done) st.shook = null;
    return { tree, quat: quatAxis(axis, a) };
  }

  function frame() {
    return {
      falls: st.falls.filter(q => q.age >= 0).map(q => ({ pos: q.p, kind: q.kind, spin: q.spin + q.age * 2.4, alpha: Math.min(1, (q.life - q.age) / 0.6) })),
      apples: [...st.apples.map(a => ({ pos: surface(a.n, a.lift), quat: quatMul(basisQuat(a.n, a.dir), quatAxis([1, 0, 0], a.turn)), scale: 1 })),
        ...(st.gift ? [{ pos: surface(st.gift.n, APPLE_R * (1 - st.gift.bites * 0.22)), quat: basisQuat(st.gift.n, st.gift.dir), scale: 1 - st.gift.bites * 0.22 }] : [])],
      held: st.held,
      sway: sway(),
    };
  }

  function targets() {
    const list = trunks.map((n, i) => ({ id: 'orchard:tree:' + i, centre: surface(n, 1.1), radius: 0.75 }));
    list.push({ id: 'orchard:basket', centre: surface(basketN, 0.35), radius: 0.4 });
    st.apples.forEach((a, k) => { if (a.state === 'resting') list.push({ id: 'orchard:apple:' + k, centre: surface(a.n, APPLE_R), radius: 0.22 }); });
    return list;
  }
  // the big button: shake the tree you're standing by, take an apple, or give the one you're holding
  function action(playerN, hatchN) {
    if (st.held) return dist(hatchN, playerN) < 2.2 && !st.gift ? { id: 'orchard:give', label: 'Give it to your hatchling' } : null;
    if (dist(playerN, basketSpot()) < 0.7) return { id: 'orchard:basket', label: 'Take an apple' };
    for (let i = 0; i < trunks.length; i++) if (dist(playerN, shakeSpot(i)) < 0.75) return { id: 'orchard:tree:' + i, label: 'Shake the tree' };
    return null;
  }

  return { st, mem, shake, letGo, takeApple, give, putDown, pickUp, handOver, wanted, attend, update, frame, targets, action, shakeSpot, basketSpot, trunks, season,
    appleAt: k => st.apples[k], get held() { return st.held; }, get carrying() { return st.carried || st.fetched; } };
}
