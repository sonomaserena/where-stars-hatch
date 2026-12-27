import { animals } from '../core/hearthspeech.js';
// The test room's door and its list of choices (core/tryout.js makes the pretend garden). Choosing reopens the
// page on that garden; a mark in this tab's session storage says which one, so closing the tab, or Back to my
// garden, always returns to the founder's own. Play testing only: a build made with --players keeps it shut.
import { CHOICES, GROUPS, LOOKS, MOVES, cleanChoices, choicesFrom, shuffleLooks, settle } from '../core/tryout.js';

const OPEN = 'wsh-testroom', LAST = 'wsh-testroom-last', $ = id => document.getElementById(id);
const read = (s, k) => { try { return JSON.parse(globalThis[s].getItem(k)); } catch { return null; } };

// the choices this page is open on, or null in the founder's own garden
export function openChoices() {
  if (!TEST_ROOM) return null;
  const c = read('sessionStorage', OPEN);
  return c && typeof c === 'object' ? cleanChoices(c) : null;
}
export function leaveTestRoom() { try { sessionStorage.removeItem(OPEN); } catch {} }

export function setUpTestRoom({ now, note, listen, ownGarden, beforeLeaving, enter }) {
  if (!TEST_ROOM) return;
  const room = $('testroom');
  let choices = null;
  const show = text => { $('testroom-note').textContent = text; $('testroom-note').hidden = !text; };
  const fill = () => { for (const s of room.querySelectorAll('select')) s.value = choices[s.dataset.k]; dim(); };
  // choices that wait on another: a first evening has nobody waiting, a grown one's book is already full
  const dim = () => {
    const c = choices, off = { feeling: animals.includes(c.speaker), callAge: !animals.includes(c.speaker),
      body: !!c.planting, plots: !!c.planting, growth: !!c.planting, mood: ['egg', 'waking'].includes(c.age), move: !MOVES[c.family] || ['egg', 'waking'].includes(c.age), arrive: c.evening === 'first' || ['egg', 'waking'].includes(c.age), pages: c.age !== 'hatchling', habit: ['egg', 'waking', 'sleepy'].includes(c.age),
      evening: c.age === 'egg', light: c.age === 'waking', clock: c.age === 'waking', place: ['egg', 'waking'].includes(c.age) };
    for (const s of room.querySelectorAll('select')) { s.disabled = !!off[s.dataset.k]; if (s.dataset.k === 'move') for (const o of s.options) o.hidden = o.disabled = !!o.value && !MOVES[c.family]?.includes(o.value); }
  };
  for (const [title, keys] of GROUPS) {
    const h = document.createElement('h3'); h.textContent = title; $('testroom-list').append(h);
    for (const k of keys) {
      const [label, options] = CHOICES[k], row = document.createElement('label'), s = document.createElement('select');
      row.className = 'pick'; row.append(label, s); s.dataset.k = k;
      for (const [value, text] of options) s.append(new Option(text, value));
      s.onchange = () => { const r = settle({ ...choices, [k]: s.value }); choices = r.choices; fill(); show(r.note); };
      $('testroom-list').append(row);
    }
    if (keys.includes('speaker')) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Listen';
      b.onclick = async () => {
        try { show(await listen(choices.speaker, choices.feeling, choices.callAge) ? '' : 'Turn on Voices to listen.'); }
        catch { show('This voice could not play.'); }
      };
      $('testroom-list').append(b);
    }
    if (keys === LOOKS) {
      const b = document.createElement('button'), row = document.createElement('div');
      b.type = 'button'; b.textContent = 'Surprise me'; b.onclick = () => { choices = shuffleLooks(choices); fill(); show(''); };
      row.className = 'row'; row.append(b); $('testroom-list').append(row);
    }
  }
  for (const b of room.querySelectorAll('[data-place]')) b.onclick = () => { const age = ['egg', 'waking'].includes(choices.age) ? 'hatchling' : choices.age; choices = settle({ ...choices, age, place: b.dataset.place }).choices; $('testroom-go').click(); };      // straight there
  const open = () => {
    choices = now || cleanChoices(read('localStorage', LAST) || choicesFrom(ownGarden()));
    fill(); show(now ? note() : ''); $('testroom-leave').hidden = !now; room.hidden = false;
  };
  for (const id of ['testroom-btn', 'testroom-title']) { $(id).hidden = false; $(id).onclick = open; }
  $('testroom-btn').classList.toggle('on', !!now);
  $('testroom-close').onclick = () => { room.hidden = true; };
  room.addEventListener('click', e => { if (e.target === room) room.hidden = true; });
  $('testroom-own').onclick = () => { choices = { ...choices, ...Object.fromEntries(['family', ...LOOKS].map(k => [k, choicesFrom(ownGarden())[k]])) }; fill(); show(''); };
  $('testroom-go').onclick = async () => {
    $('testroom-go').disabled = true;
    await beforeLeaving();   // the founder's own garden is saved before the page opens on a pretend one
    try { sessionStorage.setItem(OPEN, JSON.stringify(choices)); localStorage.setItem(LAST, JSON.stringify({ ...choices, textures: 'original' })); }
    catch { $('testroom-go').disabled = false; show('This browser is not letting the page remember choices, so the test room can’t open here.'); return; }
    location.reload();
  };
  $('testroom-leave').onclick = () => { leaveTestRoom(); location.reload(); };
  if (now) enter();
}
