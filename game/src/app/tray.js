// The storybook tray (2.17 C, UI-003): the page you choose from while you stand in the nook. What fits on a page is core/tray.js, and putting a choice on is
// app/nook.js. A tick only ever goes on what's already on you. Hosted build only, so its styles travel in here and the single page never carries them.
import { hairColourOf, SKINS } from '../core/you.js';
import { LABELS, TABS, TITLES, changed, layout, moved, pageName, pagesOf } from '../core/tray.js';
import { dots, freckleTone, markTone, STYLES } from '../render/player-face.js';

const css = `
#tray{--w:1;position:fixed;left:0;right:0;top:0;z-index:4;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);pointer-events:none;color:var(--ink);font-size:calc(16px*var(--w));line-height:1.25;-webkit-user-select:none;user-select:none}
#tray>*{pointer-events:auto}#tray button{min-width:48px;min-height:48px;font-weight:800;line-height:1.15}#tray :is(button,input,textarea):focus-visible{outline:3px solid var(--deep);outline-offset:2px;box-shadow:0 0 0 2px #fff8ec}
#tray .band{background:var(--deep);color:#fff3df;text-align:center;padding:calc(env(safe-area-inset-top) + 7px) calc(env(safe-area-inset-right) + 12px) 8px calc(env(safe-area-inset-left) + 12px);border-bottom:1px solid var(--honey);box-shadow:inset 0 -4px 0 var(--deep),inset 0 -5px 0 rgba(232,189,119,.55)}
#tray .band h2{margin:0;font-size:1.25em;line-height:1.15}#tray .band p{margin:0;font-size:.82em}
#tray .stage{grid-area:2/1;position:relative;touch-action:none;cursor:grab;min-height:0}#tray .stage:active{cursor:grabbing}
#tray .views{position:absolute;bottom:calc(var(--vb,0)*1px + 8px);display:grid;gap:8px}#tray .views.l{left:calc(env(safe-area-inset-left) + 8px)}#tray .views.r{right:calc(var(--vr,0)*1px + 8px)}#tray:not([data-side]) .views.r{right:calc(env(safe-area-inset-right) + 8px)}
#tray .views button{padding:2px 5px;border:1.5px solid #8b6a3a;border-radius:15px;background:rgba(255,248,236,.94);color:var(--ink);font-size:min(.8em,20px)}#tray .views svg{display:block;margin:0 auto 1px;width:18px;height:18px}
#tray .collar{position:absolute;left:0;top:0;max-width:min(60%,190px);padding:6px 14px;border:0;border-radius:7px;background:#fff3df;color:var(--ink);font-family:Fraunces,Georgia,serif;overflow-wrap:anywhere;box-shadow:0 2px 7px rgba(37,40,79,.35);outline:1.5px dashed #96651c;outline-offset:-5px}
#tray .page{grid-area:3/1;background:var(--paper);border-radius:22px 22px 0 0;box-shadow:0 -5px 18px rgba(37,40,79,.28);padding:16px calc(env(safe-area-inset-right) + 16px) max(16px,env(safe-area-inset-bottom)) calc(env(safe-area-inset-left) + 16px);display:grid;gap:8px;grid-template-columns:minmax(0,1fr);align-content:start;width:100%;max-width:620px;justify-self:center;overflow:auto;overscroll-behavior:contain;max-height:calc(var(--h)*1px - 150px)}
#tray .tabs{margin:0;padding:0;border:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#tray .tabs button{border:1.5px solid #a58a5c;border-radius:16px;background:var(--paper2);padding:2px}#tray .tabs [aria-selected=true]{background:var(--night);border-color:var(--night);color:#fff3df;box-shadow:inset 0 0 0 2px var(--night),inset 0 0 0 3px var(--honey)}
#tray .turner{display:grid;grid-template-columns:48px minmax(0,1fr) 48px;gap:8px;align-items:center;text-align:center}#tray .turner>button{padding:0;border:1.5px solid #a58a5c;border-radius:50%;background:var(--paper2);font-size:22px}#tray h3{margin:0;font-size:1.06em}#tray .head small{display:block;color:var(--soft);font-size:.8em;font-weight:600}
#tray .choices{display:grid;gap:8px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
#tray .choice{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;min-height:calc(84px*var(--w));padding:5px 3px;border:1.5px solid transparent;border-radius:15px;background:transparent;font-size:.8em;overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto}#tray .choice small{display:block;font-weight:600;color:var(--soft)}
#tray .choice i{display:block;flex:none;width:48px;height:48px;border-radius:50%;overflow:hidden;background:#f1e2c6}#tray .choice i :is(img,svg){display:block;width:100%;height:100%;object-fit:cover}
#tray .choice[aria-checked=true]{border-color:#96651c;background:var(--paper2);box-shadow:inset 0 0 0 3px var(--paper),inset 0 0 0 4px #96651c;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
#tray .choice[aria-checked=true]:after{content:"✓";position:absolute;right:4px;top:3px;width:20px;height:20px;border-radius:50%;background:var(--night);color:#fff3df;font-size:13px;line-height:20px}#tray .choice[aria-busy=true]{border:1.5px dashed #6f6485}
#tray:is([data-mode=small],[data-mode=list]) .choice{flex-direction:row;justify-content:center;gap:10px;min-height:48px;padding:0 28px 0 6px;font-size:1em}#tray:is([data-mode=small],[data-mode=list]) .choice i{width:40px;height:40px}#tray[data-mode=list] .choice{justify-content:flex-start;padding:4px 28px 4px 6px;text-align:left}
#tray[data-mode=small] .head{display:none}#tray[data-mode=snug] .head{display:flex;gap:8px;justify-content:center;align-items:baseline;margin-bottom:-6px}#tray[data-mode=snug] .choices{gap:3px}#tray[data-mode=snug] .choice{font-size:.77em}#tray[data-mode=small] .choices{grid-template-columns:minmax(0,1fr)}
#tray .label{display:flex;gap:0 12px;align-items:center;justify-content:space-between;width:100%;text-align:left;border:1.5px dashed #96651c;border-radius:12px;background:var(--paper2);padding:4px 14px}#tray .label b{font-family:Fraunces,Georgia,serif;overflow-wrap:anywhere;user-select:text}#tray .label span{flex:1}#tray .label u{flex:none;text-underline-offset:3px}
#tray .acts{display:flex;gap:8px}#tray .acts button{flex:1 1 auto;border:1.5px solid #8b6a3a;border-radius:24px;background:var(--paper2);padding:2px 10px}#tray .acts .go{flex:1.4 1 auto;background:var(--night);border-color:var(--night);color:#fff3df}#tray [aria-disabled=true]{color:#6f6485;border-style:dashed!important}
#tray .edit{display:grid;gap:8px}#tray .edit label{font-weight:800}#tray .edit input{display:block;width:100%;min-height:48px;margin-top:4px;border:2px solid #8b6a3a;border-radius:12px;padding:6px 12px;font:max(16px,1.06em) Fraunces,Georgia,serif;color:var(--ink);background:#fffdf7;-webkit-user-select:text;user-select:text}#tray .edit input[aria-invalid=true]{border-color:#a2394a}#tray .edit p{margin:0;color:#a2394a;font-size:.9em}
#tray .word{display:grid;gap:8px;border:1.5px dashed #a2394a;border-radius:14px;background:#fff;padding:10px 12px}#tray .word p{margin:0}#tray .word .acts{flex-wrap:wrap}#tray .word textarea{width:100%;height:72px;font-size:16px}
#tray[data-mode=list] .acts{flex-direction:column}@media(min-height:560px){#tray[data-mode=list] .page>.acts{position:sticky;bottom:-10px;z-index:1;background:var(--paper);padding:6px 0 10px;margin-bottom:-10px}}#tray[data-mode=list] .page{padding:10px;max-height:calc(var(--h)*1px - 120px - 36px*var(--w))}#tray[data-mode=list] .band p,#tray:is([data-mode=small],[data-mode=snug]) .band h2,#tray.editing .band{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;border:0}#tray[data-mode=list] .band{padding-bottom:4px}#tray[data-mode=list] .tabs button{font-size:min(1em,calc((100vw - 48px)/12.3))}#tray:is([data-mode=small],[data-mode=snug]) .band{padding:calc(env(safe-area-inset-top) + 4px) 4px 8px}#tray[data-mode=small] .band p{font-size:.75em}#tray[data-mode=list] .choices{grid-template-columns:minmax(0,1fr)}
#tray[data-side]{grid-template:auto minmax(0,1fr)/minmax(0,1fr) var(--tray)}#tray[data-side] .stage{grid-area:2/1}#tray[data-side] .band{grid-column:1/-1}#tray[data-side] .page{grid-area:2/2;max-height:100%;border-radius:22px 0 0 0;align-self:stretch}#tray[data-side]:not([data-low]) .page{align-self:center;border-radius:22px;width:calc(100% - 24px);justify-self:start}
#tray[data-low] .band{grid-area:1/1}#tray[data-low] .page{grid-area:1/2/3/3;padding-top:10px;border-radius:22px 0 0 22px}#tray[data-low][data-mode=list] .page{max-height:none}#tray[data-low] .band h2{display:none}
#tray.alone{place-items:center;background:rgba(37,40,79,.72)}#tray.alone>:not(.page,.said){display:none}#tray.alone .page{grid-area:1/1/-1/-1;border-radius:22px;width:min(calc(100% - 24px),440px);align-self:center;justify-self:center;max-height:100%}#tray.alone .page>:not(.word){display:none}
#tray.editing .views{display:none}#tray.leaving{pointer-events:none}#tray.leaving>:not(.said){display:none}#tray .said{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#ask-dress{border:1.5px dashed var(--honey);border-radius:18px;padding:12px 14px;margin:0 0 12px}#ask-dress p{margin:0 0 10px}#ask-dress div{display:flex;gap:8px}#ask-dress button{flex:1;min-height:48px;border-radius:14px;border:2px solid #fff3df;background:transparent;color:#fff3df;font-weight:800}#ask-dress button.yes{background:var(--paper2);color:var(--ink)}`;

// the yarn balls on CH-11 and CH-14, for the skeins on the card. The dye itself is in core/you.js, in light rather than paint
const YARN = { honey: '#b0763f', 'dark-brown': '#5b3b29', 'natural-black': '#2d292b', auburn: '#a34d2b', 'honey-blonde': '#dcb474', silver: '#b9bac3', lilac: '#aa95c5', rose: '#d18d95', crimson: '#a32636' };
const f = n => n.toFixed(3), paint = c => `rgb(${c.map(x => Math.round(x * 255)).join(',')})`, svg = (box, inside) => `<svg viewBox="${box}" aria-hidden="true">${inside}</svg>`;
const icon = d => svg('0 0 24 24', `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);
const ICONS = { left: icon('M5 5v5h5M5.6 10a7.5 7.5 0 1 1-.6 5'), right: icon('M19 5v5h-5M18.4 10a7.5 7.5 0 1 0 .6 5'), over: icon('M4 9h14l-3-3M20 15H6l3 3'), closer: icon('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5 20 20M10.5 8v5M8 10.5h5'), further: icon('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5 20 20M8 10.5h5') };
/** One brow as the doll wears it, drawn on a card, from the same numbers that shape hers */
export function browPath({ arch, thick, long, taper = 0, corner = 0 }, side) {
  const top = [], low = [], M = 12;
  for (let i = 0; i <= M; i++) { const t = i / M * 2 - 1, x = side * (0.166 + t * 0.082 * long), bend = (1 - t * t) * (1 - corner) + (1 - Math.abs(t)) * corner * 1.6, y = -0.02 - arch * 0.05 * bend, half = 0.019 * thick * (1 - taper * Math.max(0, t) * 1.5) * Math.sqrt(1 - (t * 0.93) ** 2); top.push(`${f(x)} ${f(y - half)}`); low.unshift(`${f(x)} ${f(y + half)}`); }
  return `M${top.join('L')}L${low.join('L')}Z`;
}
function swatch(part, key, look) {
  const skin = SKINS.find(s => s.key === look.skin) || SKINS[0], face = `<rect x="-1" y="-1" width="2" height="2" fill="${paint(skin.tone)}"/>`;
  if (part === 'skin') return svg('0 0 48 48', `<rect width="48" height="48" fill="${paint(SKINS.find(s => s.key === key).tone)}"/><circle cx="24" cy="24" r="20" fill="none" stroke="#fff3df" stroke-width="1.5" stroke-dasharray="4 3"/>`);
  if (part === 'haircolour') return svg('0 0 48 48', `<circle cx="24" cy="23" r="17" fill="${YARN[key]}"/><path d="M10 17c9-6 19-5 27 1M8 24c10-7 22-6 32 0M10 31c9-6 19-6 28 0M17 8c-5 9-5 21 0 30M30 8c5 9 5 21 0 30M36 35c3 5 6 5 9 4" fill="none" stroke="#fff3df" stroke-opacity=".55" stroke-width="1.6"/>`);
  if (part === 'brow') return svg('-.3 -.24 .6 .44', `<rect x="-1" y="-1" width="2" height="2" fill="#fff3df"/><g fill="#4a3f5c"><path d="${browPath(STYLES[key], 1)}"/><path d="${browPath(STYLES[key], -1)}"/><circle cx=".166" cy=".1" r=".026"/><circle cx="-.166" cy=".1" r=".026"/></g>`);
  if (part === 'freckles' || part === 'beautyMark') return svg('-.36 -.44 .72 .6', face + `<g fill="#33231f"><circle cx=".166" cy="-.271" r=".036"/><circle cx="-.166" cy="-.271" r=".036"/><path d="M-.05 -.13Q0 -.09 .05 -.13" fill="none" stroke="#33231f" stroke-width=".012"/></g><g fill="${paint((part === 'freckles' ? freckleTone : markTone)(skin.tone))}">${dots(key).map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(-y)}" r="${f(r * 1.25)}"/>`).join('')}</g>`);
  return part === 'hair' ? svg('0 0 48 48', '<path d="M12 27c-4-22 28-22 24 0" fill="#8d765c"/><circle cx="24" cy="27" r="11" fill="#e6c7a2"/>') : svg('0 0 48 48', '<path d="M24 15c0-5 6-4 5-8-1-3-6-3-6 0M24 15 8 27h32zM15 27v13h18V27" fill="none" stroke="#6f5636" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>');
}

const el = (tag, props = {}, ...kids) => { const { on = {}, ...rest } = props, e = document.createElement(tag); for (const [k, x] of Object.entries(rest)) if (k in e && !k.startsWith('aria')) e[k] = x; else e.setAttribute(k, x); for (const [k, fn] of Object.entries(on)) e.addEventListener(k, fn); e.append(...kids); return e; };
const LATER = 'You can change any of this later at the mirror.';
const off = (b, yes) => b.setAttribute('aria-disabled', String(yes));      // still there to land on, so nobody's place on the page is lost

/** words(): how big the words are. exportCopy(garden): hands over a file, or gives back the text if it couldn't. pictures(): { name: address } of the cards' small pictures */
export function createTray({ words = () => 1, exportCopy, pictures = () => fetch('dressing.json?' + BUILD_ID).then(r => r.ok ? r.json() : {}) }) {
  let nook, dressing, root = null, ui = {}, plan = null, pages = null, tab = 'you', page = 0, shown = '', busy = false, editing = false, going = false, asked = false, frame = 0, spoken = null, urls = {}, notice = '', slow = 0, waits = [];
  const look = () => dressing.state.look, here = () => pages[tab][page];
  const say = text => { if (!text) return; ui.said.textContent = ''; setTimeout(() => { if (root) ui.said.textContent = text; }, 40); };
  const counts = () => Object.fromEntries(Object.entries(pages).map(([k, l]) => [k, l.length]));
  function goTo(t, n, focus) { tab = t; page = Math.max(0, Math.min(pages[t].length - 1, n)); dressing.go(tab, page, counts()); sync(); if (focus) root.querySelector(focus)?.focus(); }
  // everything that's true right now, from what's on you
  function sync() {
    if (!root || !dressing.state || !pages) return;
    const p = here(), L = look(), back = Math.abs(nook.turned) > Math.PI / 2, id = [plan.mode, plan.cols, tab, page].join();
    for (const [k, b] of Object.entries(ui.tabs)) { b.setAttribute('aria-selected', String(k === tab)); b.tabIndex = k === tab ? 0 : -1; }
    ui.panel.setAttribute('aria-labelledby', 'tray-' + tab);
    ui.title.textContent = TITLES[p.part]; ui.count.textContent = `${page + 1} of ${pages[tab].length}`;
    for (const [b, n, word] of [[ui.prev, page - 1, 'Previous'], [ui.next, page + 1, 'Next']]) { const to = pages[tab][n]; off(b, !to); b.setAttribute('aria-label', to ? `${word}: ${pageName(to)}` : `${word}: no more here`); }
    if (shown !== id) {
      const held = ui.choices.contains(document.activeElement); shown = id;
      ui.choices.setAttribute('aria-label', TITLES[p.part]);
      ui.choices.replaceChildren(...p.keys.map(key => el('button', { type: 'button', className: 'choice', role: 'radio', 'data-key': key, on: { click: () => pick(p.part, key) } }, el('i'), el('span', { textContent: LABELS[p.part][key] }))));
      if (plan.mode === 'small') ui.choices.firstChild.lastChild.append(el('small', { textContent: `${TITLES[p.part]} ${p.at} of ${p.of}` }));
      if (held) ui.choices.firstChild.focus();
    }
    const list = [...ui.choices.children], on = list.find(b => b.dataset.key === L[p.part]), held = list.includes(document.activeElement) && document.activeElement;
    for (const b of list) {
      const { key } = b.dataset; b.setAttribute('aria-checked', String(b === on)); b.setAttribute('aria-busy', String(busy === p.part + key)); b.tabIndex = b === (held || on || list[0]) ? 0 : -1;
      const url = urls[p.part === 'hair' ? `hair-${key}-${back ? 'back' : 'front'}` : p.part === 'outfit' ? `outfit-${key}-front` : ''], art = url || swatch(p.part, key, L);
      if (b.art !== art) { b.art = art; const i = b.firstChild; if (url) i.replaceChildren(el('img', { src: url, alt: '', draggable: false, on: { error: () => { i.innerHTML = swatch(p.part, key, L); } } })); else i.innerHTML = art; }
    }
    ui.name.textContent = L.name || 'not sewn in yet'; ui.collar.textContent = L.name || 'Your name'; ui.collar.setAttribute('aria-label', `Your name: ${L.name || 'not sewn in yet'}. Change it`);
    if (notice === 'save' && !dressing.unsaved) hush();
    off(ui.undo, !dressing.state.previous); ui.over.lastChild.textContent = back ? 'Front' : 'Back'; ui.over.setAttribute('aria-label', back ? 'Show the front' : 'Show the back');
    const near = nook.near >= 0.5; ui.zoom.innerHTML = ICONS[near ? 'further' : 'closer']; ui.zoom.append(near ? 'Further' : 'Closer');
  }
  // a change, from the tap to the tick. It's said once, when it's on, and never for one that was overtaken
  async function run(what, mark = true) {
    const was = look(); busy = mark; sync();
    const ok = await what(); if (!root) return ok; if (busy === mark) busy = false;
    if (ok && spoken !== look()) { spoken = look(); say(changed(was, look())); if (notice === 'change') hush(); }
    sync(); return ok;
  }
  const pick = (part, key) => { if (!going && (look()[part] !== key || nook.waiting)) run(() => nook.choose({ [part]: key }), part + key); };
  function hush() { notice = ''; ui.word.hidden = true; ui.word.replaceChildren(); if (root.classList.contains('alone')) root.classList.remove('alone'); fit(); }
  function tell(kind, text, buttons) {
    mount(); notice = kind; const held = ui.word.contains(document.activeElement);
    ui.word.replaceChildren(el('p', { textContent: text }), el('div', { className: 'acts' }, ...buttons.map(([label, fn, go]) => el('button', { type: 'button', textContent: label, className: go ? 'go' : '', on: { click: fn } }))));
    ui.word.hidden = false; root.classList.toggle('alone', kind === 'open'); fit(); say(text); ui.word.scrollIntoView?.({ block: 'nearest' }); if (held || kind === 'open') ui.word.querySelector('button').focus();
  }
  async function copy() {
    let left; try { left = await exportCopy(dressing.copy); } catch (error) { console.error(error); say('The copy didn’t come out. Try once more.'); return; }
    if (!root) return; ui.word.querySelector('textarea')?.remove();
    if (left) { const box = el('textarea', { readOnly: true, value: left, 'aria-label': 'Your garden, as text. Copy it somewhere safe' }); ui.word.append(box); box.select(); fit(); } else say('Your copy’s in your downloads.');
  }
  function edit(from) {
    if (editing || going) return; editing = from; root.classList.add('editing'); for (const x of ui.usual) x.hidden = true; ui.edit.hidden = false; ui.wrong.textContent = ''; ui.input.removeAttribute('aria-invalid');
    ui.input.value = look().name || ''; ui.input.focus(); ui.input.select(); fit();
  }
  function stop() { const from = editing; if (!from) return; editing = false; root.classList.remove('editing'); for (const x of ui.usual) x.hidden = false; ui.edit.hidden = true; fit(); sync(); (from.hidden ? ui.label : from).focus(); }
  async function sew() {
    const name = ui.input.value.trim();
    if (!name) { ui.input.setAttribute('aria-invalid', 'true'); ui.wrong.textContent = look().name ? `Type a name, or cancel to stay ${look().name}.` : 'Type a name, or cancel.'; ui.input.focus(); return; }
    stop(); if (name === look().name) return;
    // if hair that was on its way can't be had, your name is still kept
    if (!await run(() => nook.choose({ name })) && root && !going && !nook.waiting && look().name !== name && dressing.apply({ name })) { say('Your name: ' + name + '.'); sync(); }
  }
  async function ready(how) {
    if (going) return; asked = true;
    if (editing) { const typed = ui.input.value.trim(), kept = look().name; stop(); if (typed && kept && typed !== kept) say(`Your name stays ${kept}.`); }
    const went = nook.ready(how); if (went !== false) await went;
  }
  // what the tray leaves free goes to the nook, whose camera stays where it is
  function fit() {
    if (!root) return; const vv = window.visualViewport, zoomed = vv && vv.scale > 1.01, h = Math.round(!vv || zoomed ? innerHeight : vv.height), w = innerWidth, was = pages && here(), size = words();
    root.style.height = h + 'px'; root.style.transform = vv && !zoomed && vv.offsetTop ? `translateY(${vv.offsetTop}px)` : '';
    root.style.setProperty('--w', size); root.style.setProperty('--h', h);
    if (!editing || !plan) {      // the keyboard coming up doesn't turn the page
      plan = layout({ w, h, words: size }); const next = pagesOf(plan.per), same = pages && next[tab].length === pages[tab].length && next[tab][0].keys.length === pages[tab][0].keys.length; pages = next;
      root.dataset.mode = plan.mode; root.toggleAttribute('data-side', plan.side); root.toggleAttribute('data-low', plan.side && h < 560); root.style.setProperty('--tray', plan.tray + 'px'); root.style.setProperty('--cols', plan.cols);
      const flank = plan.mode === 'small' || plan.mode === 'snug', middle = flank ? ui.choices : ui.heading;
      if (ui.turner.children[1] !== middle) { ui.turner.replaceChildren(ui.prev, middle, ui.next); ui.panel.replaceChildren(...flank ? [ui.heading, ui.turner] : [ui.turner, ui.choices]); }
      if (dressing.state && was && !same) { page = moved(was, pages[tab], look()); dressing.go(tab, page, counts()); }
      page = Math.min(page, pages[tab].length - 1);
    }
    sync(); measure();
  }
  function measure() { if (!root || nook.phase !== 'dressing') return; const b = ui.stage.getBoundingClientRect(), all = root.getBoundingClientRect(); root.style.setProperty('--vb', all.bottom - b.bottom); root.style.setProperty('--vr', all.right - b.right); if (b.width > 40 && b.height > 40) nook.frame({ x: b.left, y: b.top + 4, w: b.width, h: b.height - 8 }); }
  function follow() {
    if (!root) return; frame = requestAnimationFrame(follow); const at = editing || going ? null : nook.collar(), b = at && ui.stage.getBoundingClientRect(), c = ui.collar; if (c.hidden !== !at) c.hidden = !at;
    if (at) { const w = c.offsetWidth, h = c.offsetHeight, x = Math.max(4, Math.min(b.width - w - 4, at.x - b.left - w / 2)), y = Math.max(4, Math.min(b.height - h - 4, at.y - b.top - h / 2)); c.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; }
  }
  const arrows = (list, act) => e => { const i = list().indexOf(document.activeElement), n = list().length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key]; if (i < 0 || to === undefined) return; e.preventDefault(); const b = list()[(to + n) % n]; for (const x of list()) x.tabIndex = x === b ? 0 : -1; b.focus(); act?.(b); };
  function hands(stage) {
    const at = new Map(); let gap = 0; const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const up = e => { at.delete(e.pointerId); if (!at.size) sync(); };
    return { pointerdown(e) { if (e.target !== stage || going) return; stage.setPointerCapture(e.pointerId); at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 2) gap = spread(); },
      pointermove(e) { const was = at.get(e.pointerId); if (!was) return; at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 1) nook.turn((e.clientX - was[0]) * 0.011); else if (at.size === 2) { const now = spread(); nook.look(nook.near + (now - gap) / 160); gap = now; } },
      pointerup: up, pointercancel: up, wheel(e) { if (e.ctrlKey) return; nook.look(nook.near - e.deltaY / 600); sync(); } };
  }
  function mount() {
    if (root) return;
    if (!document.getElementById('tray-look')) document.head.append(el('style', { id: 'tray-look', textContent: css }));
    const button = (text, click, more = {}) => el('button', { type: 'button', textContent: text, ...more, on: { click } }), act = fn => () => { if (!going) { fn(); sync(); } };
    const view = (name, art, word, fn) => { const b = button('', act(fn), { 'aria-label': name }); b.innerHTML = art; b.append(word); return b; };
    ui.tabs = Object.fromEntries(Object.entries(TABS).map(([k, t]) => [k, button(t.label, () => goTo(k, 0), { role: 'tab', id: 'tray-' + k, 'aria-controls': 'tray-panel' })]));
    ui.title = el('h3', { className: 'name' }); ui.count = el('small');
    ui.prev = button('‹', () => { if (page) goTo(tab, page - 1); }); ui.next = button('›', () => { if (page < pages[tab].length - 1) goTo(tab, page + 1); });
    ui.choices = el('div', { className: 'choices', role: 'radiogroup' }); ui.choices.addEventListener('keydown', arrows(() => [...ui.choices.children]));
    ui.heading = el('div', { className: 'head' }, ui.title, ui.count); ui.turner = el('div', { className: 'turner' }, ui.prev, ui.heading, ui.next); ui.panel = el('div', { id: 'tray-panel', role: 'tabpanel', style: 'display:grid;gap:8px' }, ui.turner, ui.choices);
    const tabs = el('div', { className: 'tabs', role: 'tablist', 'aria-label': 'What to choose' }, ...Object.values(ui.tabs)); tabs.addEventListener('keydown', arrows(() => Object.values(ui.tabs), b => b.click()));
    ui.collar = button('', () => edit(ui.collar), { className: 'collar', hidden: true });
    ui.over = view('Show the back', ICONS.over, 'Back', () => nook.turn((Math.abs(nook.turned) > Math.PI / 2 ? 0 : Math.PI) - nook.turned)); ui.zoom = button('', act(() => nook.look(nook.near >= 0.5 ? 0 : 1)));
    ui.stage = el('div', { className: 'stage', role: 'group', 'aria-label': 'You, on the rug by the round window' }, ui.collar);
    const views = [el('div', { className: 'views l' }, ui.over, view('Turn left', ICONS.left, 'Turn', () => nook.turn(-Math.PI / 4))), el('div', { className: 'views r' }, ui.zoom, view('Turn right', ICONS.right, 'Turn', () => nook.turn(Math.PI / 4)))];
    for (const [k, fn] of Object.entries(hands(ui.stage))) ui.stage.addEventListener(k, fn, { passive: true });
    ui.note = el('p', { textContent: LATER }); ui.name = el('b'); ui.label = button('', () => edit(ui.label), { className: 'label' }); ui.label.append(el('span', {}, 'Your name · ', ui.name), el('u', { textContent: 'Edit' }));
    ui.undo = button('Undo', () => { if (dressing.state.previous && !going) run(() => nook.undo()); });
    const goes = () => button('I’m ready', () => ready(), { className: 'go' }), acts = el('div', { className: 'acts' }, ui.undo, button('Surprise me', () => { if (!going) run(() => nook.surprise()); }), goes());
    ui.input = el('input', { type: 'text', maxLength: 40, autocomplete: 'off', id: 'tray-name', 'aria-describedby': 'tray-wrong' }); ui.wrong = el('p', { id: 'tray-wrong', role: 'alert' });
    ui.edit = el('div', { className: 'edit', hidden: true, on: { keydown: e => { if (e.key === 'Escape') { e.preventDefault(); stop(); } if (e.key === 'Enter' && e.target === ui.input && !e.isComposing) { e.preventDefault(); sew(); } } } }, el('label', { htmlFor: 'tray-name' }, 'What shall we call you?', ui.input), ui.wrong, el('div', { className: 'acts' }, button('Save', sew), button('Cancel', stop), goes()));
    ui.word = el('div', { className: 'word', role: 'group', 'aria-label': 'Something to know', hidden: true }); ui.said = el('p', { className: 'said', 'aria-live': 'polite' }); ui.usual = [tabs, ui.panel, ui.label, acts];
    // in the order they're met by keyboard: tabs, choices, the ways to look, your name, then what to do. The grid puts them where they're seen
    root = el('section', { id: 'tray', 'aria-label': 'Getting dressed' }, el('div', { className: 'band' }, el('h2', { className: 'name', textContent: 'Getting dressed' }), ui.note), ui.stage, el('div', { className: 'page' }, ui.word, tabs, ui.panel, ...views, ui.label, acts, ui.edit), ui.said);
    document.body.append(root); addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit); window.visualViewport?.addEventListener('scroll', fit);
    ui.watch = new ResizeObserver(measure); ui.watch.observe(ui.stage); plan = pages = null; shown = '';
  }
  function gone() { if (!root) return; cancelAnimationFrame(frame); clearTimeout(slow); frame = 0; notice = ''; ui.watch.disconnect(); removeEventListener('resize', fit); window.visualViewport?.removeEventListener('resize', fit); window.visualViewport?.removeEventListener('scroll', fit); root.remove(); root = null; ui = {}; }
  const keepCopy = ['Save a copy', copy];
  return {
    serve(n, d) { nook = n; dressing = d; },
    ready() {
      mount(); if (notice === 'open') hush(); root.classList.remove('leaving'); ({ tab, page } = dressing.state); spoken = look(); going = false; fit(); ui.tabs[tab].focus({ preventScroll: true });
      for (const [kind, again] of waits.splice(0)) this.problem(kind, again);
      if (!frame) follow(); Promise.resolve().then(pictures).then(p => { urls = p || {}; sync(); }, () => {});      // without them every card still has its name and a plain drawing
    },
    worn: sync,
    waiting(yes) { clearTimeout(slow); if (!root) return; if (yes) slow = setTimeout(() => { if (root) ui.note.textContent = 'On its way…'; }, 500); else ui.note.textContent = LATER; },
    problem(kind, again) {
      // before there's anywhere to stand, it waits until there is. Saying yes on the title is the one that can't
      if (kind !== 'open' && nook.phase !== 'dressing') {
        if (dressing.phase !== 'idle') return void waits.push([kind, again]);
        return tell('open', 'That wasn’t kept on this device, so nothing’s changed. You can try again, or save a copy of your garden first.', [['Try again', () => { gone(); dressing.accept(); }, true], keepCopy, ['Never mind', gone]]);
      }
      if (kind === 'open') tell(kind, 'The nook didn’t open. Your garden’s safe.', [['Try again', () => { hush(); root.classList.add('leaving'); again(); }, true]]);
      if (kind === 'change') tell(kind, 'That one didn’t come. You’re still wearing what you had on.', [['Try again', () => { hush(); run(() => again()); }, true], ['Never mind', hush]]);
      if (kind === 'save') tell(kind, 'That wasn’t kept on this device. You can try again, or save a copy of your garden first.', [['Try again', () => { if (again()) { hush(); say('That’s kept now.'); } }, true], keepCopy]);
      if (kind === 'volatile') tell(kind, 'This viewer keeps nothing once the page is closed. Save a copy, or carry on just for this visit.', asked ? [keepCopy, ['Play just this visit', () => ready({ justThisVisit: true }), true]] : [keepCopy, ['Carry on', hush, true]]);
      if (kind === 'settled') say('What was still on its way has been let go. You’re wearing what you see.');
    },
    offer(yes) {
      document.getElementById('ask-dress')?.remove(); if (!yes) return;
      if (!document.getElementById('tray-look')) document.head.append(el('style', { id: 'tray-look', textContent: css }));
      document.getElementById('return').after(el('div', { id: 'ask-dress', role: 'group', 'aria-label': 'Getting dressed' }, el('p', { textContent: 'You can choose how you look now: skin, hair, clothes and your name. Your garden stays as it is.' }), el('div', {}, el('button', { type: 'button', className: 'yes', textContent: 'Get dressed', on: { click: () => dressing.accept() } }), el('button', { type: 'button', textContent: 'No, thank you', on: { click: () => dressing.decline() } }))));
    },
    leaving() { going = true; if (root) { root.classList.add('leaving'); say('The garden’s opening.'); } },
    gone, get up() { return !!root; },
  };
}
