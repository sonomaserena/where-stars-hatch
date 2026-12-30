import { CHOICES, LOOKS, settle } from '../core/tryout.js';
import { SKIN_TONES } from '../look/textileRegistry.js';
import { SPEED_CHECK, FEATURES, FOLK, PLACES, NATURAL, nextValue, optionsFor, needsRestart } from '../core/live-tests.js';

const tabs = ['You', 'Animals', 'Folk', 'World', 'Places', 'More'];
const views = ['Play', 'Body', 'Face', 'Hand', 'Animal', 'Resident', 'Lock'];
const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const btn = (text, click, active, label) => {
  const b = el('button', text);
  b.type = 'button'; b.onclick = click;
  if (active != null) b.setAttribute('aria-pressed', active);
  if (label) b.setAttribute('aria-label', label);
  return b;
};
const choose = (label, options, value, change) => {
  const select = el('select');
  select.setAttribute('aria-label', label);
  for (const [val, text] of options) select.append(new Option(text, val));
  select.value = value;
  select.onchange = () => change(select.value);
  return select;
};
const row = (...children) => { const r = el('div', '', 'tr-row'); r.append(...children); return r; };
const title = k => CHOICES[k][0];

export function testDrawer({ now, apply, camera, speed, remember, pref, advanced, launch, note, leave, runSpeed, runSwaps }) {
  const panel = el('section'), toggle = document.getElementById('testroom-btn');
  panel.id = 'live-tests'; panel.setAttribute('aria-label', 'Test room'); panel.hidden = true;
  document.body.append(panel);
  let tab = tabs.includes(pref.tab) ? pref.tab : 'You', folk = Object.hasOwn(FOLK, pref.folk) ? pref.folk : 'juniper';
  let feature = FEATURES.find(f => f.id === pref.feature) || FEATURES[0];
  let step = feature && pref.feature === feature.id && feature.steps[pref.step] ? pref.step : -1;
  let view = 'Play', lastView = 'Play', cycle = '', timer, rate = 1, busy = false, detail = 'family', season = now.season;
  const msg = el('div', '', 'tr-msg'); msg.setAttribute('role', 'status');
  const entry = { ...now };
  const persist = () => remember({ tab, folk, feature: step < 0 ? null : feature.id, step });
  const lens = name => { view = name; camera.set(name); };
  const pace = n => { rate = n; speed(n); };
  const stop = () => { clearInterval(timer); cycle = ''; };
  const hide = () => {
    stop(); pace(1); lastView = view; lens('Play'); panel.hidden = true;
    document.body.classList.remove('testing');
    toggle.textContent = step < 0 ? 'Test' : 'Test · ' + (step+1);
    toggle.setAttribute('aria-expanded', 'false');
  };
  const show = () => {
    if (panel.hidden && view === 'Play' && lastView !== 'Lock') lens(lastView);
    panel.hidden = false; document.body.classList.add('testing');
    toggle.textContent = 'Hide'; toggle.setAttribute('aria-expanded', 'true'); render();
  };
  const message = text => { msg.textContent = text || ''; };
  async function change(patch, place, done) {
    if (busy) return;
    const settled = settle({ ...now, ...patch, ...(place ? { place } : {}) });
    if (needsRestart(now, settled.choices)) { stop(); advanced(settled.choices, Object.keys(patch)[0]); return; }
    busy = true; panel.setAttribute('aria-busy', 'true');
    message('Changing…');
    try {
      const info = await apply(settled.choices, place);
      message(info || settled.note);
      done?.();
      persist();
    } catch (err) { stop(); message(err.message); }
    finally { busy = false; panel.removeAttribute('aria-busy'); if (!panel.hidden) render(); }
  }
  function spin(k) {
    const was = cycle; stop();
    if (was !== k) {
      cycle = k;
      timer = setInterval(() => {
        if (!busy && !document.hidden && rate) change({ [k]: nextValue(now, k, 1) });
      }, 2600);
    }
    render();
  }
  function picker(k, label = title(k)) {
    const options = optionsFor(now, k);
    if (options.length < 2) return el('small', 'This one moves in its own time.');
    const move = dir => { stop(); change({ [k]: nextValue(now, k, dir) }); };
    return row(el('strong', label), btn('‹', () => move(-1), null, 'Previous ' + label),
      choose(label, options.map(([v,t]) => [v, k === 'hands' && v === 'repeat' ? 'Grip loop' : v ? t : 'Natural']), now[k], val => { stop(); change({ [k]: val }); }),
      btn('›', () => move(1), null, 'Next ' + label));
  }
  function guide(i) {
    stop(); pace(1);
    const check = feature.steps[i];
    if (!check) { step = -1; message(''); persist(); render(); return; }
    change(check.patch, check.place, () => {
      tab = feature.tab; step = i; lens(check.view || 'Play');
      if (check.play) hide();
    });
  }
  function render() {
    const grip = el('div', '', 'tr-grip');
    let y;
    grip.onpointerdown = e => { y = e.clientY; grip.setPointerCapture(e.pointerId); };
    grip.onpointerup = e => { if (e.clientY - y > 18) hide(); };
    const nav = row(...tabs.map(t => btn(t, () => {
      stop(); message(''); tab = t; season = now.season;
      if (view !== 'Lock') lens(t === 'Animals' ? 'Animal' : t === 'You' ? step >= 0 ? feature.steps[step].view || 'Play' : 'Body' : 'Play');
      persist(); render();
    }, tab === t)));
    nav.classList.add('tr-tabs');
    panel.replaceChildren(grip, nav);
    if (step >= 0 && tab === feature.tab) {
      const check = feature.steps[step];
      const line = row(btn('‹', () => guide(step-1), null, 'Previous check'), el('span', (step+1) + '/' + feature.steps.length + '  ' + check.title),
        btn(step+1 === feature.steps.length ? 'Finish' : 'Next', () => guide(step+1)));
      line.classList.add('tr-guide'); panel.append(line);
    }
    panel.append(msg);
    if (tab === 'You') {
      const strip = row(...CHOICES.skin[1].map(([key,label], i) => {
        const b = btn('', () => { stop(); change({ skin: key }); }, key === now.skin, label);
        b.style.setProperty('--swatch', SKIN_TONES[i][1]); return b;
      }));
      strip.classList.add('tr-swatches');
      const name = CHOICES.skin[1].find(([v]) => v === now.skin)[1];
      panel.append(row(el('strong', name + ' skin'), btn(cycle ? 'Stop' : 'Cycle skins', () => spin('skin'), cycle === 'skin')), strip, picker('hair', 'Hair'), picker('haircolour', 'Hair colour'),
        btn(cycle === 'haircolour' ? 'Stop' : 'Cycle hair colours', () => spin('haircolour'), cycle === 'haircolour'),
        ...(CHOICES.outfit[1].length > 1 ? [picker('outfit', 'Clothes')] : []), picker('pose', 'Pose'), picker('hands', 'Hands'));
    } else if (tab === 'Animals') {
      if (!['hatchling','budling'].includes(now.age)) panel.append(btn('Choose a new age', () => advanced(now, 'age')));
      else {
        const keys = ['family', 'mood', 'move', ...LOOKS];
        panel.append(row(choose('Change', keys.map(k => [k, title(k)]), detail, k => { detail = k; stop(); render(); }),
          btn(cycle ? 'Stop' : 'Cycle animals', () => spin('family'), !!cycle)),
          picker(detail, detail === 'family' ? 'Animal' : 'Try'), picker('age'));
      }
    } else if (tab === 'Folk') {
      const visit = key => change({}, FOLK[key][1], () => { folk = key; lens('Resident'); });
      panel.append(row(choose('Resident', Object.entries(FOLK).map(([k,[t]]) => [k,t]), folk, visit), btn('Visit', () => visit(folk))), picker(folk, 'Pose'));
      if (FOLK[folk][2]) panel.append(picker(FOLK[folk][2], 'Face'));
    } else if (tab === 'World') {
      panel.append(picker('light'), picker('weather'),
        row(choose('Season', CHOICES.season[1], season, v => { season = v; render(); }),
          season !== now.season ? btn('Restart in season', () => launch({ ...now, season })) :
          btn(now.clock === 'hold' ? 'Let time pass' : 'Hold this light', () => change({ clock: now.clock === 'hold' ? 'pass' : 'hold' }))));
    } else if (tab === 'Places') {
      const grid = el('div', '', 'tr-grid');
      for (const [k, name] of Object.entries(PLACES)) grid.append(btn(name, () => change({}, k, hide)));
      panel.append(grid);
    } else {
      if (FEATURES.length) panel.append(row(...(step >= 0 ? [btn('End checklist', () => guide(-1))] : FEATURES.map(f => btn('Test ' + f.title.toLowerCase(), () => launch(f.start, f))))));
      panel.append(row(btn('Two-minute speed test', () => runSpeed(false)), btn('Long speed test', () => runSpeed(true))), el('p', SPEED_CHECK));
      if (runSwaps) panel.append(row(btn('Clothes test, about 40 seconds', async () => {
        if (busy) return; busy = true; hide();
        try { await runSwaps(); } catch (err) { show(); message(err.message); } finally { busy = false; }
      })));
      panel.append(row(btn('All choices', () => advanced(now)), btn('Restart garden', () => launch(now))), row(btn('Back to my garden', leave)));
    }
    const tools = row(choose('Camera', views.map(v => [v, v === 'Play' ? 'Camera' : v === 'Lock' ? 'Lock view' : v]), view, v => { lens(v); render(); }),
      btn(rate ? 'Pause' : 'Play', () => { pace(rate ? 0 : 1); render(); }, !rate),
      btn('Slow', () => { pace(rate === 0.25 ? 1 : 0.25); render(); }, rate === 0.25),
      btn('Reset', () => { stop(); pace(1); lens('Play'); step = -1; season = now.season; change({ ...NATURAL, skin: entry.skin, weather: entry.weather, light: entry.light, clock: entry.clock }); }));
    tools.classList.add('tr-tools'); panel.append(tools);
    const fold = btn(['Body', 'Face', 'Hand', 'Animal', 'Resident'].includes(view) ? 'Drag to turn · Pinch to zoom · Hide' : 'Hide controls', hide);
    fold.className = 'tr-hide'; panel.append(fold);
  }
  toggle.setAttribute('aria-controls', panel.id);
  toggle.onclick = () => panel.hidden ? show() : hide();
  hide();
  if (step >= 0) lens(feature.steps[step].view || 'Play');
  else if (pref.open && tab === 'You') lens(now.hands ? 'Hand' : 'Body');
  else if (pref.open && tab === 'Animals') lens('Animal');
  message(note());
  if (pref.open || step >= 0) show();
  let height = panel.offsetHeight;
  new ResizeObserver(() => { height = panel.offsetHeight; }).observe(panel);
  return { hide, show, get folk() { return folk; }, get height() { return panel.hidden ? 0 : height; }, change };
}
