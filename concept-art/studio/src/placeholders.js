// Programmatic placeholder artwork for testing templates and the compositor before real
// illustrations exist. Each image is a small self-contained SVG, plainly marked PLACEHOLDER, with
// a known ground line so baseline placement can be checked. Pure: no DOM, same output everywhere.
import { sha256Hex } from './model.js';

const TINTS = [
  { name: 'rose', fill: '#E9B7C0', deep: '#B9707E' },
  { name: 'sage', fill: '#B5C7A0', deep: '#6F8C5B' },
  { name: 'amber', fill: '#E9C48E', deep: '#B07A3E' },
  { name: 'pearl', fill: '#D9D5E8', deep: '#8C84AE' },
];

const SHAPES = {
  // 400 x 480, ground at y 440
  tree: (t) => `<path d="M188 440C190 380 186 330 178 300L222 300C214 330 210 380 212 440Z" fill="${t.deep}"/>` +
    `<ellipse cx="200" cy="200" rx="150" ry="118" fill="${t.fill}"/><ellipse cx="128" cy="236" rx="78" ry="62" fill="${t.fill}"/><ellipse cx="276" cy="232" rx="80" ry="64" fill="${t.fill}"/>` +
    `<path d="M200 300C190 260 160 236 130 226M200 290C214 252 244 236 270 230M200 300L200 180" stroke="${t.deep}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  tuft: (t) => Array.from({ length: 15 }, (_, i) => {
    const x = 70 + i * 18, h = 150 + ((i * 47) % 120), lean = ((i * 29) % 50) - 25;
    return `<path d="M${x - 7} 440Q${x + lean / 2} ${440 - h / 2} ${x + lean} ${440 - h}Q${x + lean / 3 + 4} ${440 - h / 2} ${x + 7} 440Z" fill="${i % 3 ? t.fill : t.deep}"/>`;
  }).join(''),
  figure: (t) => `<ellipse cx="200" cy="120" rx="58" ry="62" fill="${t.fill}"/><path d="M150 190Q200 168 250 190L276 330Q200 350 124 330Z" fill="${t.fill}"/>` +
    `<path d="M132 206L96 300M268 206L304 300" stroke="${t.fill}" stroke-width="26" stroke-linecap="round"/><path d="M168 336L164 436M232 336L236 436" stroke="${t.deep}" stroke-width="30" stroke-linecap="round"/>`,
  object: (t) => `<path d="M110 440L120 250Q200 214 280 250L290 440Z" fill="${t.fill}"/><path d="M120 250Q200 214 280 250Q200 284 120 250Z" fill="${t.deep}"/>` +
    `<path d="M150 236Q200 120 250 236" fill="none" stroke="${t.deep}" stroke-width="12" stroke-linecap="round"/><rect x="170" y="330" width="60" height="70" rx="8" fill="${t.deep}" opacity="0.5"/>`,
  // 400 x 400, no ground line
  diagram: (t) => `<g fill="none" stroke="${t.deep}" stroke-width="3"><circle cx="200" cy="200" r="120"/><circle cx="200" cy="200" r="60" stroke-dasharray="10 8"/>` +
    `<path d="M200 60V340M60 200H340M115 115L285 285M285 115L115 285" stroke-width="2"/></g>` +
    `<g stroke="${t.deep}" stroke-width="2"><path d="M60 360H340M60 352V368M340 352V368"/></g>`,
  detail: (t) => `<circle cx="200" cy="196" r="150" fill="${t.fill}"/><circle cx="200" cy="196" r="150" fill="none" stroke="${t.deep}" stroke-width="4"/>` +
    `<path d="M120 250Q200 90 290 150Q240 260 120 250Z" fill="${t.deep}"/><path d="M130 244Q210 180 280 156" stroke="${t.fill}" stroke-width="4" fill="none"/>`,
};
const SIZE = { tree: [400, 480, 440], tuft: [400, 480, 440], figure: [400, 480, 440], object: [400, 480, 440], diagram: [400, 400, null], detail: [400, 400, null] };

export function placeholderShape(template, slot) {
  if (slot.role === 'diagram' || slot.role === 'detail') return slot.role;
  return { tree: 'tree', ground: 'tuft', people: 'figure', companion: 'figure' }[template.coverageKey] ?? 'object';
}

export function placeholderSvg(shape, tint) {
  const t = TINTS.find((x) => x.name === tint) ?? TINTS[0];
  const [w, h, ground] = SIZE[shape];
  const hatch = `<pattern id="h" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(45)"><path d="M0 0V14" stroke="#ffffff" stroke-width="3" stroke-opacity="0.35"/></pattern>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${hatch}</defs>` +
    `<g>${SHAPES[shape](t)}</g><rect width="${w}" height="${h}" fill="url(#h)"/>` +
    (ground ? `<path d="M20 ${ground}H380" stroke="${t.deep}" stroke-width="3"/>` : '') +
    `<text x="${w / 2}" y="${h - 8}" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="5" fill="${t.deep}">PLACEHOLDER</text></svg>`;
}

const b64 = (s) => (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'));

export async function placeholderSource(shape, tint) {
  const svg = placeholderSvg(shape, tint);
  const [width, height, ground] = SIZE[shape];
  return {
    id: `placeholder-${shape}-${tint}`, groundY: ground,
    source: { name: `placeholder ${shape} ${tint}`, mime: 'image/svg+xml', sha256: await sha256Hex(new TextEncoder().encode(svg)), width, height,
      data: 'data:image/svg+xml;base64,' + b64(svg), status: 'placeholder' },
  };
}

// Fill every empty image and swatch slot (or all of them with { replace: true }) with placeholder
// content. Returns a new project; real assignments are never replaced unless asked.
export async function fillPlaceholders(project, template, { replace = false } = {}) {
  const sources = { ...project.sources };
  const slots = { ...project.slots };
  const index = {};
  const palette = Object.values(template.theme.colors).filter((c) => /^#[0-9A-F]{6}$/.test(c));
  for (const slot of template.slots) {
    if (slot.contentFrom) continue;
    const a = slots[slot.id];
    const key = slot.section ?? '';
    const i = (index[key] = (index[key] ?? -1) + 1);
    if (slot.kind === 'image' && (replace || !a?.source)) {
      const shape = placeholderShape(template, slot);
      const { id, source, groundY } = await placeholderSource(shape, TINTS[i % TINTS.length].name);
      sources[id] = source;
      slots[slot.id] = { ...(a ?? {}), source: id, crop: { x: 0, y: 0, w: source.width, h: source.height }, fit: 'contain', zoom: 0.9,
        ...(slot.baseline && groundY ? { groundY, align: undefined } : { groundY: undefined, align: 'center' }), offset: { x: 0, y: 0 }, feather: 0, placeholder: true, rev: (a?.rev ?? 0) + 1 };
    }
    if (slot.kind === 'swatch' && (replace || !a?.hex)) {
      slots[slot.id] = { ...(a ?? {}), name: a?.name ?? slot.default?.name ?? 'SWATCH', hex: palette[(i * 5 + 3) % palette.length], valueSource: 'placeholder test value, not a plan value', placeholder: true, rev: (a?.rev ?? 0) + 1 };
    }
  }
  return { ...project, sources, slots };
}

// Remove placeholder assignments and sources that nothing uses any more.
export function clearPlaceholders(project) {
  const slots = Object.fromEntries(Object.entries(project.slots).filter(([, a]) => !a.placeholder));
  const used = new Set(Object.values(slots).map((a) => a.source).filter(Boolean));
  const sources = Object.fromEntries(Object.entries(project.sources).filter(([id, s]) => s.status !== 'placeholder' || used.has(id)));
  return { ...project, slots, sources };
}
