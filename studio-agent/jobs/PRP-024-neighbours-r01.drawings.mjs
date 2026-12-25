// The eight line drawings for the Correspondence Book's neighbours (PRP-024-neighbours-r01).
// Usage, from the repository root: node studio-agent/jobs/PRP-024-neighbours-r01.drawings.mjs OUT_DIR (needs Playwright's Chromium).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const font = (f) => readFileSync(new URL(`../../concept-art/studio/fonts/${f}.woff2`, import.meta.url)).toString('base64');
const INK = '#5b463c', SOFT = '#a58b78', ROSE = '#c07f83', PAGE = '#fffaf0', FELT = '#f6e3c6', GREEN = '#dfe3c4', LIT = '#f5d58a', INDIGO = '#2b3a5e', GREY = '#c9bdae', TIN = '#d9dad6';
const T = (x, y, s, z = 30, o = {}) => String(s).split('\n').map((l, i) => `<text x="${x}" y="${y + i * z * 1.15}" font-size="${z}" text-anchor="${o.a ?? 'middle'}" fill="${o.c ?? INK}" ${o.i ? 'font-style="italic"' : ''} ${o.b ? 'font-weight="700"' : ''}>${l}</text>`).join('');
const P = (d, f = 'none', w = 4, c = INK, x = '') => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const C = (x, y, r, f = 'none', w = 4, c = INK, z = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}" ${z}/>`;
const R = (x, y, w, h, f = 'none', s = 4, r = 0, c = INK, z = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${s}" ${z}/>`;
const G = (x, y, s, b, z = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${z}>${b}</g>`;
const DASH = 'stroke-dasharray="14 11"';
// heads: about 100 units across, middle at 0,0
const face = (happy) => C(-15, 4, 4, INK, 0) + C(15, 4, 4, INK, 0) + P(happy ? 'M-9 19 Q0 30 9 19 Z' : 'M-9 19 Q0 26 9 19', happy ? ROSE : 'none', 3);
const HEAD = {
  birdsong: (h) => C(-34, -38, 19, FELT) + C(34, -38, 19, FELT) + C(0, 0, 44, PAGE) + P('M-43 -8 Q-28 -40 0 -30 Q28 -40 43 -8') + C(-15, 4, 12, 'none', 3) + C(15, 4, 12, 'none', 3) + P('M-3 3 Q0 0 3 3', 'none', 3) + face(h),
  you: (h) => C(-36, -36, 17, '#d9b68c') + C(36, -36, 17, '#d9b68c') + C(0, 0, 44, PAGE) + P('M-43 -6 Q-10 -14 0 -38 Q10 -14 43 -6') + face(h),
  angler: (h) => C(0, 0, 44, PAGE) + face(h) + P('M-78 -12 Q0 -36 78 -12 Q44 -24 36 -28 Q30 -66 0 -66 Q-30 -66 -36 -28 Q-44 -24 -78 -12 Z', LIT) + P('M-35 -32 Q0 -44 35 -32', 'none', 7, '#6f9a96'),
  friend: (h) => C(0, 0, 44, PAGE) + P('M-44 2 Q-50 -50 0 -52 Q50 -50 44 2 Q34 -22 8 -26 Q-20 -10 -44 2 Z', '#b98f74') + face(h),
};
const hoop = (x, y, r, who, o = {}) => G(x, y, r / 88, R(-9, -106, 18, 18, LIT, 4, 4) + C(0, 0, 88, FELT, 9, o.grey ? SOFT : '#b98a5a') + C(0, 0, 76, 'none', 3, SOFT, 'stroke-dasharray="9 8"')
  + (who === 'away' ? P('M-24 40 V-34 M24 40 V-2 M-24 -34 Q-24 -42 -16 -40 M-24 2 H24 M-24 -18 H-8') + C(4, -10, 13, '#e3b3b4', 3) + P('M-4 -14 Q4 -20 12 -14 M-6 -8 Q4 -14 14 -6', 'none', 2) : G(0, 8, 1.05, HEAD[who]())));
// whole people, feet at 0,0, about 230 tall
const person = (x, y, s, who, o = {}) => G(x, y, s, P('M-24 -52 V-8 H-6 V-48 H6 V-8 H24 V-52', '#cdbfa9') + P('M-44 -50 Q-50 -122 0 -124 Q50 -122 44 -50 Z', who === 'angler' ? GREEN : '#dcc6dc') + G(0, -162, 1, HEAD[who](o.happy)) + (o.cup ? G(o.cup * 58, -158, o.cup, P('M-14 -20 L-10 20 L20 15 L20 -15 Z', TIN)) + P(`M${o.cup * 40} -96 Q${o.cup * 66} -104 ${o.cup * 58} -138`, 'none', 8, '#dcc6dc') : ''));
const tree = (x, y, s) => G(x, y, s, P('M-7 0 V-50 H7 V0', '#cbb08c') + P('M-50 -78 Q-62 -124 -20 -128 Q8 -156 38 -126 Q66 -112 52 -76 Q30 -42 0 -50 Q-34 -42 -50 -78 Z', GREEN));
const daisy = (x, y) => C(x, y, 6, LIT, 2) + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 12}" rx="5" ry="7" fill="${PAGE}" stroke="${INK}" stroke-width="2" transform="rotate(${a} ${x} ${y})"/>`).join('');
const btn = (x, y, w, h, s, z, on = true) => R(x, y, w, h, on ? INDIGO : '#eee4d3', on ? 0 : 3, h / 2, GREY) + T(x + w / 2, y + h / 2 + z * .32, s, z, { c: on ? '#fff6e4' : '#a99c8c' });
const phone = (x, y, w, h, b, c = PAGE) => R(x - 12, y - 12, w + 24, h + 24, INK, 0, 46) + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${R(0, 0, w, h, c, 0, 36)}${b}</svg>`;
const cross = (x, y, r) => P(`M${x - r} ${y + r} L${x + r} ${y - r}`, 'none', 9, '#b5483f');
const arrow = (x, y, a, c = ROSE) => G(x, y, 1, `<g transform="rotate(${a})">${P('M-18 -14 L4 0 L-18 14', 'none', 6, c)}</g>`);
const D = {};
// One neighbour's page
D.diagram = [1440, 860, phone(530, 40, 400, 780, P('M22 0 V780', 'none', 9, '#c96a4e') + hoop(212, 176, 122, 'birdsong') + T(212, 366, 'Mrs. Birdsong', 48, { b: 1 }) + T(212, 414, 'Knitting by the window.', 31, { i: 1 })
  + btn(56, 468, 312, 74, 'Call', 36) + btn(56, 562, 312, 74, 'See where they are', 34) + btn(56, 656, 312, 74, 'Write', 36))
  + P('M480 190 H590', 'none', 4, ROSE) + arrow(598, 190, 0) + T(462, 182, 'Tap to look closer', 38, { a: 'end' }) + T(462, 224, 'The portrait fills the page.', 30, { a: 'end', i: 1 })
  + P('M480 442 H568', 'none', 4, ROSE) + arrow(576, 442, 0) + T(462, 444, 'One line about their day', 38, { a: 'end' }) + T(462, 486, 'A small hint, no more.', 30, { a: 'end', i: 1 })
  + [['Pick up the tin cup.', 545], ['Go and look, quietly.', 639], ['Leave a letter in the book.', 733]].map(([s, y]) => P(`M960 ${y} H900`, 'none', 4, ROSE) + arrow(894, y, 180) + T(980, y + 11, s, 36, { a: 'start' })).join('')];
// Here, busy or away
const page3 = (x, who, line, see, t) => R(x, 74, 244, 560, PAGE, 4, 24) + hoop(x + 122, 178, 72, who) + T(x + 122, 304, 'Mrs. Birdsong', 32, { b: 1 }) + T(x + 122, 340, line, 25, { i: 1 }) + btn(x + 18, 402, 208, 54, 'Call', 27) + btn(x + 18, 474, 208, 54, 'See where they are', 24, see) + btn(x + 18, 546, 208, 54, 'Write', 27) + T(x + 122, 50, t, 38, { b: 1 }) + T(x + 122, 676, who === 'away' ? 'Leave a message.' : see === true && t === 'Busy' ? 'Call anyway.' : 'Go ahead.', 28, { i: 1, c: ROSE });
D['compare-1'] = [800, 700, page3(12, 'birdsong', 'Out by the daisies.', true, 'Here') + page3(278, 'birdsong', 'In the middle of\na very long story.', true, 'Busy') + page3(544, 'away', 'Away for now.', false, 'Away')];
// A neighbour or a real person
D['compare-2'] = [800, 700, T(200, 52, 'A neighbour', 42, { b: 1 }) + R(20, 78, 360, 520, PAGE, 4, 28) + hoop(200, 196, 84, 'angler') + T(200, 334, 'The Angler', 38, { b: 1 }) + btn(52, 372, 296, 58, 'Call', 32) + btn(52, 444, 296, 58, 'See where they are', 31) + btn(52, 516, 296, 58, 'Write', 32) + T(200, 646, 'Lives in the game.', 32, { i: 1, c: ROSE })
  + T(600, 52, 'Your friend', 42, { b: 1 }) + R(420, 78, 360, 520, PAGE, 4, 28) + hoop(600, 196, 84, 'friend') + T(600, 334, 'The other player', 38, { b: 1 }) + btn(452, 372, 296, 58, 'Write', 32) + btn(452, 444, 296, 58, 'Send a gift', 32) + T(600, 646, 'Has a life. The book\nnever says if they’re about.', 32, { i: 1, c: ROSE })];
// How far the view goes
const hill = (y, w = 620) => P(`M0 ${y + 34} Q${w / 2} ${y - 30} ${w} ${y + 34}`, 'none', 5);
const view = (x, y, w, h) => R(x, y, w, h, 'none', 5, 26, ROSE, DASH);
const house = (x, y, s, lit) => G(x, y, s, R(-110, -120, 220, 120, PAGE, 5, 14) + P('M-150 -112 Q-90 -230 0 -240 Q90 -230 150 -112 Q0 -136 -150 -112 Z', '#e2b0ae', 5) + P('M-78 0 V-60 Q-52 -92 -26 -60 V0', '#d9bfa0', 5) + C(48, -62, 36, lit, 5) + (lit === LIT ? P('M30 -31 Q30 -48 48 -48 Q66 -48 66 -31 Q48 -22 30 -31 Z', '#dcc6dc', 2) + G(48, -61, .3, HEAD.birdsong()) : '') + (lit === LIT ? '' : P('M48 -98 V-26 M12 -62 H84', 'none', 3)));
D['condition-1'] = [620, 1125, T(310, 48, 'Out in the open: beside them', 38, { b: 1 }) + hill(306) + tree(120, 302, .95) + person(330, 292, .82, 'angler') + daisy(520, 300) + view(214, 76, 250, 246)
  + T(310, 422, 'Indoors: outside the window', 38, { b: 1 }) + hill(676) + house(310, 666, .86, LIT) + view(270, 540, 168, 152)
  + T(310, 792, 'Nettle’s: as far as the gate', 38, { b: 1 }) + hill(1040) + P('M330 1024 V900 M470 1026 V900', 'none', 12) + P('M344 1012 V926 Q400 890 456 926 V1012 Z', GREEN, 5) + P('M372 1012 V912 M400 1012 V904 M428 1012 V912', 'none', 3) + P('M330 940 Q250 912 170 940 Q90 916 0 944 M470 940 Q540 914 620 944', 'none', 5, '#8d9a6a') + person(170, 1028, .62, 'you') + view(310, 856, 180, 188)
  + T(310, 1100, 'The dashed frame is what you see.', 32, { i: 1, c: ROSE })];
// Back to me
D['condition-2'] = [620, 1125, T(310, 48, 'Off it goes', 40, { b: 1 }) + P('M0 520 Q310 380 620 520', 'none', 5) + tree(262, 446, 1.05) + tree(372, 450, .8) + person(92, 484, .72, 'you') + person(528, 484, .72, 'angler') + P('M118 300 C200 90 410 90 506 278', 'none', 6, ROSE, DASH) + arrow(510, 292, 68) + T(92, 552, 'You haven’t moved.', 32, { i: 1, a: 'start' }).replace('x="92"', 'x="24"')
  + P('M60 610 H560', 'none', 2, SOFT) + T(310, 672, 'Two ways home', 40, { b: 1 }) + btn(140, 706, 340, 92, 'Back to me', 42) + T(310, 856, 'or', 36, { i: 1 }) + C(310, 966, 82, PAGE, 5) + C(338, 942, 40, FELT, 5) + P('M388 892 L428 852', 'none', 6, ROSE) + arrow(432, 848, -45) + T(310, 1100, 'just start walking.', 36, { i: 1 })];
// While you're talking
D['condition-3'] = [620, 1125, phone(74, 26, 420, 1000, C(210, 900, 480, '#e9ecd2', 4) + P('M0 0', 'none') + tree(66, 470, 1.1) + tree(368, 476, .9) + person(212, 636, 1.05, 'you', { cup: 1 }) + P('M292 470 L420 430', 'none', 5, ROSE) + daisy(110, 600) + daisy(330, 622) + R(18, 716, 384, 262, PAGE, 4, 28) + hoop(84, 802, 50, 'birdsong') + T(150, 792, 'Mrs. Birdsong', 34, { a: 'start', b: 1 }) + T(40, 892, 'Oh good, it’s you. I was\njust telling the teapot.', 34, { a: 'start' }), '#eef0f4')
  + P('M512 692 H596', 'none', 4, ROSE, DASH) + P('M546 716 H566 V1018 H546', 'none', 4, ROSE) + `<g transform="translate(602 868) rotate(-90)">${T(0, 0, 'never higher', 32, { i: 1 })}</g>` + T(284, 1098, 'You can still see your garden.', 36, { i: 1 })];
// With motion reduced
const pane = (x, y, b, o = 1) => `<g opacity="${o}">${R(x, y, 250, 300, PAGE, 5, 26)}<svg x="${x}" y="${y}" width="250" height="300" viewBox="0 0 250 300">${b}</svg></g>`;
const mine = P('M0 262 Q125 214 250 262', 'none', 4) + person(125, 248, .84, 'you'), theirs = P('M0 262 Q125 214 250 262', 'none', 4) + person(125, 248, .84, 'angler');
D['condition-4'] = [620, 1125, T(310, 48, 'The yarn is already tight', 40, { b: 1 }) + P('M0 352 Q310 300 620 352', 'none', 5) + person(104, 338, .92, 'you', { cup: 1 }) + person(516, 338, .92, 'birdsong', { cup: -1, happy: 1 }) + P('M172 193 H448', 'none', 6, ROSE)
  + P('M60 424 H560', 'none', 2, SOFT) + T(310, 488, 'One gentle fade', 40, { b: 1 }) + pane(36, 520, mine) + pane(185, 640, mine, .45) + pane(185, 640, theirs, .45) + pane(334, 760, theirs) + T(310, 1112, 'No journey over the trees.', 36, { i: 1 })];
// What the book never does
const never = [['A green dot', C(0, 0, 40, '#a9c48b', 5)], ['A count of\nmissed calls', C(0, 0, 44, '#e3b3b4', 5) + T(0, 17, '3', 52, { b: 1 })], ['A date they’ll\nbe back', R(-46, -40, 92, 84, PAGE, 5, 10) + P('M-46 -14 H46 M-24 -52 V-30 M24 -52 V-30') + C(16, 16, 9, ROSE, 0)], ['A ringing bell', P('M-40 28 Q-30 14 -30 -8 Q-28 -42 0 -44 Q28 -42 30 -8 Q30 14 40 28 Z', LIT, 5) + P('M-10 34 Q0 48 10 34') + P('M-54 -30 Q-62 -12 -56 6 M54 -30 Q62 -12 56 6')], ['A list ranking\nyour friends', [0, 1, 2].map((i) => T(-40, -22 + i * 34, i + 1, 32, { b: 1 }) + P(`M-20 ${-32 + i * 34} H${46 - i * 16}`, 'none', 7, SOFT)).join('')]];
D['condition-5'] = [620, 1125, never.map(([s, b], i) => { const y = 122 + i * 218; return G(150, y, 1.35, b) + cross(150, y, 88) + T(284, y + (s.includes('\n') ? -4 : 14), s, 46, { a: 'start' }) + (i < 4 ? P(`M60 ${y + 109} H560`, 'none', 2, '#dcc9b2') : ''); }).join('')];
const b = await chromium.launch(); const pg = await b.newPage({ deviceScaleFactor: 2 });
for (const [n, [w, h, body]] of Object.entries(D)) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.setContent(`<style>@font-face{font-family:G;src:url(data:font/woff2;base64,${font('eb-garamond-latin-500-normal')})}@font-face{font-family:G;font-weight:700;src:url(data:font/woff2;base64,${font('eb-garamond-latin-700-normal')})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${font('eb-garamond-latin-400-italic')})}body{margin:0;background:#fdf1dc}text{font-family:G}</style><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${body}</svg>`);
  await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: `${OUT}/${n}.png` }); console.log(n);
}
await b.close();
