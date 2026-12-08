// The two births: the front door of every garden (design 6 and 12, D-020). Name, birth date, birth time
// (or "I don't know the time") and birthplace for each person, then both charts to look over, and the
// choice of whether the births also go with the account copy (D-018). Nothing typed here leaves the
// device: the birthplace list is searched on the phone, and the charts are worked out on it.
import { birthProblems, candidates, afterGap, offsetLabel, dateProblem } from '../core/birth.js';
import { natal, signOf, SIGNS } from '../core/chart.js';
import { searchPlaces, placeLabel, PLACES_CREDIT } from '../core/places.js';
import { loadPlaces } from '../platform/places.js';

export const COLOURS = { a: '#b5762a', b: '#6d58a8' };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const poss = n => n + (/s$/i.test(n) ? '’' : '’s');
const today = () => new Date().toLocaleDateString('en-CA');
const blank = () => ({ name: '', date: '', time: '', unknown: false, place: null, choice: 0 });

// Two synthetic people for trying the game without typing anything (not real birth data)
const SAMPLE = {
  a: { name: 'Wren', date: '1992-03-21', time: '06:40', unknown: false, choice: 0, place: { name: 'Lisbon', region: 'Lisbon', country: 'Portugal', countryCode: 'PT', lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } },
  b: { name: 'Rowan', date: '1990-10-09', time: '', unknown: true, choice: 0, place: { name: 'Toronto', region: 'Ontario', country: 'Canada', countryCode: 'CA', lat: 43.71, lon: -79.42, tz: 'America/Toronto' } },
};

export function createBirths({ openChart }) {
  const root = $('births'), page = $('births-page');
  let draft, step, opts, sample = false, searchTimer = 0, charts = null, sync = false;

  function open(o) {
    opts = o; sample = false; sync = false; charts = null;
    draft = { a: blank(), b: blank() };
    step = 'a'; root.hidden = false; render();
  }
  const close = () => { root.hidden = true; page.innerHTML = ''; };
  const record = d => ({ name: d.name.trim(), date: d.date, time: d.unknown ? null : d.time, place: d.place });

  // what the clocks did at that birth: '' when fine, or a notice (and whether it still needs an answer)
  function clockCheck(d) {
    if (d.unknown || !d.place || !d.date || !d.time || dateProblem(d.date)) return { html: '', blocking: false };
    const list = candidates(d.date, d.time, d.place.tz), where = esc(d.place.name);
    if (!list.length) {
      const after = afterGap(d.date, d.time, d.place.tz);
      return { blocking: true, html: `<div class="notice">Clocks in ${where} jumped forward that night, so ${esc(d.time)} never showed on a clock there. Birth records sometimes give such a time anyway. The usual reading is ${esc(after)}, what a clock that kept running would have shown.<div class="row"><button data-gap="${esc(after)}">Use ${esc(after)}</button></div></div>` };
    }
    if (list.length > 1) {
      const opt = (i, label) => `<label class="check"><input type="radio" name="dst" value="${i}" ${d.choice === i ? 'checked' : ''}>${label}</label>`;
      return { blocking: false, html: `<div class="notice">Clocks in ${where} went back that night, so ${esc(d.time)} happened twice. Which was it? If nobody knows, the first is the usual guess.${opt(0, 'The first, before the clocks went back (' + offsetLabel(list[0].offset) + ')')}${opt(1, 'The second, an hour later (' + offsetLabel(list[1].offset) + ')')}</div>` };
    }
    return { html: '', blocking: false };
  }

  function render() {
    if (step === 'confirm') return renderConfirm();
    const who = step, d = draft[who], first = who === 'a';
    const intro = first
      ? (opts.mode === 'existing'
        ? 'This garden was started before the charts. Enter the two births to give it its sky. You can also do it later.'
        : 'Two births make a garden. The sky at the moment each of you was born shapes the egg, the creature that hatches from it, and the home around you both.')
      : 'Now the other person: a partner, a friend, a sibling, anyone you like. Ask them before you use their birth details.';
    page.innerHTML = `
      <p class="step">Step ${first ? 1 : 2} of 3</p>
      <h2 class="name">${first ? 'You' : 'The other person'}</h2>
      <p>${intro}</p>
      <label class="field"><span>Name</span><small>What the game calls ${first ? 'you' : 'them'}. A nickname is fine.</small>
        <input type="text" id="f-name" autocomplete="off" maxlength="40" value="${esc(d.name)}"></label>
      <label class="field"><span>Birth date</span><small>Places the Sun, the Moon and the planets.</small>
        <input type="date" id="f-date" min="1900-01-01" max="${today()}" value="${esc(d.date)}"></label>
      <div class="field"><span>Birth time</span><small>Gives the rising sign and the houses. Without it the game leaves those out and says so, and everything still works.</small>
        <input type="time" id="f-time" value="${esc(d.time)}" ${d.unknown ? 'disabled' : ''}>
        <label class="check"><input type="checkbox" id="f-unknown" ${d.unknown ? 'checked' : ''}>I don’t know the time</label></div>
      <div class="field"><span>Birthplace</span><small>Sets the time zone and the sky overhead. The list of places is on your phone, so nothing you type is sent anywhere.</small>
        <div id="f-place-box"></div><p class="credit">${esc(PLACES_CREDIT)}</p></div>
      <div id="f-clock"></div>
      <div class="problems" id="f-problems" role="alert"></div>
      <div class="row">${first ? (opts.mode === 'existing' ? '<button id="f-later">Later</button>' : '<button id="f-back">Back</button>') : '<button id="f-back">Back</button>'}<span class="grow"></span>${first && opts.mode !== 'existing' ? '<button id="f-sample">Try a sample couple</button>' : ''}<button class="primary" id="f-next">Next</button></div>`;
    renderPlace();
    renderClock();
    const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    on('f-name', 'input', e => { d.name = e.target.value; });
    on('f-date', 'change', e => { d.date = e.target.value; d.choice = 0; renderClock(); });
    on('f-time', 'change', e => { d.time = e.target.value; d.choice = 0; renderClock(); });
    on('f-unknown', 'change', e => { d.unknown = e.target.checked; $('f-time').disabled = d.unknown; renderClock(); });
    on('f-back', 'click', () => { if (first) { close(); opts.onBack?.(); } else { step = 'a'; render(); } });
    on('f-later', 'click', () => { close(); opts.onLater?.(); });
    on('f-sample', 'click', () => { draft = JSON.parse(JSON.stringify(SAMPLE)); sample = true; toConfirm(); });
    on('f-next', 'click', () => {
      d.name = $('f-name').value; d.date = $('f-date').value; d.time = $('f-time').value;
      const problems = birthProblems(record(d));
      if (clockCheck(d).blocking) problems.push('Choose what to do about the clock change.');
      if (problems.length) { $('f-problems').innerHTML = problems.map(esc).join('<br>'); return; }
      if (first) { step = 'b'; render(); scrollTo(0, 0); root.scrollTop = 0; } else toConfirm();
    });
    if (!d.name) setTimeout(() => $('f-name')?.focus({ preventScroll: true }), 50);
  }
  function renderClock() {
    const d = draft[step], box = $('f-clock'); if (!box) return;
    box.innerHTML = clockCheck(d).html;
    for (const r of box.querySelectorAll('input[name=dst]')) r.onchange = () => { d.choice = +r.value; };
    const gap = box.querySelector('[data-gap]');
    if (gap) gap.onclick = () => { d.time = gap.dataset.gap; $('f-time').value = d.time; renderClock(); };
  }
  function renderPlace() {
    const d = draft[step], box = $('f-place-box');
    if (d.place) {
      box.innerHTML = `<div class="chosen"><div><b>${esc(d.place.name)}</b><br><span class="soft">${esc(placeLabel(d.place).split(', ').slice(1).join(', '))}</span></div><button id="f-change">Change</button></div>`;
      $('f-change').onclick = () => { d.place = null; d.choice = 0; renderPlace(); renderClock(); $('f-place')?.focus(); };
      return;
    }
    box.innerHTML = `<input type="text" id="f-place" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Start typing a town or city" aria-describedby="f-hint"><div class="soft" id="f-hint"></div><ul class="results" id="f-results" hidden></ul>`;
    const input = $('f-place');
    input.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => search(input.value), 140); });
    loadPlaces().catch(e => { $('f-hint') && ($('f-hint').textContent = 'The list of places could not be opened: ' + e.message); });
  }
  async function search(q) {
    const hint = $('f-hint'), list = $('f-results');
    if (!list) return;
    if (q.trim().length < 2) { list.hidden = true; hint.textContent = ''; return; }
    hint.textContent = 'Looking…';
    let P; try { P = await loadPlaces(); } catch (e) { hint.textContent = 'The list of places could not be opened: ' + e.message; return; }
    if ($('f-place')?.value !== q) return;
    const res = searchPlaces(P, q, 8);
    hint.textContent = res.length ? 'Choose one. Add a comma and a region or country to narrow it (“Springfield, Illinois”).' : 'Nothing found yet. Try the nearest town, another spelling, or add the country after a comma.';
    list.hidden = !res.length;
    list.innerHTML = res.map((p, i) => `<li><button data-i="${i}">${esc(p.name)}${p.via ? ' <span class="soft">(' + esc(p.via) + ')</span>' : ''}<small>${esc(placeLabel(p).split(', ').slice(1).join(', ') || p.country)}</small></button></li>`).join('');
    for (const b of list.querySelectorAll('button')) b.onclick = () => {
      const p = res[+b.dataset.i];
      draft[step].place = { name: p.name, region: p.region, country: p.country, countryCode: p.countryCode, lat: p.lat, lon: p.lon, tz: p.tz };
      draft[step].choice = 0; renderPlace(); renderClock();
    };
  }

  function toConfirm() {
    try { charts = { a: natal(record(draft.a), draft.a.choice), b: natal(record(draft.b), draft.b.choice), choice: { a: draft.a.choice, b: draft.b.choice } }; }
    catch (e) { $('f-problems') && ($('f-problems').textContent = 'The chart could not be worked out: ' + e.message); return; }
    step = 'confirm'; render(); root.scrollTop = 0;
  }
  function summaryLine(c) {
    const sign = k => SIGNS[signOf(c.lon[k])];
    const moon = c.uncertain.moon ? 'Moon in ' + SIGNS[c.uncertain.moon[0]] + ' or ' + SIGNS[c.uncertain.moon[1]] : 'Moon in ' + sign('moon');
    return 'Sun in ' + sign('sun') + ' · ' + moon + ' · ' + (c.lon.asc != null ? sign('asc') + ' rising' : 'rising sign needs a birth time');
  }
  function bornLine(d, c) {
    const t = d.unknown ? 'time unknown' : new Date('1970-01-01T' + d.time + ':00Z').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) + ' (' + offsetLabel(c.offset) + ')';
    const date = new Date(d.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    return date + ', ' + t + ', ' + placeLabel(d.place);
  }
  function renderConfirm() {
    const A = draft.a, B = draft.b;
    page.innerHTML = `
      <p class="step">Step 3 of 3</p>
      <h2 class="name">Your two charts</h2>
      <p>${sample ? 'A sample couple, made up for trying the game. ' : ''}Here is the sky at each birth. Have a look before you begin; the chart is always there later under <b>Our chart</b>.</p>
      <div class="pair">${['a', 'b'].map(k => `<div class="who-card"><h3 class="name"><span class="dot" style="background:${COLOURS[k]}"></span>${esc(draft[k].name)}</h3><p>${esc(summaryLine(charts[k]))}</p><p class="soft">${esc(bornLine(draft[k], charts[k]))}</p></div>`).join('')}</div>
      <div class="row" style="margin-top:4px"><button id="f-chart">See the full chart</button></div>
      <div class="optin"><label class="check"><input type="checkbox" id="f-sync" ${sync ? 'checked' : ''}><b>Also keep our births with my account</b></label>
        <p>Your garden is already kept with your account, so an update or a new phone finds it. The births are left out of that copy unless you tick this. Ticked, they are kept there too, in a place only you can open.${sample ? '' : ' Tick it only if ' + esc(B.name) + ' is happy for their birth details to be kept there as well.'} You can change this any time in the Garden menu.</p></div>
      <div class="row"><button id="f-back">Back</button><span class="grow"></span><button class="primary" id="f-begin">Begin</button></div>`;
    $('f-chart').onclick = () => openChart({ birth: { a: record(A), b: record(B) }, charts });
    $('f-sync').onchange = e => { sync = e.target.checked; };
    $('f-back').onclick = () => { step = sample ? 'a' : 'b'; if (sample) draft = { a: blank(), b: blank() }; sample = false; render(); };
    $('f-begin').onclick = () => {
      const birth = { a: record(A), b: record(B), enteredAt: new Date().toISOString(), ...(sample ? { sample: true } : {}) };
      close(); opts.onDone({ birth, charts, birthSync: sync });
    };
  }
  return { open, close, poss };
}
