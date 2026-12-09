// Our chart (design 6): the pair's chart, one tap away. Wheel is for exploring: tap a planet for its
// placement, or an aspect line to light up both ends. List is for reading everything: each person's
// planets, signs and degrees, houses where known, and the aspects between them with their orbs. Both
// views use the same charts, and anything that depends on an unknown birth time is marked.
import { PLANETS, NAME, GLYPH, SIGNS, SIGN_GLYPH, ASPECTS, CHART_VERSION, signOf, houseOf, points, synastry, overlays, degText, orbText } from '../core/chart.js';
import { offsetLabel } from '../core/birth.js';
import { placeLabel } from '../core/places.js';
import { COLOURS } from './births.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const poss = n => n + (/s$/i.test(n) ? '’' : '’s');
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const FLOW = new Set(['trine', 'sextile']), TENSE = new Set(['square', 'opposition']);
const aspColour = t => FLOW.has(t) ? '#4f8f88' : TENSE.has(t) ? '#c96872' : '#4a3f5c';
const aspGlyph = t => ASPECTS.find(a => a.type === t).glyph;

let bound = false;
export function openChart({ birth, charts }, { aspect = null, moon = null, point = null } = {}) {
  const names = { a: birth.a.name, b: birth.b.name }, C = { a: charts.a, b: charts.b };
  const asp = synastry(C.a, C.b);
  $('chart-title').textContent = names.a + ' and ' + names.b;
  $('wheel').innerHTML = wheel(C, names, asp) + '<div id="wheel-read" aria-live="polite">Tap a planet, or a line between two of them.</div>';
  $('chart-list').innerHTML = list(birth, C, names, asp);
  const veil = $('chart');
  veil.hidden = false; veil.querySelector('.sheet').scrollTop = 0;
  setTab('wheel');
  const svg = $('wheel').querySelector('svg');
  svg.addEventListener('click', e => {
    const pt = e.target.closest('[data-pt]'), ln = e.target.closest('[data-asp]');
    for (const el of svg.querySelectorAll('.lit')) el.classList.remove('lit');
    svg.classList.remove('focus');
    if (pt) { const [w, p] = pt.dataset.pt.split(':'); readPoint(w, p); }
    else if (ln) readAspect(+ln.dataset.asp);
    else $('wheel-read').textContent = 'Tap a planet, or a line between two of them.';
  });
  // Show me (Mrs. Birdsong, D-022): open at her contact, both placements and the line between them lit
  if (aspect != null && asp[aspect]) readAspect(aspect);
  // Look Closer's markings (D-025): the Moon that made the mark, or both when they share one
  if (moon === 'a' || moon === 'b') readPoint(moon, 'moon');
  if (point) readPoint(point[0], point[1]);   // one person's planet, e.g. ['a', 'venus']
  if (moon === 'both') {
    light('[data-pt="a:moon"]'); light('[data-pt="b:moon"]');
    $('wheel-read').innerHTML = ['a', 'b'].map(w => `<b>${esc(poss(names[w]))} Moon</b> · ${degText(C[w].lon.moon)}${C[w].uncertain?.moon ? ` <span class="flag">could be ${SIGNS[C[w].uncertain.moon[1]]}</span>` : ''}`).join('<br>');
  }
  if (!bound) {
    bound = true;
    for (const b of veil.querySelectorAll('[data-tab]')) b.onclick = () => setTab(b.dataset.tab);
    veil.querySelector('[data-close]').onclick = () => { veil.hidden = true; };
    veil.addEventListener('click', e => { if (e.target === veil) veil.hidden = true; });
  }

  function light(sel) { svg.classList.add('focus'); for (const el of svg.querySelectorAll(sel)) el.classList.add('lit'); }
  function readPoint(w, p) {
    const o = w === 'a' ? 'b' : 'a', c = C[w], lon = c.lon[p];
    const house = houseOf(c, lon), theirs = houseOf(C[o], lon);
    const mine = asp.map((x, i) => [x, i]).filter(([x]) => (w === 'a' ? x.a : x.b) === p);
    light(`[data-pt="${w}:${p}"]`); for (const [, i] of mine) light(`[data-asp="${i}"]`);
    for (const [x] of mine) light(`[data-pt="${o}:${w === 'a' ? x.b : x.a}"]`);
    const unsure = c.uncertain?.[p] ? ` <span class="flag">could be ${SIGNS[c.uncertain[p][1]]}</span>` : '';
    $('wheel-read').innerHTML = `<b>${esc(poss(names[w]))} ${NAME[p]}</b> · ${degText(lon)}${c.retro?.[p] ? ' · retrograde' : ''}${unsure}`
      + (house ? `<br>${ord(house)} house in ${esc(poss(names[w]))} chart` : '') + (theirs ? (house ? ', ' : '<br>') + `${ord(theirs)} house in ${esc(poss(names[o]))}` : '')
      + (mine.length ? '<br>' + mine.map(([x]) => `${x.type} ${esc(poss(names[o]))} ${NAME[w === 'a' ? x.b : x.a]} (${orbText(x.orb)})${x.timeDependent ? ' <span class="flag">depends on the time</span>' : ''}`).join('; ') : '<br>No close aspects to ' + esc(poss(names[o])) + ' chart.');
  }
  function readAspect(i) {
    const x = asp[i];
    light(`[data-asp="${i}"]`); light(`[data-pt="a:${x.a}"]`); light(`[data-pt="b:${x.b}"]`);
    $('wheel-read').innerHTML = `<b>${esc(poss(names.a))} ${NAME[x.a]} ${aspGlyph(x.type)} ${x.type} ${esc(poss(names.b))} ${NAME[x.b]}</b><br>${degText(C.a.lon[x.a])} and ${degText(C.b.lon[x.b])}, ${orbText(x.orb)} from exact${x.timeDependent ? ' <span class="flag">depends on the time</span>' : ''}`;
  }
}
function setTab(t) {
  for (const b of $('chart').querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === t);
  $('wheel').hidden = t !== 'wheel'; $('chart-list').hidden = t !== 'list';
}

// spread glyphs that would overlap round the ring, keeping their order
function spread(items, gap) {
  const s = items.map(x => ({ ...x, at: x.lon })).sort((p, q) => p.lon - q.lon);
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i = 0; i < s.length; i++) {
      const p = s[i], q = s[(i + 1) % s.length];
      if (s.length < 2) break;
      const d = ((q.at - p.at) % 360 + 360) % 360;
      if (d < gap) { const push = (gap - d) / 2 + 0.01; p.at -= push; q.at += push; moved = true; }
    }
    if (!moved) break;
  }
  return s;
}
function wheel(C, names, asp) {
  const c = 200, ref = C.a.lon.asc ?? 0, rad = d => (180 + d - ref) * Math.PI / 180;
  const xy = (lon, r) => [c + r * Math.cos(rad(lon)), c - r * Math.sin(rad(lon))].map(n => n.toFixed(1));
  const R = { outer: 196, sign: 170, b: 152, mid: 134, a: 114, inner: 96 };
  let g = `<svg viewBox="0 0 400 400" role="img" aria-label="Chart wheel: the signs round the outside, ${esc(names.b)}’s planets in the outer ring, ${esc(names.a)}’s in the inner ring, and lines for the aspects between them">`;
  g += `<style>.focus .ln{opacity:.12}.focus .pt{opacity:.35}.focus .lit{opacity:1!important}.ln.lit .vis{stroke-width:3.2}</style>`;
  g += `<circle cx="${c}" cy="${c}" r="${R.outer}" fill="#fffdf7" stroke="#4a3f5c" stroke-width="1.4"/>`;
  for (const r of [R.sign, R.mid, R.inner]) g += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#4a3f5c" stroke-width="${r === R.sign ? 1.2 : 0.7}"/>`;
  // the signs, and their boundaries (the house cusps too, in whole-sign houses)
  const tint = ['#f6dccf', '#e3ecd2', '#fbf1cf', '#e4ddf3'];
  for (let s = 0; s < 12; s++) {
    const a0 = rad(s * 30), a1 = rad(s * 30 + 30);
    const p = (a, r) => (c + r * Math.cos(a)).toFixed(1) + ' ' + (c - r * Math.sin(a)).toFixed(1);
    g += `<path d="M${p(a0, R.sign)} L${p(a0, R.outer)} A${R.outer} ${R.outer} 0 0 0 ${p(a1, R.outer)} L${p(a1, R.sign)} A${R.sign} ${R.sign} 0 0 1 ${p(a0, R.sign)}Z" fill="${tint[s % 4]}" stroke="#4a3f5c" stroke-width=".7"/>`;
    const [x, y] = xy(s * 30 + 15, (R.sign + R.outer) / 2);
    g += `<text x="${x}" y="${y}" font-size="15" text-anchor="middle" dominant-baseline="central" fill="#4a3f5c">${SIGN_GLYPH[s]}</text>`;
    const [x0, y0] = xy(s * 30, R.mid), [x1, y1] = xy(s * 30, R.sign);
    g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#4a3f5c" stroke-width=".4" opacity=".5"/>`;
  }
  // the rising axis of the inner chart
  if (C.a.lon.asc != null) { const [x0, y0] = xy(C.a.lon.asc, R.outer), [x1, y1] = xy(C.a.lon.asc + 180, R.outer); g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${COLOURS.a}" stroke-width=".8" stroke-dasharray="3 4" opacity=".6"/>`; }
  // aspect lines, faint ones first
  asp.map((x, i) => [x, i]).reverse().forEach(([x, i]) => {
    const [x0, y0] = xy(C.a.lon[x.a], R.inner), [x1, y1] = xy(C.b.lon[x.b], R.inner), w = 0.7 + Math.min(1.6, x.strength / 6);
    g += `<g class="ln" data-asp="${i}"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="transparent" stroke-width="12"/><line class="vis" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${aspColour(x.type)}" stroke-width="${w.toFixed(2)}" ${x.timeDependent ? 'stroke-dasharray="4 3"' : ''} opacity=".75"/></g>`;
  });
  // the planets: person A inside, person B outside
  for (const [w, r0, r1, rg] of [['a', R.inner, R.mid, R.a], ['b', R.mid, R.sign, R.b]]) {
    for (const p of spread(points(C[w]).map(k => ({ k, lon: C[w].lon[k] })), 9.5)) {
      const [tx0, ty0] = xy(p.lon, w === 'a' ? r0 : r1), [tx1, ty1] = xy(p.lon, w === 'a' ? r0 + 6 : r1 - 6), [x, y] = xy(p.at, rg);
      const angle = p.k === 'asc' || p.k === 'mc';
      g += `<g class="pt" data-pt="${w}:${p.k}"><line x1="${tx0}" y1="${ty0}" x2="${tx1}" y2="${ty1}" stroke="${COLOURS[w]}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="11" fill="#fffdf7" stroke="${COLOURS[w]}" stroke-width="${C[w].uncertain?.[p.k] ? '1.2" stroke-dasharray="2 2' : '1.2'}"/><text x="${x}" y="${y}" font-size="${angle ? 9 : 14}" font-weight="${angle ? 800 : 400}" text-anchor="middle" dominant-baseline="central" fill="${COLOURS[w]}">${GLYPH[p.k]}</text><circle cx="${x}" cy="${y}" r="15" fill="transparent"/></g>`;
    }
  }
  g += `<text x="${c}" y="${c - 8}" font-size="11" text-anchor="middle" fill="${COLOURS.a}" font-family="Nunito,sans-serif" font-weight="800">● ${esc(names.a)} inside</text><text x="${c}" y="${c + 10}" font-size="11" text-anchor="middle" fill="${COLOURS.b}" font-family="Nunito,sans-serif" font-weight="800">● ${esc(names.b)} outside</text>`;
  return g + '</svg>';
}

function list(birth, C, names, asp) {
  let h = '';
  for (const w of ['a', 'b']) {
    const c = C[w], b = birth[w];
    const when = new Date(b.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) + ', ' + (b.time ? b.time + ' local time (' + offsetLabel(c.offset) + ')' : 'time unknown, cast for noon');
    h += `<h3 class="name"><span class="dot" style="background:${COLOURS[w]}"></span>${esc(names[w])}</h3><p class="soft">${esc(when)} · ${esc(placeLabel(b.place))}</p><table>`;
    for (const p of points(c)) {
      const house = houseOf(c, c.lon[p]);
      h += `<tr><td class="g" style="color:${COLOURS[w]}">${GLYPH[p]}</td><td>${NAME[p]}</td><td>${degText(c.lon[p])}${c.retro?.[p] ? ' <span class="soft">R</span>' : ''}${c.uncertain?.[p] ? ` <span class="flag">or ${SIGNS[c.uncertain[p][1]]}</span>` : ''}</td><td class="n">${house && p !== 'asc' ? ord(house) + ' house' : ''}</td></tr>`;
    }
    h += '</table>';
    if (!c.timeKnown) h += `<p class="soft">Without a birth time there is no rising sign, Midheaven or houses, and the Moon’s degree could be several degrees either way.${Object.keys(c.uncertain || {}).length ? ' Marked placements could be in the next sign, depending on the time.' : ''}</p>`;
  }
  h += `<h3 class="name">Between you</h3><table class="asp">`;
  for (const x of asp) h += `<tr><td><span style="color:${COLOURS.a}">${GLYPH[x.a]}</span> ${esc(poss(names.a))} ${NAME[x.a]} <b style="color:${aspColour(x.type)}">${aspGlyph(x.type)} ${x.type}</b> <span style="color:${COLOURS.b}">${GLYPH[x.b]}</span> ${esc(poss(names.b))} ${NAME[x.b]}${x.timeDependent ? ' <span class="flag">depends on the time</span>' : ''}</td><td class="n">${orbText(x.orb)}</td></tr>`;
  h += '</table>';
  for (const [w, o] of [['a', 'b'], ['b', 'a']]) {
    const ov = overlays(C[w], C[o]);
    if (!ov.length) continue;
    h += `<h3 class="name">${esc(poss(names[o]))} planets in ${esc(poss(names[w]))} houses</h3><table>` + ov.map(x => `<tr><td class="g" style="color:${COLOURS[o]}">${GLYPH[x.planet]}</td><td>${NAME[x.planet]}</td><td class="n">${ord(x.house)} house</td></tr>`).join('') + '</table>';
  }
  h += `<p class="soft" style="margin-top:14px">Tropical zodiac, whole-sign houses. Positions are worked out on this phone (${esc(CHART_VERSION)}) and agree with NASA JPL’s ephemeris to within twenty arcseconds. Comparing with a chart website? Signs and degrees should match to the minute; houses can differ, because many sites use Placidus houses.</p>`;
  return h;
}
