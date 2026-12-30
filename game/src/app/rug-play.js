import { mercury, rhythm } from '../core/rug.js';

// The room clock waits on the portrait stage. Only this little exchange keeps time.
export function sitTogether({ garden, trial, box, notes, close, chart }) {
  const contact = garden.birth && mercury(garden.charts);
  const play = rhythm(contact);
  const stage = box.querySelector('#spot-stage');
  const exit = stage.querySelector('[data-close]');
  const previous = [exit.textContent, exit.getAttribute('aria-label')];
  const hidden = [...stage.children].filter(el => el !== exit && !el.hidden);
  hidden.forEach(el => el.hidden = true);
  exit.textContent = 'Get up';
  exit.setAttribute('aria-label', 'Get up');
  const label = stage.getAttribute('aria-label');
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'You and your little one on the rug');
  stage.tabIndex = -1;
  const style = document.createElement('style');
  style.textContent = '#closer-body.rug{text-align:center} .rug .row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px} .rug #line{margin:12px auto;color:#784568} .rug button:disabled{opacity:.6} .rug button{min-height:46px;touch-action:manipulation} .rug #beat{min-width:8em;background:#784568;color:white;font-size:21px} .rug output{display:block;min-height:28px;color:#784568;letter-spacing:.35em}';
  notes.classList.add('rug');
  notes.innerHTML = `<h2 id="spot-name">${contact ? 'Copycat' : 'A quiet sit'}</h2>
    <p id="turn"></p><output></output>
    ${contact ? `<div class="row"><button id="beat">Tap</button><button id="answer">Your turn</button></div>
    <button id="line">See the connection</button>` : ''}
    <div class="row"><button id="rest">${trial === 'sleep' ? 'Sleep' : 'Rest a little'}</button>
    ${trial === 'interrupt' ? '<button id="interrupt">Interrupt</button>' : ''}
    </div>`;
  for (const button of notes.querySelectorAll('button')) button.classList.add('pill');
  notes.append(style);
  const find = s => notes.querySelector(s);
  const tap = find('#beat'), answer = find('#answer');
  let last = -Infinity, echo = -Infinity, sleepAt = Infinity;
  function paint() {
    const state = play.state;
    find('#turn').textContent = {
      quiet:'Just the two of you, shoulder to shoulder.',
      ready:'Tap a rhythm. Say “Your turn” when you’re ready.',
      listening:'Your little one is listening.',
      reply:'Here it comes…',
      again:contact?.cheat ? 'Was that one more?' : 'Almost the same. Tap again?',
      sleep:'One little yawn. Sleep tight.'
    }[state];
    find('output').textContent = '✦'.repeat(play.count);
    find('output').setAttribute('aria-label', play.count ? 'Tap ' + play.count : '');
    if (tap) {
      tap.setAttribute('aria-disabled', String(state === 'reply' || state === 'sleep'));
      answer.disabled = state !== 'listening';
      find('#line').hidden = state === 'sleep';
    }
  }
  function rest() {
    play.end(true);
    sleepAt = performance.now();
    find('#rest').hidden = true;
    paint();
  }
  function interrupt() { if (document.hidden) close(); }
  document.addEventListener('visibilitychange', interrupt);
  window.addEventListener('pagehide', close);
  find('#rest').onclick = rest;
  if (find('#interrupt')) find('#interrupt').onclick = close;
  if (tap) {
    tap.onclick = () => {
      const now = performance.now();
      if (play.tap(now)) { last = now; paint(); }
    };
    answer.onclick = () => { play.handOver(performance.now()); paint(); tap.focus(); };
    find('#line').onclick = () => { close(); chart(garden, {aspect:contact.aspect}); };
  }
  paint();
  notes.scrollTop = 0;
  (tap || exit).focus({preventScroll:true});
  return {
    frame(asleep, still) {
      const now = performance.now();
      if (asleep && play.state !== 'sleep') rest();
      if (now - sleepAt > 1600) { close(); return null; }
      if (play.tick(now)) { echo = now; paint(); }
      const pulse = t => still ? 0 : Math.max(0, 1 - (now - t) / 240);
      return { hand:pulse(last), beat:pulse(echo), asleep:play.state === 'sleep',
        expression:play.state === 'again' ? 'proud' : play.state === 'quiet' ? undefined : 'curious' };
    },
    dispose() {
      play.end();
      document.removeEventListener('visibilitychange', interrupt);
      window.removeEventListener('pagehide', close);
      hidden.forEach(el => el.hidden = false);
      exit.textContent = previous[0];
      exit.setAttribute('aria-label', previous[1]);
      stage.tabIndex = 0;
      stage.setAttribute('role', 'img');
      stage.setAttribute('aria-label', label);
      notes.classList.remove('rug');
      notes.replaceChildren();
    }
  };
}
