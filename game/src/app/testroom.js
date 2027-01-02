import { animals } from '../core/hearthspeech.js';
import { createStore, localBackend } from '../core/save.js';
import { ACTIVE_FEATURES, needsRestart } from '../core/live-tests.js';
import { testDrawer } from './test-drawer.js';
// Only crossing the save boundary or starting a different scenario needs a new
// page on that garden; a mark in this tab's session storage says which one, so closing the tab, or Back to my
// garden, always returns to the founder's own. Play testing only: a build made with --players keeps it shut.
import { CHOICES, GROUPS, LOOKS, MOVES, movesOf, cleanChoices, choicesFrom, shuffleLooks, settle } from '../core/tryout.js';

const PREF = 'wsh-live-test', OPEN = 'wsh-testroom', LAST = 'wsh-testroom-last', $ = id => document.getElementById(id);
const read = (s, k) => { try { return JSON.parse(globalThis[s].getItem(k)); } catch { return null; } };

// the choices this page is open on, or null in the founder's own garden
export function openChoices() {
  if (!TEST_ROOM) return null;
  const c = read('sessionStorage', OPEN);
  return c && typeof c === 'object' ? cleanChoices(c) : null;
}
// the pretend garden that Getting dressed keeps in this tab. Your own is in the device's storage, which this never opens
const forget = () => { if (HOST === 'web') try { createStore(localBackend(sessionStorage)).clear(); } catch {} };
export function leaveTestRoom() { forget(); try { sessionStorage.removeItem(OPEN); } catch {} }

export function setUpTestRoom({ now, note, listen, ownGarden, beforeLeaving, enter, live }) {
  if (!TEST_ROOM) return;
  const room = $('testroom');
  let choices = null, drawer;
  const groups = [], pick = $('testroom-section');
  const selectGroup = i => { pick.value = String(i); groups.forEach((g,j) => g.hidden = i !== j); };
  pick.onchange = () => selectGroup(Number(pick.value));
  const go = $('testroom-go');
  const label = () => {
    go.hidden = false;
    go.textContent = !now ? 'Play this' : needsRestart(now, choices) ? 'Restart garden' : 'Apply live';
  };
  const show = text => { $('testroom-note').textContent = text; $('testroom-note').hidden = !text; };
  const fill = () => { for (const s of room.querySelectorAll('select[data-k]')) s.value = choices[s.dataset.k]; dim(); label(); };
  // choices that wait on another: a first evening has nobody waiting, a grown one's book is already full
  const dim = () => {
    const c = choices, off = { feeling: animals.includes(c.speaker), callAge: !animals.includes(c.speaker),
      plots: !!c.planting, growth: !!c.planting, age: !!c.dressing, mood: ['egg', 'waking'].includes(c.age), move: !MOVES[c.family] || ['egg', 'waking'].includes(c.age), arrive: c.evening === 'first' || ['egg', 'waking'].includes(c.age), pages: c.age !== 'hatchling', habit: ['egg', 'waking', 'sleepy'].includes(c.age),
      evening: c.age === 'egg', light: c.age === 'waking', clock: c.age === 'waking', place: ['egg', 'waking'].includes(c.age) };
    for (const s of room.querySelectorAll('select[data-k]')) { s.disabled = !!off[s.dataset.k]; if (s.dataset.k === 'move') for (const o of s.options) o.hidden = o.disabled = !!o.value && !movesOf(c)?.includes(o.value); }
  };
  for (const [title, keys] of GROUPS) {
    const group = document.createElement('div');
    pick.append(new Option(title, groups.length)); groups.push(group); $('testroom-list').append(group);
    if (keys === LOOKS) group.append($('testroom-own'));
    for (const k of keys) {
      const [label, options] = CHOICES[k], row = document.createElement('label'), s = document.createElement('select');
      row.className = 'pick'; row.append(label, s); s.dataset.k = k;
      for (const [value, text] of options) s.append(new Option(text, value));
      s.onchange = () => { const r = settle({ ...choices, [k]: s.value }); choices = r.choices; fill(); show(r.note); };
      group.append(row);
    }
    if (keys.includes('speaker')) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Listen';
      b.onclick = async () => {
        try { show(await listen(choices.speaker, choices.feeling, choices.callAge) ? '' : 'Turn on Voices to listen.'); }
        catch { show('This voice could not play.'); }
      };
      group.append(b);
    }
    if (keys === LOOKS) {
      const b = document.createElement('button'), row = document.createElement('div');
      b.type = 'button'; b.textContent = 'Surprise me'; b.onclick = () => { choices = shuffleLooks(choices); fill(); show(''); };
      row.className = 'row'; row.append(b); group.append(row);
    }
  }
  const remember = pref => {
    try {
      sessionStorage.setItem(OPEN, JSON.stringify(now));
      sessionStorage.setItem(PREF, JSON.stringify(pref));
      localStorage.setItem(LAST, JSON.stringify({ ...now, dressing: '' }));
    } catch { /* Live changes still work if the phone cannot remember them. */ }
  };
  async function launch(c, feature = null) {
    if (feature?.retired) feature = null;
    if (feature) c = { ...c, ...feature.steps[0].patch };
    if (go.disabled) return;
    go.disabled = true;
    await beforeLeaving();
    const pref = read('sessionStorage', PREF) || {};
    try {
      sessionStorage.setItem(PREF, JSON.stringify(feature ?
        { tab: feature.tab, folk: feature.folk, feature: feature.id, step: 0, dress: pref.dress, dressSmall: pref.dressSmall } : { tab: pref.tab, folk: pref.folk, open: !['egg','waking'].includes(c.age) && !['closer','you','faraway','bed'].includes(c.place) }));
      sessionStorage.setItem(OPEN, JSON.stringify(c));
    } catch { go.disabled = false; show('This browser cannot remember your choices.'); return; }
    forget(); try { localStorage.setItem(LAST, JSON.stringify({ ...c, dressing: '' })); } catch {}
    location.reload();
  }
  function advanced(c, key = 'place') {
    choices = c; drawer?.hide(); fill();
    selectGroup(Math.max(0, GROUPS.findIndex(([, keys]) => keys.includes(key))));
    $('testroom-config').hidden = false; $('testroom-welcome').hidden = true;
    show(now ? note() : ''); room.hidden = false;
  }
  function open() {
    $('testroom-founder').hidden = !live.founder.ready(); go.hidden = true; choices = cleanChoices(read('localStorage', LAST) || choicesFrom(ownGarden()));
    $('testroom-config').hidden = true; $('testroom-welcome').hidden = false;
    room.hidden = false; show('');
  }
  const leave = () => { leaveTestRoom(); location.reload(); };
  for (const id of ['testroom-btn', 'testroom-title']) { $(id).hidden = false; $(id).onclick = open; }
  $('testroom-btn').classList.toggle('on', !!now);
  $('testroom-leave').hidden = !now;
  $('testroom-start').onclick = () => launch(choices);
  $('testroom-custom').onclick = () => advanced(choices);
  $('testroom-founder').onclick = () => { room.hidden = true; live.founder.open(); };
  let last = $('testroom-feature');
  ACTIVE_FEATURES.forEach((f, i) => {
    const b = i ? last.cloneNode() : last; if (i) { b.removeAttribute('id'); last.after(b); last = b; }
    b.hidden = false; b.textContent = 'Test ' + f.title.toLowerCase(); b.onclick = () => launch(f.start, f);
  });
  const close = () => { room.hidden = true; drawer?.show(); };
  $('testroom-close').onclick = close;
  room.addEventListener('click', e => { if (e.target === room) close(); });
  $('testroom-own').onclick = () => { const own = choicesFrom(ownGarden()); choices = { ...choices, ...Object.fromEntries(['family', ...LOOKS].map(k => [k, own[k]])) }; fill(); show(''); };
  go.onclick = () => {
    if (drawer && !needsRestart(now, choices)) {
      close(); drawer.change(choices, choices.place !== now.place ? choices.place : null);
    } else launch(choices);
  };
  $('testroom-leave').onclick = leave;
  if (now) {
    $('testroom-btn').hidden = true;
    enter({ launch, leave, pref: read('sessionStorage', PREF) || {}, remember: extra => { try { sessionStorage.setItem(PREF, JSON.stringify({ ...read('sessionStorage', PREF), ...extra })); } catch {} } }).then(() => {
      $('testroom-btn').hidden = false;
      drawer = testDrawer({ now, ...live, launch, advanced, leave, remember, pref: read('sessionStorage', PREF) || {}, note });
      live.ready(drawer);
    });
  }
}
