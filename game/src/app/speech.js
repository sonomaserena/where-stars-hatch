import { feeling } from '../core/hearthspeech.js';
// The speech card (D-089, design 10, "Talking, with their face still in view"). It sits where the walking controls were,
// never above the bottom third. Two short lines at a time, and a tap anywhere turns the page. When they've finished, the
// questions take the words' place. Captions and other cards wait until it has gone. core/speech.js splits the pages.
import { pagesOf, pageAt } from '../core/speech.js';
import { TALKING } from '../core/content.js';

const LEAVING = /(^|:)later$/;   // "Just visiting", "Just sitting", "Not now": the small way out, not a question
const $ = id => document.getElementById(id);

// How big the player likes their words: the phone's own text size on iOS, the browser's elsewhere. 1 is ordinary
export function wordSize(chosen = '') {
  if (chosen) return { large: 1.3, largest: 1.6 }[chosen] || 1;
  const s = document.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;font-size:medium';
  let normal = 16; if (CSS.supports('font', '-apple-system-body')) { s.style.font = '-apple-system-body'; normal = 17; }
  document.body.append(s); const px = parseFloat(getComputedStyle(s).fontSize); s.remove();
  return Math.min(1.6, Math.max(1, (px || normal) / normal));
}

// hooks: game() the running game, play(voice) their sound, closer(who) opens Look Closer, closerFor(voice) whose page it is,
// settle() handles whatever a choice sets off, shown() and gone() let the page put its controls away and bring them back
export function createSpeech({ size = '', game, play, closer, closerFor, settle, shown, gone }) {
  const el = $('speech'), who = $('speech-who'), look = $('speech-closer'), line = $('speech-line'), asks = $('speech-asks'), leave = $('speech-leave'), next = $('speech-next');
  let e = null, pages = [], at = 0, asking = false, group = 0, since = 0, waiting = [], from = null;
  look.textContent = TALKING.closer;

  const twoLines = text => { line.textContent = text; return line.scrollHeight <= Math.ceil(parseFloat(getComputedStyle(line).lineHeight) * 2) + 2; };
  function cut() { el.style.setProperty('--words', wordSize(size)); el.classList.remove('asking'); line.hidden = false; line.classList.add('measure'); pages = pagesOf(e.text, twoLines); line.classList.remove('measure'); }
  const questions = () => e.choices.filter(c => !LEAVING.test(c.id)), out = () => e.choices.find(c => LEAVING.test(c.id));

  function draw() {
    el.classList.toggle('asking', asking);
    line.hidden = next.hidden = asking; asks.hidden = !asking; leave.hidden = !asking || !out();
    if (!asking) {
      line.textContent = pages[at].text;
      const more = at < pages.length - 1 || e.choices.length > 0;
      next.classList.toggle('last', !more); next.setAttribute('aria-label', more ? TALKING.next : TALKING.done);
      return;
    }
    if (out()) { leave.textContent = out().label; leave.dataset.choice = out().id; }
    // up to three at once. If large words won't let them all into the bottom third, the rest are one tap further on
    const all = questions().slice(0, 3), put = (list, more) => { asks.replaceChildren(...list.map(c => ask(c.label, c.id)), ...(more ? [ask(TALKING.more, '')] : [])); return el.firstElementChild.scrollHeight <= el.firstElementChild.clientHeight + 1; };
    if (put(all, false)) return;
    let n = all.length - 1; while (n > 1 && !put(all.slice(0, n), true)) n--;
    const start = (group * n) % all.length; put(all.slice(start, start + n), true);
  }
  function ask(label, id) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.choice = id; return b; }
  function tell() { game().speak({ who: e.voice, page: at, beat: pages[at]?.beat || 0, letters: pages[at]?.text.length || 0, asking }); }
  const hold = () => { since = performance.now(); (asking ? asks.querySelector('button') || leave : next).focus({ preventScroll: true }); };

  function show(ev) {
    if (!e) from = document.activeElement;
    e = ev; at = 0; asking = false; group = 0;
    who.textContent = e.who; look.hidden = !closerFor(e.voice); el.setAttribute('aria-label', e.who);
    el.hidden = false; shown(); cut(); draw(); tell(); hold(); play(e.voice, feeling(pages[at]?.text || e.text, at));
  }
  // a tap: the next page, then the questions, then back to the garden. A double tap doesn't run through two at once
  function turn() {
    if (!e || asking || performance.now() - since < 220) return;
    if (at < pages.length - 1) { at++; draw(); tell(); hold(); play(e.voice, feeling(pages[at]?.text || e.text, at)); return; }
    if (e.choices.length) { asking = true; draw(); tell(); hold(); return; }
    close();
  }
  function choose(id) {
    if (performance.now() - since < 350) return;
    if (!id) { group++; draw(); hold(); return; }
    const was = e; game().act(id); settle();   // an answer arrives here as a new line, on the same card
    if (e === was) close();
  }
  function close() {
    if (!e) return;
    e = null; el.hidden = true; game()?.spoken(); gone();
    if (from?.isConnected && from !== document.body) from.focus?.({ preventScroll: true }); else document.activeElement?.blur?.();
    const list = waiting; waiting = []; for (const f of list) f();
  }
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (b === look) closer(closerFor(e.voice));   // the card is still here when you come back
    else if (b && b.dataset.choice != null && b !== next) choose(b.dataset.choice); else if (ev.target.closest('.talk')) turn();
  });
  addEventListener('keydown', ev => { if (e && ev.key === 'Escape' && !document.querySelector('#spotlight:not([hidden]),.veil:not([hidden])')) { ev.preventDefault(); if (asking && out()) choose(out().id); else if (e.choices.length && !asking) { asking = true; draw(); tell(); hold(); } else close(); } });
  // the ring round a button is for people using keys; the first thing here is chosen for them each time, so touch doesn't need it
  addEventListener('keydown', () => el.classList.add('keys'), true); addEventListener('pointerdown', () => el.classList.remove('keys'), true);
  let sized = 0; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { if (!e) return; const read = pages.slice(0, at).reduce((n, p) => n + p.text.length + 1, 0); cut(); at = pageAt(pages, read); draw(); }, 150); });

  return { show, turn, close, get open() { return !!e; },
    // anything else with something to say waits its turn. Gives true if it's been put off
    wait(f) { if (!e) return false; waiting.push(f); return true; },
    forget() { waiting = []; } };
}
