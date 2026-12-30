import { synastry } from './chart.js';

// Mercury pilot only. Keep the index in the complete wheel, including uncertain lines.
export function mercury(charts) {
  if (!charts?.a || !charts.b) return null;
  const lines = synastry(charts.a, charts.b);
  const aspect = lines.findIndex(x => !x.timeDependent && (x.a === 'mercury' || x.b === 'mercury'));
  if (aspect < 0) return null;
  return { aspect, cheat: ['square', 'opposition'].includes(lines[aspect].type) };
}

// Milliseconds on the input clock. No deadline for handing over the turn.
// Schedule each gap from the last visible beat so a slow frame can't swallow the reply.
export function rhythm(contact) {
  const taps = [], reply = [];
  let due, heard = 0, state = contact ? 'ready' : 'quiet';
  function handOver(now) {
    if (state !== 'listening') return;
    state = 'reply';
    due = now + 420;
    for (let i = 1; i < taps.length; i++) {
      const gap = taps[i] - taps[i-1];
      reply.push(Math.max(110, gap * (i % 2 ? 1.07 : .95)));
    }
    if (contact.cheat) reply.push(210);
  }
  return {
    get state() { return state; },
    get count() { return state === 'listening' ? taps.length : heard; },
    handOver,
    tap(now) {
      if (!['ready','listening','again'].includes(state)) return false;
      if (state !== 'listening') { taps.length = heard = 0; state = 'listening'; }
      taps.push(now);
      if (taps.length === 6) handOver(now);
      return true;
    },
    tick(now) {
      if (state !== 'reply' || now < due) return false;
      heard++;
      if (reply.length) due = now + reply.shift();
      else state = 'again';
      return true;
    },
    end(sleep = false) {
      taps.length = reply.length = heard = 0;
      state = sleep ? 'sleep' : 'done';
    }
  };
}
