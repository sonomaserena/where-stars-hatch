// Mrs. Birdsong on the stargazing hill: her evening, her conversation and the telescope (Volume I,
// "Mrs. Birdsong"; design 3 and 7). Engine-independent, driven by game.js.
//
// Her evening goes on whether or not anyone comes up. Before dusk she sits in her chair with whatever is
// in her lap tonight, knitting or a mystery novel, which is a quiet tea break and the receptive moment.
// At dusk she gets up and sets the telescope. While she's at it she is distracted: an ordinary tap gets
// "A moment. It's just coming clear." and no questions. Once it's clear she offers a look, then goes
// back to her chair, where the quiet break starts again. Ordinary talk works in every state.
import { v, tangent, basisQuat, quatFromY, rotate, smooth } from './math.js';
import { RADIUS, HILL, NEST, dist, groundRise } from './world.js';
import { EVENING, telescopeTarget } from './sky.js';
import { BIRDSONG, EYEPIECE } from './content.js';
import { place } from './mesh.js';
import { synastry, NAME } from './chart.js';
import { stageOf } from './growth.js';
import { GESTURES, faceTime } from './acting.js';
import { asksTonight, floorRise, herQuat } from './nestVisit.js';

const H = HILL;
const at = (p) => H.at(p[0], p[1]);
const viewDir = n => tangent(v.mul(H.frame.f, -1), n);   // the way her chairs and the telescope face
const surface = (n, h = 0) => v.mul(n, RADIUS + h);
const RECENT_MYSTERY = 6;

const CONTACTS = 8;
// which contacts she points out, in order: indices into synastry(), the strongest eight, certain ones first
export function chartOrder(C) {
  const asp = synastry(C.a, C.b).slice(0, CONTACTS).map((x, i) => [x, i]);
  return [...asp.filter(([x]) => !x.timeDependent), ...asp.filter(([x]) => x.timeDependent)].map(([, i]) => i);
}

// stroll: how fast she walks, and how fast her walking clip runs to match
// hold: the Test room asking for her longest story, or a line with every question she can be asked
// home: she's in the Nest (D-101), so there's nobody on the hill to see, tap or talk to until dusk, when she comes out to her chair. A wet day
// puts her there, and so does an evening she's asked you in (nestVisit.js), when she stays in
// askable: whether tonight's a night for it, as far as the little one goes. inviting: the Test room's evening, when she asks straight away
export function createBirdsong({ garden, visit, emit, rand, now, stroll = { pace: 0.75, rate: 2.4 }, hold = '', home = '', askable = () => true, inviting = false }) {
  const B = BIRDSONG, mem = garden.birdsong;
  const occ = garden.visits % 2 === 1 ? 'knit' : 'read';          // what's in her lap tonight
  const bird = {
    n: at(H.chair), f: viewDir(at(H.chair)), state: 'quiet', clip: 'Sit', rate: 1,
    move: null, adjustT: 0, nearT: 0, lastTalk: -99, tilt: 0, sway: rand() * 6,
  };
  const mightAsk = inviting || asksTonight(garden);               // settled before tonight's first hello, so it's never the evening you meet
  const night = { metBirdsong: false, looked: false, invited: false, ambient: {}, sawCuff: false, sawDog: false, sawInterrupt: false,
    offers: null, personalDone: false, asked: [], talkCount: 0, mysteryRoll: rand() < 0.35 || hold === 'three', hatchlingLooked: false };
  visit.birdsong = night;
  // indoors: where she is, if she's in the Nest. A wet day's reading ends at dusk; an evening she's asked you in doesn't
  let indoors = home, late = null;
  function comeOut() { indoors = ''; bird.n = NEST.at(0.5, 2.6); bird.state = 'returning'; walkTo(H.chair, () => { sitDown(); night.ambient.quiet = false; }); }

  // one face or gesture at a time (acting.js); when it's over she goes back to her quiet self, or listens if she asked something
  let act = null;
  function perform({ face = null, gesture = null, seconds = 0, talk = 0, then = null } = {}) { act = { face: face || 'neutral', gesture, t: 0, talk, ends: Math.max(seconds, gesture ? GESTURES[gesture].seconds : 0), then }; }
  // the repair, facing out for one evening after she's told you why (Volume I: "wear the repair facing out once")
  const cuffOut = () => occ === 'knit' && !!mem.heard.cuff && mem.heard.cuff < garden.visits && (!mem.heard.cuffLater || mem.heard.cuffLater === garden.visits);
  // while her words are up, the camera keeps her face in view above them (game.js). The speech card says when a page turns
  // and when it has gone; without a card, as in the tests, her words last about as long as they take to read
  let talkUntil = -1, telling = null;
  const asBeat = b => (GESTURES[b] ? { gesture: b } : { face: b });
  const say = (text, choices, how = {}) => {
    telling = how; talkUntil = visit.time + (choices?.length ? 25 : 4.2 + text.length * 0.045);
    perform({ ...(how.beats ? asBeat(how.beats[0]) : how), seconds: faceTime(text), talk: Math.min(3.5, text.length * 0.045), then: choices?.length ? 'listen' : null });
    emit('say', { who: B.name, text, choices: choices || [], voice: B.voice });
  };
  // each page has its own face or gesture, so a story has beats. When the questions come up she looks over her glasses at you
  function turnPage({ page, beat, letters, asking }) {
    talkUntil = Infinity;
    if (asking) { perform({ gesture: 'listen' }); return; }
    const how = telling?.beats ? asBeat(telling.beats[Math.min(beat, telling.beats.length - 1)]) : page ? { face: page % 2 ? 'glad' : 'neutral' } : telling || {};
    perform({ ...how, seconds: 3 + letters * 0.05, talk: Math.min(3.5, letters * 0.045) });
  }
  const caption = (text, delay) => emit('caption', { text, delay });
  function walkTo(spot, then) {
    const to = at(spot);
    bird.move = { from: bird.n, to, t: 0, dur: Math.max(0.6, dist(bird.n, to) / stroll.pace), then };
    bird.clip = 'Walk';
  }
  function sitDown() { bird.state = 'quiet'; bird.clip = 'Sit'; bird.f = viewDir(bird.n); }
  function toScope() { bird.state = 'rising'; walkTo(H.herSpot, () => { bird.state = 'scope'; bird.clip = 'Idle'; bird.f = viewDir(bird.n); bird.nearT = 0; }); }
  function toChair() { if (['returning', 'quiet', 'going'].includes(bird.state)) return; bird.state = 'returning'; walkTo(H.chair, () => { sitDown(); caption(mayAsk() && !night.asksIn ? B.nest.settles : B.sitsDown); perform({ face: 'glad', seconds: 3 }); night.ambient.quiet = false; }); }

  // some evenings, once she's back in her chair after the telescope, she asks you in. It stands for the rest of the evening
  const mayAsk = () => !indoors && mightAsk && bird.state === 'quiet' && (inviting || visit.hour >= EVENING.frog && (night.looked || night.invited)) && askable();
  function askIn() {
    night.asksIn = true; mem.nestAsked = garden.visits; mem.met = night.metBirdsong = true; bird.lastTalk = visit.time;
    say(garden.hatched ? B.nest.ask.both : B.nest.ask.you, [{ id: 'nest:in', label: B.nest.go }, { id: 'later', label: B.notNow }], { beats: ['glad', 'doubt', 'glad'] }); emit('save');
  }
  /** Off to the Nest: to the doorstep, where the door opens, and in */
  function goIn([door, inside], opens, gone) {
    const leg = (from, to, then) => { bird.move = { from, to, t: 0, dur: Math.max(0.6, dist(from, to) / stroll.pace), then }; bird.clip = 'Walk'; };
    talkUntil = -1; act = null; bird.state = 'going';
    leg(bird.n, door, () => { opens(); leg(door, inside, () => { indoors = 'asked'; bird.state = 'quiet'; bird.clip = 'Idle'; gone(); }); });
  }

  const talking = () => visit.time < talkUntil && !bird.move;

  // ---------- talk ----------
  function personalChoices() {
    if (bird.state !== 'quiet' || night.personalDone) return undefined;
    if (!night.offers) {
      const h = mem.heard, list = [];
      if (occ === 'knit' && night.sawCuff && !h.cuff) list.push('cuff');
      if (occ === 'read') {
        if (night.sawDog && !h.dog) list.push('dog');
        else if (h.dog && h.dog < garden.visits && !h.dogFirst) list.push('dogFirst');
        if (night.sawInterrupt && h.dog && !h.finish) list.push('finish');
      }
      if (night.mysteryRoll) list.push('mystery');
      if (hold === 'three' && list.length < 2) list.unshift(occ === 'knit' ? 'cuff' : 'dog');
      night.offers = list.slice(0, 2);                   // a quiet tea break: two at most
    }
    if (!night.offers.length) return undefined;
    return [...night.offers.map(t => ({ id: 'bird:' + t, label: B.topics[t].ask })), { id: 'later', label: B.notNowTopic }];
  }
  function ordinary() {
    const pool = B.ordinary;
    if (hold === 'long') return pool.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    for (let k = 0; k < pool.length; k++) {
      let i = (mem.lineCursor + k) % pool.length;
      if (i === mem.lastLine) continue;
      const line = pool[i];
      if (line.with && line.with !== occ) continue;
      mem.lineCursor = i + 1; mem.lastLine = i;
      return line;
    }
    return { text: B.welcomeFamiliar.knit, face: 'glad' };
  }
  // the stable chart question goes first, whenever there are charts and she isn't at the telescope
  function withChart(list) {
    if (night.asksIn && mayAsk()) list = [{ id: 'nest:in', label: B.nest.still }, { id: 'later', label: B.notNow }];
    if (!garden.charts) return list;
    return [{ id: 'bird:chart', label: B.chart.ask }, ...(list || [{ id: 'later', label: B.notNowTopic }])];
  }
  // the strongest contacts, in turn across evenings; those a missing birth time could move come last
  function chartObservation() {
    const C = garden.charts, order = chartOrder(C), n = order.length;
    if (!n) return { text: B.chart.none, index: -1 };
    const k = mem.chartCursor || 0, i = order[k % n], x = synastry(C.a, C.b)[i];
    mem.chartCursor = k + 1;
    const who = { a: garden.birth?.a?.name || 'One of you', b: garden.birth?.b?.name || 'the other' };
    const lines = B.chart.lines[x.type], r = Math.round(x.orb);
    let text = lines[Math.floor(k / n) % lines.length]
      .replace('{A}', who.a).replace('{pa}', NAME[x.a]).replace('{B}', who.b).replace('{pb}', NAME[x.b])
      .replace('{orb}', x.orb < 0.5 ? B.chart.exact : B.chart.within(Math.min(8, Math.max(1, r))));
    if (x.timeDependent) text += ' ' + B.chart.unsure.replace('{X}', !C.a.timeKnown && x.a === 'moon' ? who.a : who.b);
    if (k === 0) text += ' ' + B.chart.yours;
    return { text, index: i, contact: x };
  }
  function talk() {
    night.talkCount++; bird.lastTalk = visit.time;
    if (bird.state === 'scope' || bird.state === 'rising') {
      say(B.scope, null, { face: 'finish' });
      if (!bird.adjustT) bird.adjustT = 3.6;               // she finishes the adjustment, then looks up
      night.metBirdsong = true; mem.met = true;
      return;
    }
    if (bird.state === 'ready') { invite(); return; }
    if (mayAsk() && !night.asksIn && (inviting || night.metBirdsong)) { askIn(); return; }
    if (!night.metBirdsong) {
      night.metBirdsong = true;
      const familiar = mem.met;
      mem.met = true;
      if (familiar && occ === 'read') caption(B.welcomeFamiliar.readAside, 1.5);
      // the first evening she sees it grown, she says so instead (design 5)
      if (familiar && stageOf(garden.hatched) === 'budling' && !mem.heard.budling) { mem.heard.budling = garden.visits; say(B.budling, withChart(personalChoices()), { beats: ['glad', 'doubt', 'mend'] }); }
      else say(familiar ? B.welcomeFamiliar[occ] : B.welcomeFirst[occ], withChart(personalChoices()), { face: 'glad' });
    } else if (occ === 'knit' && mem.heard.cuff && mem.heard.cuff < garden.visits && !mem.heard.cuffLater) {
      mem.heard.cuffLater = garden.visits;
      say(B.cuffLater, withChart(personalChoices()), { face: 'laugh' });
    } else { const line = ordinary(); say(line.text, withChart(personalChoices()), line); }
    emit('save');
  }
  function answer(t) {
    if (t === 'chart') {
      if (!garden.charts) return;
      const o = chartObservation();
      night.chartAsked = (night.chartAsked || 0) + 1; night.lastContact = o.contact ? o.contact.a + ' ' + o.contact.type + ' ' + o.contact.b : 'none';
      say(o.text, o.index >= 0 ? [{ id: 'chart:show:' + o.index, label: B.chart.show }, { id: 'later', label: B.notNow }] : [], { gesture: 'thought' });
      emit('save');
      return;
    }
    if (night.personalDone || !night.offers?.includes(t)) return;
    night.personalDone = true; night.asked.push(t);
    if (t === 'mystery') {
      // one line on selection, never one of the last few; it records nothing about him
      const used = mem.mysteryUsed || (mem.mysteryUsed = []);
      const free = B.mystery.map((_, i) => i).filter(i => !used.includes(i));
      const i = free[Math.floor(rand() * free.length)];
      used.push(i); while (used.length > RECENT_MYSTERY) used.shift();
      say(B.mystery[i], null, { face: 'finish' });
    } else {
      mem.heard[t] = garden.visits;
      say(B.topics[t].answer, null, B.topics[t]);
    }
    emit('save');
  }
  function invite() {
    night.invited = true;
    say(B.invite, [{ id: 'scope:look', label: B.inviteAction }, { id: 'scope:later', label: B.notNow }], { face: 'glad' });
  }

  // ---------- the telescope ----------
  const canLook = () => !indoors && visit.hour >= EVENING.frog && (bird.state === 'ready' || night.invited || night.looked);
  function eyepiece() {
    const target = telescopeTarget(new Date(now()));
    let title, line;
    if (target.kind === 'moon') {
      const m = target.moon;
      title = 'Tonight’s Moon, ' + Math.round(m.age) + (Math.round(m.age) === 1 ? ' day' : ' days') + ' old';
      line = m.stage === 'waxing' ? EYEPIECE.moonWaxing : m.stage === 'full' ? EYEPIECE.moonFull : EYEPIECE.moonWaning;
    } else {
      const s = EYEPIECE[target.star];
      title = s.title;
      line = (target.moon.lit < 0.05 && target.moon.age > 25 || target.moon.age < 2 ? EYEPIECE.noMoon : '') + s.line;
    }
    night.looked = true;
    emit('eyepiece', { title, line, target, who: B.name, voice: B.voice });
    emit('sound', { name: 'chime', gain: 0.6, delay: 0.3 });
    emit('save');
    if (bird.state === 'ready' || bird.state === 'scope') toChair();
  }

  // ---------- each frame ----------
  function update(dt, { playerN, playerIdle }) {
    if (indoors) { late ??= visit.hour >= EVENING.frog; if (indoors !== 'reading' || late || visit.hour < EVENING.frog) return { close: false, idleNearChair: false }; comeOut(); }
    const d = dist(playerN, bird.n), close = d < 4;
    if (act) { act.t += dt; act.talk -= dt; if (act.t >= act.ends) { if (act.then) perform({ gesture: act.then }); else act = null; } }
    if (bird.move && act?.gesture) act = null;   // she doesn't wave a finger while she walks
    // dusk: she gets up and sets the telescope (unless she's mid-conversation, or has shown it tonight)
    if (bird.state === 'quiet' && visit.hour >= EVENING.frog && !night.looked && !night.invited && !inviting && !talking() && visit.time - bird.lastTalk > 6) toScope();
    if (bird.move) {
      const m = bird.move; m.t = Math.min(1, m.t + dt / m.dur);
      const prev = bird.n; bird.n = v.norm(v.lerp(m.from, m.to, smooth(m.t)));
      if (dist(prev, bird.n) > 1e-5) bird.f = tangent(v.sub(bird.n, prev), bird.n);
      if (m.t >= 1) { bird.move = null; m.then(); }
    }
    // the tube drifts a hair at a time while she adjusts it (the telescope turning, design 10)
    bird.sway += dt;
    const goal = bird.state === 'scope' ? Math.sin(bird.sway * 0.6) * 0.04 : 0;
    bird.tilt += (goal - bird.tilt) * Math.min(1, dt * 1.5);
    if (bird.state === 'scope') {
      if (bird.adjustT > 0) { bird.adjustT -= dt; if (bird.adjustT <= 0) { bird.state = 'ready'; if (playerIdle || talking()) invite(); else caption(B.scopeDone); } }   // walk off, and she doesn't call you back
      else if (close) { bird.nearT += dt; if (bird.nearT > 14) { bird.state = 'ready'; caption(B.scopeDone); perform({ face: 'glad', seconds: 4 }); } }
    }
    // one ambient line or gesture when you come near, for each thing she's doing
    if (close && d < 3.4 && !bird.move) {
      if (bird.state === 'scope' && !night.ambient.scope) { night.ambient.scope = true; caption(B.scopeSeen); perform({ face: 'finish', seconds: 5 }); }
      else if (bird.state === 'quiet' && !night.ambient.quiet) {
        night.ambient.quiet = true;
        if (occ === 'knit') { const a = B.ambient.knit; night.sawCuff = true; caption(a.aside); emit('remark', { who: 'birdsong', text: a.text, delay: 2.6 }); perform(cuffOut() ? { face: 'mend', seconds: 5 } : { gesture: 'mend' }); }
        else if (mem.heard.finish) { caption(B.ambient.letFinish.aside); perform({ gesture: 'letFinish' }); }
        else if (mem.heard.dog) { night.sawInterrupt = true; caption(B.ambient.interrupt.aside); perform({ gesture: 'interrupt' }); }
        else { night.sawDog = true; caption(B.ambient.read.aside); perform({ gesture: 'aloud' }); }
      }
    }
    return { close, idleNearChair: bird.state === 'quiet' && occ === 'knit' && dist(playerN, at(H.chair)) < 2.4 && playerIdle };
  }

  // ---------- what to draw ----------
  function frame() {
    const going = bird.state === 'going', q = going ? herQuat(bird.n, bird.f) : basisQuat(bird.n, bird.f);
    const tf = H.frame, pivot = place(tf, H.telescope[0], H.pivot, H.telescope[1]);
    const dir = v.norm(v.add(v.mul(tf.u, Math.cos(H.tubeTilt + bird.tilt)), v.mul(rotate(tf.f, tf.u, bird.tilt * 2), -Math.sin(H.tubeTilt + bird.tilt))));
    return {
      birdsong: { pos: surface(bird.n, going ? floorRise(bird.n) : groundRise(bird.n)), quat: q, clip: bird.clip, rate: bird.clip === 'Walk' ? stroll.rate : 1, held: bird.state === 'quiet' ? (occ === 'knit' ? 'knit' : 'book') : null, act, cuffOut: cuffOut(), atScope: bird.state === 'scope' },
      telescope: { pos: pivot, quat: quatFromY(dir), tilt: bird.tilt },
      lamp: { pos: place(tf, H.lamp[0] + 0.28, H.lamp[2] - 0.13, H.lamp[1]), size: 0.9 },
      // the lamp's light in the evening haze above the hill: tall enough to show over the planet's curve
      // from the shore past the jetty. Lit at dusk once the frog is found (or she's been met before).
      haze: { pos: surface(v.norm(H.frame.o), 6.2), size: lit() ? 3.6 : 0 },
    };
  }

  const lit = () => visit.hour >= EVENING.frog && (!!garden.journal.pondFrog || mem.met);
  // the one action the big button offers here, if any
  function action(playerN) {
    if (indoors) return null;
    if (dist(playerN, bird.n) < 1.8 && !bird.move) return { id: 'birdsong', label: 'Talk' };
    if (canLook() && dist(playerN, at(H.eyepiece)) < 1.3) return { id: 'telescope', label: B.lookAction };
    return null;
  }
  function targets() {
    return [
      ...indoors ? [] : [{ id: 'birdsong', centre: surface(bird.n, bird.clip === 'Sit' ? 0.6 : 0.9), radius: 0.5 }],
      { id: 'telescope', centre: place(H.frame, H.telescope[0], H.pivot, H.telescope[1]), radius: 0.4 },
    ];
  }
  // where the player stands to talk to her, and to look
  const talkSpot = () => bird.state === 'quiet' || bird.state === 'returning' ? H.at(H.chair[0] + 0.4, H.chair[1] - 0.8) : H.at(H.herSpot[0] + 0.95, H.herSpot[1] + 0.3);
  const lookSpot = () => at(H.eyepiece);
  const telescopeTap = () => bird.state === 'scope' ? 'talk' : canLook() ? 'look' : 'capped';

  return { bird, night, occ, get home() { return indoors; }, goIn, mayAsk, perform, talking, turnPage, hush() { talkUntil = -1; if (act?.gesture === 'listen') act = null; }, talk, answer, eyepiece, update, frame, action, targets, talkSpot, lookSpot, telescopeTap, toChair, canLook };
}
