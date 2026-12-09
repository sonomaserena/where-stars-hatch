// The growth silhouettes on the Look Closer page (D-031): faint outlines of what each family becomes,
// front on, drawn from its own Budling and Bloom sheets (CH-28 to CH-35), never another family's.
// Heights follow the design's targets (100%, 125%, 150%), so the three read as one creature growing.
// Engine-free: each is a small SVG string.
export const STAGES = ['hatchling', 'budling', 'bloom'];
const SCALE = { hatchling: 1, budling: 1.25, bloom: 1.5 };

// wings, behind the body, per family: the Budling's buds and the Bloom's full wings
const WINGS = {
  bunny: { budling: '<ellipse cx="31" cy="60" rx="7" ry="5"/><ellipse cx="69" cy="60" rx="7" ry="5"/>',
    // dandelion wings: two soft rounded lobes each side with a scalloped edge
    bloom: '<path d="M44 58 C30 34 10 36 9 50 C8 60 22 64 44 62 C26 68 14 78 20 86 C28 92 40 80 46 66Z"/><path d="M56 58 C70 34 90 36 91 50 C92 60 78 64 56 62 C74 68 86 78 80 86 C72 92 60 80 54 66Z"/>' },
  fox: { budling: '<path d="M40 60 C30 50 24 54 27 62 C30 68 38 66 40 60Z"/><path d="M60 60 C70 50 76 54 73 62 C70 68 62 66 60 60Z"/>',
    // butterfly wings: a large upper lobe and a smaller lower one each side
    bloom: '<path d="M45 60 C34 30 8 28 6 44 C5 56 22 62 45 64 C28 70 16 82 24 88 C32 92 42 80 47 68Z"/><path d="M55 60 C66 30 92 28 94 44 C95 56 78 62 55 64 C72 70 84 82 76 88 C68 92 58 80 53 68Z"/>' },
  bear: { budling: '<path d="M40 60 C28 52 22 58 26 64 C30 68 38 66 40 60Z"/><path d="M60 60 C72 52 78 58 74 64 C70 68 62 66 60 60Z"/>',
    // leaf wings: pointed leaves, a big one and a smaller one each side
    bloom: '<path d="M44 58 C30 46 12 38 4 30 C8 48 20 62 44 64Z"/><path d="M44 64 C30 68 18 74 10 86 C26 86 38 78 46 68Z"/><path d="M56 58 C70 46 88 38 96 30 C92 48 80 62 56 64Z"/><path d="M56 64 C70 68 82 74 90 86 C74 86 62 78 54 68Z"/>' },
  axolotl: { budling: '<ellipse cx="32" cy="62" rx="6" ry="7"/><ellipse cx="68" cy="62" rx="6" ry="7"/>',
    // fin-wings: ribbed, swept back, like a water dragon's
    bloom: '<path d="M44 56 C34 40 16 30 6 32 C12 38 10 44 16 46 C12 50 12 56 18 58 C14 62 16 68 24 68 C32 68 40 66 46 64Z"/><path d="M56 56 C66 40 84 30 94 32 C88 38 90 44 84 46 C88 50 88 56 82 58 C86 62 84 68 76 68 C68 68 60 66 54 64Z"/>' },
};
// the head's own shape: ears, frills or a crown, by family and stage
function head(family, stage) {
  if (family === 'bunny') return stage === 'hatchling'
    ? '<ellipse cx="41" cy="18" rx="6" ry="16"/><ellipse cx="59" cy="18" rx="6" ry="16"/>'
    // a Budling's and Bloom's ears grow long and fall at the sides
    : `<path d="M43 30 C31 27 24 38 25 ${stage === 'bloom' ? 62 : 56} C26 ${stage === 'bloom' ? 70 : 64} 33 ${stage === 'bloom' ? 70 : 64} 33 ${stage === 'bloom' ? 60 : 54} C34 44 38 37 45 33Z"/><path d="M57 30 C69 27 76 38 75 ${stage === 'bloom' ? 62 : 56} C74 ${stage === 'bloom' ? 70 : 64} 67 ${stage === 'bloom' ? 70 : 64} 67 ${stage === 'bloom' ? 60 : 54} C66 44 62 37 55 33Z"/>${stage === 'bloom' ? '<circle cx="42" cy="25" r="3.5"/><circle cx="50" cy="22" r="4"/><circle cx="58" cy="25" r="3.5"/>' : ''}`;
  if (family === 'fox') { const h = stage === 'hatchling' ? 16 : 20; return `<path d="M30 34 L34 ${34 - h} L46 26Z"/><path d="M70 34 L66 ${34 - h} L54 26Z"/>`; }
  if (family === 'bear') return `<circle cx="33" cy="24" r="7"/><circle cx="67" cy="24" r="7"/>${stage === 'bloom' ? '<circle cx="45" cy="17" r="4"/><circle cx="50" cy="13" r="4"/><circle cx="55" cy="17" r="4"/>' : ''}`;
  // axolotl frills: three a side, fuller as it grows
  const w = stage === 'hatchling' ? 3 : stage === 'budling' ? 4.5 : 5.5, L = stage === 'hatchling' ? 9 : stage === 'budling' ? 12 : 14;
  return [[26, -0.6], [24, 0], [26, 0.6]].map(([x, a], i) => { const y = 26 + i * 7;
    return `<ellipse cx="${x - L * 0.45}" cy="${y + a * L * 0.6}" rx="${L * 0.6}" ry="${w}" transform="rotate(${a * 30} ${x} ${y})"/><ellipse cx="${100 - x + L * 0.45}" cy="${y + a * L * 0.6}" rx="${L * 0.6}" ry="${w}" transform="rotate(${-a * 30} ${100 - x} ${y})"/>`; }).join('');
}
// the tail, peeking out to one side
function tail(family, stage) {
  const k = stage === 'hatchling' ? 1 : stage === 'budling' ? 1.15 : 1.35;
  if (family === 'fox') return `<path d="M60 86 C${72 * k} 88 ${86} ${80 - 6 * k} ${84} ${66 - 6 * k} C${80} ${72} 74 76 62 78Z"/>`;
  if (family === 'axolotl') return `<path d="M58 88 C72 92 ${80 + 6 * k} 86 ${88 + 4 * k} ${78 - 4 * k} C82 84 72 86 60 82Z"/>`;
  if (family === 'bunny') return '<circle cx="66" cy="84" r="5"/>';
  return '<circle cx="65" cy="86" r="4"/>';
}
export function silhouette(family, stage) {
  const k = SCALE[stage], grow = stage === 'hatchling' ? 0 : stage === 'budling' ? 2 : 4;   // a little longer in the body as it grows
  // the head gets relatively smaller as the creature grows, as the sheets show
  const hr = 20 - grow, bodyH = 18 + grow * 1.5;
  const body = family === 'axolotl'
    ? `<ellipse cx="50" cy="${48 - grow}" rx="${hr + 4}" ry="${hr - 2}"/><ellipse cx="50" cy="${76 - grow * 0.5}" rx="15" ry="${bodyH * 0.7}"/>`
    : `<circle cx="50" cy="${44 - grow}" r="${hr}"/><ellipse cx="50" cy="${76 - grow * 0.5}" rx="${16 - grow * 0.4}" ry="${bodyH * 0.75}"/>`;
  const feet = '<ellipse cx="41" cy="92" rx="6" ry="4"/><ellipse cx="59" cy="92" rx="6" ry="4"/>';
  const wings = WINGS[family]?.[stage] || '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true" data-family="${family}" data-stage="${stage}"><g transform="translate(50 96) scale(${k / SCALE.bloom}) translate(-50 -96)"><g opacity=".55">${wings}</g>${tail(family, stage)}${body}<g transform="translate(0 ${-grow})">${head(family, stage)}</g>${feet}</g></svg>`;
}
