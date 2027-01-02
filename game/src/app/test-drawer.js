import { measurePlay } from './play-measure.js';
import { TEATIME, FITTINGS, DOOR, DOOR_PAIRS, NEARBY, CONTROLS, CARRIED, TOGETHER, walkingPairs, ANGLER_TIMES, anglerTime, gamesFor, CHOICES, LOOKS, settle } from '../core/tryout.js';
import { SKIN_TONES } from '../look/textileRegistry.js';
import { SPEED_CHECK, FEATURES, ACTIVE_FEATURES, COMPARE, FOLK, PLACES, NATURAL, nextValue, optionsFor, needsRestart } from '../core/live-tests.js';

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

export function testDrawer({ now, apply, founder, pilot, camera, speed, remember, pref, advanced, launch, note, leave, runSpeed, runSwaps }) {
  const panel = el('section'), toggle = document.getElementById('testroom-btn');
  panel.id = 'live-tests'; panel.setAttribute('aria-label', 'Test room'); panel.hidden = true;
  document.body.append(panel);
  let tab = tabs.includes(pref.tab) ? pref.tab : 'You', folk = Object.hasOwn(FOLK, pref.folk) ? pref.folk : 'juniper';
  let feature = ACTIVE_FEATURES.find(f => f.id === pref.feature) || ACTIVE_FEATURES[0];
  let step = feature && !feature.retired && pref.feature === feature.id && feature.steps[pref.step] ? pref.step : -1;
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
  // Walking together B: what the little one is up to and what to look for, with the panel out of the way. Nothing counts down while the panel is open.
  const card = (HOST === 'web' || ACTIVE_FEATURES.some(f => f.controls)) && el('section'), says = el('p'), todo = el('p', '', 'todo');
  let shown = '';
  // Carrying them: the same moment over again, or with the next animal
  const lift = patch => { stop(); hide(); done = false; lens('Play'); change({ carry: now.carry, affection: '', pause: '', pebble: '', mood: '', move: '', pose: '', hands: '', ...patch }, (patch?.carry || now.carry) === 'home' ? 'dock' : 'garden', hide, 'carry'); };
  // Lying in the grass, and brushing (2.15)
  const settleDown = patch => { stop(); hide(); done = false; lens('Play'); change({ affection: now.affection, carry: '', pause: '', pebble: '', mood: '', move: '', pose: '', hands: '', ...patch }, 'garden', hide, patch?.affection || now.affection); };
  // Our door (3.2): a pretend pair's two stars, from a place that doesn't move, or from the path
  let been = false, swung = 0;
  const front = patch => { stop(); hide(); done = been = false; swung++; change({ door: now.door || 'look', carry: '', affection: '', pause: '', pebble: '', mood: '', move: '', pose: '', hands: '', ...patch }, 'doorstep', () => { hide(); if (now.door !== 'dark') lens('Door'); }); };
  const closer = btn('From the path', () => lens(view === 'Door' ? 'Play' : 'Door'));
  // Tea at home (3.3): each time it's asked for, you're looking at the kitchen again, or at the first of the new things
  let brewed = false, left = false, was = '', ask = null, thing = 0;
  const brew = patch => { stop(); hide(); lens('Play'); change({ tea: now.tea || 'make', carry: '', affection: '', pause: '', pebble: '', mood: '', move: '', pose: '', hands: '', rug: '', ...patch }, 'cottage', () => { hide(); brewed = left = false; was = ''; thing = 0; ask = now.tea === 'look' ? FITTINGS[0] : now.tea === 'make' ? {} : 'kitchen'; }); };
  let done = false;
  const again = patch => { if (now.tea && !Object.hasOwn(patch || {}, 'pause')) return brew(patch); if (now.door && !Object.hasOwn(patch || {}, 'pause')) return front(patch); if (now.affection && !Object.hasOwn(patch || {}, 'pause')) return settleDown(patch); if (now.carry && !Object.hasOwn(patch || {}, 'pause')) return lift(patch); if(now.pebble && !Object.hasOwn(patch||{},'pause')) return replay(patch); stop(); lens('Play'); change({ pebble:"", pause: now.pause, mood: '', move: '', pose: '', ...patch }, 'doorstep', hide); };
  const nextPair = () => { if (now.tea) { thing = (thing + 1) % FITTINGS.length; ask = FITTINGS[thing]; return; } if (now.door) { const i = DOOR_PAIRS.findIndex(([, p]) => Object.keys(p).every(k => p[k] === now[k])); return front(DOOR_PAIRS[(i + 1) % DOOR_PAIRS.length][1]); } if (now.carry) { const all = ['fox', 'bear', 'bunny', 'axolotl']; return lift({ family: all[(all.indexOf(now.family) + 1) % 4] }); } const { family, age } = walkingPairs[(walkingPairs.findIndex(p => p.family === now.family && p.age === now.age) + 1) % walkingPairs.length]; again({ family, age }); };
  const onward = btn('Next check', () => guide(step+1)), another = btn('Next animal', nextPair), controlling = () => step >= 0 && !!feature.controls; let seen = {};
  const keys = el('div');
  if (card) {
    card.id = 'nearby-test'; card.hidden = true; card.setAttribute('aria-label', 'What to look for'); says.setAttribute('role', 'status');
    const style = el('style', `#nearby-test{position:fixed;z-index:17;top:calc(env(safe-area-inset-top) + 58px);left:50%;transform:translateX(-50%);width:min(calc(100% - 20px),420px);padding:8px 10px;background:var(--paper);color:var(--ink);border-radius:16px;box-shadow:0 4px 18px #24163838;font-size:14px;line-height:1.25}#nearby-test[hidden]{display:none}#nearby-test p{margin:0 0 6px}#nearby-test p:empty{display:none}#nearby-test [role=status]{font-weight:800}#nearby-test div{display:flex;gap:6px}#nearby-test button{flex:1;min-height:44px;padding:2px 6px;border:1px solid var(--line);border-radius:13px;background:var(--paper2);color:inherit;font:inherit;font-weight:800}#nearby-test [hidden]{display:none!important}#nearby-test.low{top:auto;bottom:calc(env(safe-area-inset-bottom) + 6px)}#nearby-test.low p{display:none}#nearby-test.side{top:calc(env(safe-area-inset-top) + 6px);left:6px;transform:none;width:calc(100% - 158px);max-width:300px}#nearby-test.side button{font-size:13px;padding:2px}#nearby-test.stage{top:calc(env(safe-area-inset-top) + 6px);left:6px;transform:none;width:calc(100% - 190px);max-width:290px;pointer-events:none}#nearby-test.stage div,#nearby-test.stage .todo{display:none}#nearby-test.stage button{pointer-events:auto}@media(orientation:landscape){#nearby-test:not(.stage){left:6px;transform:none;width:32%;top:56px}}`);
    closer.hidden = true; keys.append(btn('Again', () => controlling() ? guide(step) : again()), closer, another, onward);
    card.append(todo, says, keys); document.head.append(style); document.body.append(card);
  }
  let run, result, lastPhase='', status='', savedRoute;
  const playing=()=>step>=0 && feature.game;
  const cancel=btn('Cancel',()=>run?.stop('Cancelled'));
  const startMeasure=()=>{
    if (busy || run) return;
    savedRoute=now.pebble;
    hide();
    change({pause:'',pebble:'garden',move:'',pose:'',mood:'',clock:'hold'},'dock',()=>{
      run=measurePlay(pilot,text=>{says.textContent=text;},report=>{
        result=JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(3):v);
        run=null;now.pebble=savedRoute;cancel.hidden=true;keys.hidden=false;tab='Animals';show();
      });
      keys.hidden=true;cancel.hidden=false;todo.textContent='Keep the garden in view.';
    });
  };
  const measure=btn('Measure both routes',startMeasure), measureNow=btn('Measure',startMeasure);
  function replay(patch={}) {
    stop();hide();lastPhase=status='';
    const route=patch.pebble||now.pebble, kind=patch.closeGame||now.closeGame;
    change({pause:'',move:'',pose:'',mood:'',...patch},'dock',hide,route==='natural'?null:kind);
  }
  const SAYS={
    stone:{garden:'Roll it back, or wait for a shy smile.',close:'Tap Play with the pebble.',ready:()=>'Tap or slide the pebble.',go:'Walking to the pebble.',
      replying:face=>face==='delighted'?'A delighted smile.':'Watch the little face.',
      shy:'A shy smile.',return:'Watch it roll back.',lift:'Picking it up.',bring:'Carrying it over.',lower:'Putting it down.',nose:'A little nudge.',roll:'Here it comes.'},
    copy:{garden:'Tap Turn round.',close:'Tap Play Copycat.',ready:face=>face==='confused'?'Not quite. Turn again.':'Tap yourself, or slide across.',go:'Walking over to face you.',
      replying:face=>face==='delighted'?'The same as you.':'Watch your little one.',
      watch:'It’s watching you.',miss:'It stops short on purpose.',check:'Not quite. Tap Turn again.',match:'The same as you.'}
  };
  function play(state) {
    if (!now.pebble && !run) return;
    const {phase,offer,away}=state, close=['entering','ready','replying'].includes(phase);
    const hideCard=!run && (away || !panel.hidden);
    if(card.hidden!==hideCard) card.hidden=hideCard;
    card.classList.toggle('stage',close);
    if (run) { run.tick(state); return; }
    const guided=playing(), words=SAYS[now.closeGame], said=words[phase];
    if (lastPhase && !phase) status=['return','replying','shy','match'].includes(lastPhase)?'Back in the garden. Walk or try Photo.':'Stopped. Stand still and try Again.';
    const line=busy?'Getting the next one ready…':offer?(now.pebble==='garden'||state.broken?words.garden:words.close):
      phase==='entering'?'Getting ready…':(typeof said==='function'?said(state.face):said) ||
      (phase?words.go:now.pebble==='natural'?'Natural play. An offer may come in its own time.':status||'Tap Again for a new offer.');
    lastPhase=phase;
    if (says.textContent!==line) says.textContent=shown=line;
    const instruction=guided&&!close?feature.steps[step].title:'';
    if (todo.textContent!==instruction) todo.textContent=instruction;
    onward.hidden=!guided||!feature.steps[step+1];
    measureNow.hidden=!guided||!feature.steps[step].measure;
  }
  if (pilot) {
    cancel.hidden=true;measureNow.hidden=true;keys.append(measureNow);card.append(cancel);
    for (const type of ['pagehide','visibilitychange']) addEventListener(type,()=>{if(document.hidden||type==='pagehide')run?.stop('Interrupted');});
  }
  /** Every frame: trial is where the comparison has got to (makeTrial in together.js), or null. away: indoors or looking closer */
  function watch(trial, away) {
    if (!card || now.tea || now.door || now.carry || now.affection || now.pebble || run || controlling()) return;
    const off = !trial || away || !panel.hidden, text = off ? '' : busy ? 'Getting the next one ready…' : NEARBY(trial, now);
    if (card.hidden !== off) card.hidden = off;
    if (!text || text === shown) return;
    says.textContent = shown = text;
    onward.hidden = step < 0 || !feature.steps[step+1];
    todo.textContent = step < 0 || feature.steps[step].patch?.pause !== trial.choice ? '' : (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title;
  }
  /** Every frame: what's been tried so far on the Quiet controls and walking checklist, which this clears when a check starts over */
  function controls(tried, s) {
    seen = tried; if (!card) return; const alone = controlling() || !!now.tea && now.tea !== 'look'; if (another.hidden !== alone) another.hidden = alone; if (!controlling()) return;
    const off = !panel.hidden || s.away; if (card.hidden !== off) card.hidden = off; if (s.onJetty && step === 2) tried.jetty = 1; if (off) return;
    const text = busy ? 'Just a moment…' : CONTROLS(step, tried, s), title = (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title;
    if (says.textContent !== text) says.textContent = shown = text; if (todo.textContent !== title) todo.textContent = title; onward.textContent = feature.steps[step+1] ? 'Next check' : 'Finish'; onward.hidden = false;
  }
  /** Every frame while you're carrying one about: where that's got to */
  function carrying(s) {
    if (!card || run) return; const off = !panel.hidden || s.away; if (card.hidden !== off) card.hidden = off; if (off) return;
    if (s.phase && s.phase !== 'walkup') done = true;
    const text = busy ? 'Getting the next one ready…' : CARRIED({ ...s, done }, now), guided = step >= 0 && feature.carry && feature.steps[step].patch.carry === now.carry, title = guided ? (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title : '';
    if (says.textContent !== text) says.textContent = shown = text; if (todo.textContent !== title) todo.textContent = title; onward.hidden = !guided || !feature.steps[step+1];
  }
  /** Every frame while you lie in the grass or have the brush out. s: see TOGETHER */
  function together(s) {
    if (!card || run) return; const off = !panel.hidden || s.away, lying = s.phase === 'lie', close = ['entering', 'ready', 'replying'].includes(s.phase); if (card.hidden !== off) card.hidden = off; if (off) return;
    if (s.phase) done = true; card.classList.toggle('low', lying); card.classList.toggle('side', close);      // out of the way of the clouds, and of the brush
    const text = busy ? 'Getting the next one ready…' : TOGETHER({ ...s, done }, now), guided = step >= 0 && feature.affection && feature.steps[step].patch.affection === now.affection, title = guided && !close && !lying ? (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title : '';
    if (says.textContent !== text) says.textContent = shown = text; if (todo.textContent !== title) todo.textContent = title; onward.hidden = !guided || !feature.steps[step+1];
  }
  /** Every frame by the door. s: see DOOR. Says whether the door should be standing open, which it is once for each time it's asked for */
  function door(s) {
    if (!card) return false; const on = !!now.door && !run, name = on ? 'Next pair' : now.tea ? 'Next thing' : 'Next animal';
    if (another.textContent !== name) another.textContent = name; if (closer.hidden !== (!on || now.door === 'dark')) closer.hidden = !closer.hidden; if (!on) { if (view === 'Door') lens('Play'); return false; }
    const off = !panel.hidden || s.away; if (card.hidden !== off) card.hidden = off;
    if (s.indoors) been = true; if (now.door === 'open' && s.shown === swung) done = true;
    const from = view === 'Door' ? 'From the path' : 'Close up'; if (closer.textContent !== from) closer.textContent = from;
    const text = busy ? 'Getting the next one ready…' : DOOR({ ...s, done, been }, now), guided = step >= 0 && feature.door && feature.steps[step].patch.door === now.door, title = guided ? (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title : '';
    if (says.textContent !== text) says.textContent = shown = text; if (todo.textContent !== title) todo.textContent = title; onward.hidden = !guided; onward.textContent = guided && !feature.steps[step+1] ? 'Finish' : 'Next check';
    return now.door === 'open' && !busy && panel.hidden ? swung : 0;
  }
  /** Every frame indoors with tea to make. s: see TEATIME. Gives back what to look at, once for each time it's asked for */
  function tea(s) {
    if (!card || !s || run) return null; const off = !panel.hidden || s.away; if (card.hidden !== off) card.hidden = off; if (off) return null;
    if (s.step === 'ready') brewed = true; if (was && was !== 'ready' && !s.step) left = true; if (s.step) left = false; was = s.step || '';
    const text = busy ? 'Just a moment…' : TEATIME({ ...s, made: brewed, left, thing }, now), guided = step >= 0 && feature.tea && feature.steps[step].patch.tea === now.tea, title = guided ? (step+1) + '/' + feature.steps.length + '  ' + feature.steps[step].title : '';
    if (says.textContent !== text) says.textContent = shown = text; if (todo.textContent !== title) todo.textContent = title; onward.hidden = !guided; onward.textContent = guided && !feature.steps[step+1] ? 'Finish' : 'Next check';
    if (busy || !s.here || !ask) return null; const a = ask; ask = null; brewed = left = false; was = ''; return a;
  }
  const message = text => { msg.textContent = text || ''; };
  async function change(patch, place, done, game) {
    if (busy || run) return;
    if (now.carry && !Object.hasOwn(patch, 'carry') && ['age', 'pause', 'pebble', 'rug', 'move', 'pose'].some(k => patch[k] != null && Object.hasOwn(patch, k))) patch = { ...patch, carry: '' };
    if (now.affection && !Object.hasOwn(patch, 'affection') && ['pause', 'pebble', 'rug', 'move', 'pose', 'carry'].some(k => patch[k])) patch = { ...patch, affection: '' };      // something else to look at now
    if (now.door && !Object.hasOwn(patch, 'door') && (place && place !== 'doorstep' || ['age', 'pause', 'pebble', 'rug', 'move', 'pose', 'carry', 'affection'].some(k => patch[k]))) patch = { ...patch, door: '' };
    if (now.tea && !Object.hasOwn(patch, 'tea') && (place && place !== 'cottage' || ['age', 'pause', 'pebble', 'rug', 'move', 'pose', 'carry', 'affection', 'door'].some(k => patch[k]))) patch = { ...patch, tea: '' };
    const settled = settle({ ...now, ...patch, ...(place ? { place } : {}) });
    if (needsRestart(now, settled.choices)) { stop(); advanced(settled.choices, Object.keys(patch)[0]); return; }
    busy = true; panel.setAttribute('aria-busy', 'true');
    message('Changing…');
    try {
      const info = await apply(settled.choices, place, game);
      message(info || settled.note);
      done?.();
      persist();
    } catch (err) { stop(); message(err.message); if (patch.pebble) show(); }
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
    stop(); pace(1); shown = '';
    const check = feature.steps[i];
    if (!check) { step = -1; message(''); onward.textContent = 'Next check'; persist(); render(); if (now.door) change({ door: '' }); if (now.tea) change({ tea: '' }); return; }
    if (feature.tea) { step = i; tab = feature.tab; return brew(check.patch); }
    if (feature.door) { step = i; tab = feature.tab; return front(check.patch); }
    if (feature.carry) { step = i; tab = feature.tab; return lift(check.patch); } if (feature.affection) { step = i; tab = feature.tab; return settleDown(check.patch); }
    if(feature.game){step=i;return replay({closeGame:feature.game,...check.patch});}
    for (const k in seen) delete seen[k];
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
        ...(CHOICES.outfit[1].length > 1 ? [picker('outfit', 'Clothes')] : []), ...(HOST === 'web' ? [picker('brow', 'Brows'), picker('freckles', 'Freckles'), picker('beautyMark', 'Beauty mark')] : []), picker('pose', 'Pose'), picker('hands', 'Hands'));
    } else if (tab === 'Animals') {
      if (!['hatchling','budling'].includes(now.age)) panel.append(btn('Choose a new age', () => advanced(now, 'age')));
      else {
        if (pilot && gamesFor(now).some(([key])=>key===now.closeGame)) {
          panel.append(row(choose(title('closeGame'),CHOICES.closeGame[1],now.closeGame,closeGame=>{
            step=-1;if(now.pebble) replay({closeGame});else change({closeGame});
          }),choose(title('pebble'),CHOICES.pebble[1],now.pebble,pebble=>{
            step=-1;if(pebble) replay({pebble});else change({pebble});
          }),measure));
          if(result) {
            const box=el('textarea'); box.readOnly=true;box.value=result;box.setAttribute('aria-label','Results');
            panel.append(row(el('strong',JSON.parse(result).reason),btn('Copy results',async()=>{
              box.select();try{await navigator.clipboard.writeText(result);message('Copied.');}catch{message('Select the report and copy it.');}
            })),row(box));
          }
        }
        const keys = ['family', 'mood', 'move', ...LOOKS];
        panel.append(row(choose('Change', keys.map(k => [k, title(k)]), detail, k => { detail = k; stop(); render(); }),
          btn(cycle ? 'Stop' : 'Cycle animals', () => spin('family'), !!cycle)),
          picker(detail, detail === 'family' ? 'Animal' : 'Try'), picker('age'));
        if (HOST === 'web') panel.append(row(choose('Walk together', [['', 'Walk together…'], ...walkingPairs.map(({family, age}, i) =>
          [String(i), CHOICES.family[1].find(([k]) => k === family)[1] + ' · ' + CHOICES.age[1].find(([k]) => k === age)[1]])], '', i => {
          if (i !== '') { if (now.pause || now.affection) return again({ family: walkingPairs[i].family, age: walkingPairs[i].age });
            stop(); lens('Play'); change(walkingPairs[i], 'dock', hide); }
        })));
        if (HOST === 'web' && ['hatchling','budling'].includes(now.age)) panel.append(row(el('strong', title('pause')),
          choose(title('pause'), [['replay', 'Compare…'], ...CHOICES.pause[1]], 'replay', pause => {
            if (pause === 'replay') return;
            again({ pause });
          })));
        if (HOST === 'web') panel.append(row(el('strong', title('carry')), choose(title('carry'), CHOICES.carry[1], now.carry, carry => { step = -1; if (carry) lift({ carry }); else change({ carry }); })));
        if (HOST === 'web') panel.append(row(el('strong', title('affection')), choose(title('affection'), CHOICES.affection[1], now.affection, affection => { step = -1; if (affection) settleDown({ affection }); else change({ affection }); })),
          row(el('strong', 'Brushing'), choose(title('manner'), CHOICES.manner[1], now.manner, manner => { step = -1; settleDown({ affection: 'brush', manner }); })));
        if (HOST === 'web' && now.age === 'hatchling') {
          panel.append(row(el('strong','Rug play'), choose('Rug play', CHOICES.rug[1], now.rug, rug => {
            stop(); lens('Play'); change({pebble:'',rug, mood:'', move:'', pose:''}, 'cottage', hide);
          })));
        }
        if (HOST === 'web' && gamesFor(now).length) {
          panel.append(row(choose('Garden game', [['','Garden games'],...gamesFor(now)], '', key => {
            if (key) { stop(); const close=CHOICES.closeGame[1].some(([k])=>k===key);change({pebble:close?'garden':'',...(close?{closeGame:key}:{}),pause:'',mood:'',move:'',pose:''}, 'dock', hide, key); }
          })));
        }
      }
    } else if (tab === 'Folk') {
      const visit = key => change({}, FOLK[key][1], () => { folk = key; lens('Resident'); });
      panel.append(row(choose('Resident', Object.entries(FOLK).map(([k,[t]]) => [k,t]), folk, visit), btn('Visit', () => visit(folk))), picker(folk, 'Pose'));
      if (HOST === 'web' && folk === 'angler') panel.append(row(el('strong','Schedule'),
        choose('Schedule', [['','Choose a time'], ...ANGLER_TIMES], '', time => {
          if (!time) return;
          stop();
          const patch = anglerTime(time);
          if (patch.season) launch({ ...now, ...patch });
          else change(patch);
        })));
      if (FOLK[folk][2]) panel.append(picker(FOLK[folk][2], 'Face'));
    } else if (tab === 'World') {
      panel.append(picker('light'), picker('weather'),
        row(choose('Season', CHOICES.season[1], season, v => { season = v; render(); }),
          season !== now.season ? btn('Restart in season', () => launch({ ...now, season })) :
          btn(now.clock === 'hold' ? 'Let time pass' : 'Hold this light', () => change({ clock: now.clock === 'hold' ? 'pass' : 'hold' }))));
    } else if (tab === 'Places') {
      const grid = el('div', '', 'tr-grid');
      for (const [k, name] of Object.entries(PLACES)) grid.append(btn(name, () => change(now.pause ? { pause: '' } : {}, k, hide)));
      panel.append(grid);
      if (HOST === 'web' && ['hatchling','budling'].includes(now.age)) panel.append(row(el('strong', 'Our door'), choose(title('door'), CHOICES.door[1], now.door, door => { step = -1; if (door) front({ door, ...(door === 'dark' ? { light: 'dusk' } : {}) }); else change({ door }); }),
        choose('A pretend pair', [['', 'Whose stars…'], ...DOOR_PAIRS.map(([label], i) => [String(i), label])], '', i => { if (i !== '') { step = -1; front(DOOR_PAIRS[i][1]); } })));
      if (HOST === 'web' && ['hatchling','budling'].includes(now.age)) panel.append(row(el('strong', title('tea')), choose(title('tea'), CHOICES.tea[1], now.tea, tea => { step = -1; if (tea) brew({ tea }); else change({ tea }); })));
    } else {
      if (ACTIVE_FEATURES.length) panel.append(row(...(step >= 0 ? [btn('End checklist', () => guide(-1))] : ACTIVE_FEATURES.map(f => btn('Test ' + f.title.toLowerCase(), () => launch(f.start, f))))));
      panel.append(row(btn('Two-minute speed test', () => runSpeed(false)), btn('Long speed test', () => runSpeed(true))), el('p', SPEED_CHECK));
      if (runSwaps) panel.append(row(btn('Clothes test, about 40 seconds', async () => {
        if (busy) return; busy = true; hide();
        try { await runSwaps(); } catch (err) { show(); message(err.message); } finally { busy = false; }
      })));
      panel.append(row(btn('All choices', () => advanced(now)), btn('Restart garden', () => launch(now))), row(btn('For the founder', () => { hide(); founder.open(); }), btn('Back to my garden', leave)));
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
  if (step >= 0 && feature.carry) lift(feature.steps[step].patch);
  else if (step >= 0 && feature.affection) settleDown(feature.steps[step].patch);
  else if (now.tea) brew(step >= 0 && feature.tea ? feature.steps[step].patch : {});
  else if (now.door) front(step >= 0 && feature.door ? feature.steps[step].patch : {});
  else if (playing()) replay({closeGame:feature.game,...feature.steps[step].patch});
  else if (pref.open || step >= 0 && !feature.controls && !feature.steps[step].patch?.pause) show();      // a comparison to watch starts with nothing over it
  let height = panel.offsetHeight;
  new ResizeObserver(() => { height = panel.offsetHeight; }).observe(panel);
  return { hide, show, watch, controls, carrying, together, door, tea, get measuring(){return !!run;}, play:pilot?play:null, get open() { return !panel.hidden; }, get folk() { return folk; }, get height() { return panel.hidden ? 0 : height; }, change };
}

// ---------- while you're getting dressed (2.17). Hosted only, so its styles travel in here ----------
const barLook = `#dress-tests{position:fixed;z-index:20;top:env(safe-area-inset-top);left:50%;transform:translateX(-50%);width:min(100%,460px);padding:6px 10px;background:var(--paper);color:var(--ink);border-radius:0 0 16px 16px;box-shadow:0 4px 18px #24163838;font-size:14px;line-height:1.25}
#dress-tests p{margin:0 0 5px;font-weight:700}#dress-tests div{display:flex;gap:6px}#dress-tests :is(button,select){min-height:44px;min-width:44px;border:1px solid var(--line);border-radius:13px;background:var(--paper2);color:inherit;font-weight:800;padding:2px 8px}#dress-tests select{flex:1;min-width:0;font-size:16px}#dress-tests textarea{display:block;width:100%;height:130px;margin-top:6px;font-size:16px}
#dress-tests.small{width:auto;left:auto;right:env(safe-area-inset-right);transform:none;padding:0;background:none;box-shadow:none}#dress-tests.small>:not(.open){display:none}#dress-tests:not(.small)>.open{display:none}#dress-tests [hidden]{display:none}`;
const beat = () => new Promise(requestAnimationFrame);
/** Every change in turn, twice over: how long each takes, the frames in the second after it, and what's left in memory once she's back as she was */
async function timeChanges(nook, facts, say) {
  const was = { ...nook.wearing }, rounds = [], mb = f => ((f.pictures + f.shapes) / 1048576).toFixed(1) + ' MB, ' + f.draws + ' draw calls', start = facts();
  const looks = [{ hair: 'afro', outfit: 'star-hoodie' }, { hair: 'braids' }, { outfit: 'embroidered-cardigan' }, { skin: was.skin === 'light' ? 'deep' : 'light' }, { hair: 'buns', outfit: 'default' }];
  for (let round = 1; round <= 2; round++) {
    for (const look of looks) {
      say('Timing the changes, ' + round + ' of 2…'); const from = performance.now(); if (!await nook.choose(look)) { rounds.push(Object.values(look).join(' + ') + ': not on'); continue; }
      const took = performance.now() - from; let last = await beat(), n = 0, worst = 0; const t0 = last; while (last - t0 < 1000) { const t = await beat(); worst = Math.max(worst, t - last); last = t; n++; }
      rounds.push(`${Object.values(look).join(' + ')}: ${Math.round(took)} ms, then ${(n * 1000 / (last - t0)).toFixed(0)} fps, slowest frame ${Math.round(worst)} ms`);
    }
    await nook.choose(was); await beat(); await beat(); rounds.push(`After round ${round}: ${mb(facts())}`);
  }
  return ['Where Stars Hatch · getting dressed · ' + BUILD_ID, navigator.userAgent, `${innerWidth} × ${innerHeight} at ${devicePixelRatio}×`, `Page opened to dressed: ${(start.opened / 1000).toFixed(1)} s`, 'Before: ' + mb(start), ...rounds, 'Errors: ' + facts().errors].join('\n');
}
/** The checklist and the comparisons, along the top while the tray has the bottom. kind: which way in this was. trouble: { save, change }, each good for one failure */
export function dressingDrawer({ kind, nook, dressing, trouble, facts, launch, leave, pref, remember }) {
  if (!document.getElementById('dress-look')) { const style = el('style', barLook); style.id = 'dress-look'; document.head.append(style); }
  const feature = FEATURES.find(f => f.dress), steps = feature.retired ? [] : kind === 'older' && dressing.phase === 'idle' ? feature.older : feature.dress, bar = el('section'), line = el('p'), out = el('textarea'), copy = btn('Copy the report', async () => { try { await navigator.clipboard.writeText(out.value); copy.textContent = 'Copied'; } catch { out.select(); } });
  let at = Math.min(pref.dress || 0, steps.length - 1), busy = false; bar.id = 'dress-tests'; bar.setAttribute('aria-label', 'Test room'); line.setAttribute('role', 'status'); out.readOnly = true; out.setAttribute('aria-label', 'The report'); out.hidden = copy.hidden = true;
  const small = yes => { bar.classList.toggle('small', yes); remember({ dressSmall: yes }); }, tell = text => { line.textContent = text; };
  const wear = async (look, near) => { if (nook.phase !== 'dressing') return; nook.face(); nook.look(near || 0); if (look && await nook.choose(look) === false && Object.keys(look).some(k => nook.wearing[k] !== look[k])) tell('That one didn’t go on. Try it again.'); };
  const go = (to, on = true) => { if (!steps.length) { tell('Getting dressed'); return; } at = Math.max(0, Math.min(steps.length - 1, to)); tell(`${at + 1}/${steps.length}  ${steps[at].title}`); back.disabled = !at; next.disabled = at === steps.length - 1; remember({ dress: at }); if (on && steps[at].look) wear(steps[at].look, steps[at].near); };
  const back = btn('‹', () => go(at - 1), null, 'Previous check'), next = btn('›', () => go(at + 1), null, 'Next check'), again = d => () => launch({ ...feature.start, dressing: d, ...(d === 'older' ? { age: 'hatchling' } : {}) }, feature);
  const does = [...COMPARE.map(([label, look, near]) => [label, () => wear(look, near)]),
    ['Make the next save fail', () => { trouble.save = true; tell('The next change won’t be kept. Try again will keep it.'); }], ['Make the next new hair or clothes fail', () => { trouble.change = true; tell('The next hair or clothes won’t come. Try again will bring them.'); }],
    ['Time the changes, about half a minute', async () => { if (busy || nook.phase !== 'dressing') return; busy = true; try { out.value = await timeChanges(nook, facts, tell); out.hidden = copy.hidden = false; copy.textContent = 'Copy the report'; } finally { busy = false; go(at, false); } }],
    ['Start again, just after the births', again('new')], ['Start again, half-way through', again('half')], ['Start again, an older garden', again('older')], ['Back to my garden', leave]];
  const pick = choose('Compare', [['', 'Compare…'], ...does.map(([label], i) => [String(i), label])], '', v => { pick.value = ''; if (v && !busy) does[v][1](); });
  const open = btn('Test', () => small(false)), tools = el('div'); open.className = 'open'; tools.append(...(steps.length ? [back, next] : []), pick, btn('Hide', () => small(true))); bar.append(open, line, tools, out, copy); document.body.append(bar);
  small(!!pref.dressSmall); go(at, false);
  return { gone() { bar.remove(); } };
}
