// Artwork names and identity (G5): every imported or generated picture gets a human-readable display name
// that is pure metadata. Renaming never touches the bytes, checksum, record, placements or review history.
// Older items without a name recover one from their panel, original filename or record title, so nothing
// has to be reimported or renamed. Pure and DOM-free.

const DASH = ' — ';
const stem = (file) => String(file ?? '').split('/').pop().replace(/\.(png|jpe?g|webp|gif)$/i, '').trim();
// A record title the Studio wrote by default ("BOT-023 2026-12-10"), not a meaningful name.
const DEFAULT_TITLE = /^[A-Za-z0-9-]*\s\d{4}-\d\d-\d\d$/;
// Camera roll and tool exports: an original filename that identifies nothing on its own.
const OPAQUE_FILE = /^(img|image|dsc|photo|screenshot|screen shot|chatgpt image|download|untitled)[\s_-]*[\d\s_:.-]*$|^[0-9a-f]{8}-[0-9a-f]{4}-|^[\d\s_:.-]+$/i;

export const cleanName = (s, max = 120) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// Sheet labels are set in capitals ("WITH A RESIDENT"); a name reads in sentence-like title case
// ("With a Resident", "Three-quarter", "Stem & Attachment"). Mixed-case labels are kept as written.
const SMALL = new Set(['a', 'an', 'and', 'or', 'of', 'the', 'in', 'on', 'at', 'to', 'for', 'by', 'vs']);
export function niceLabel(label) {
  const s = cleanName(label);
  if (!s || /[a-z]/.test(s)) return s;
  return s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^[a-z]/, (c) => c.toUpperCase()))).join(' ');
}

// "BOT-023 — Front": the suggestion when a panel is chosen for an import.
export function suggestName(code, panelLabel) {
  const label = niceLabel(panelLabel);
  return [cleanName(code), label].filter(Boolean).join(DASH);
}

// A stable short identity for a picture, from its checksum.
export const shortId = (sha256) => String(sha256 ?? '').slice(0, 8);

// The display name of a generated or imported item ({ name, record }), given the panels it sits in.
// Order: the founder's own name, the panel it is placed in, the original filename, a meaningful record title,
// then a distinguishable fallback built from the asset code, the tool, the time and the checksum.
export function displayName(item, { panels = [], code = '' } = {}) {
  const r = item?.record ?? {};
  const asset = r.asset?.code || code;
  if (cleanName(item?.name)) return cleanName(item.name);
  if (panels.length) return suggestName(asset, panels[0].label);
  const intended = r.intendedPanels?.[0]?.label;
  if (intended) return suggestName(asset, intended);
  const file = stem(r.importedFile ?? item?.originalName);
  if (file && !OPAQUE_FILE.test(file)) return file;
  if (cleanName(r.title) && !DEFAULT_TITLE.test(cleanName(r.title)) && stem(r.title) !== file) return cleanName(r.title);
  if (file) return [cleanName(asset), file].filter(Boolean).join(' · ');
  return fallbackName({ code: asset, provider: (r.providerLabel ?? r.provider ?? '').replace(/\s*\(.*\)$/, ''), at: r.generatedAt, sha256: r.sha256 });
}

// The display name of a sheet source that is not in this device's generated collection.
export function sourceName(source, { panels = [], code = '' } = {}) {
  if (cleanName(source?.displayName)) return cleanName(source.displayName);
  if (source?.generation) return displayName({ record: source.generation }, { panels, code });
  if (panels.length) return suggestName(code, panels[0].label);
  const file = stem(source?.name ?? source?.path);
  if (file && !OPAQUE_FILE.test(file)) return file;
  if (file) return [cleanName(code), file].filter(Boolean).join(' · ');
  return fallbackName({ code, provider: 'Imported', at: source?.importedAt, sha256: source?.sha256 });
}

export function fallbackName({ code = '', provider = '', at = '', sha256 = '' }) {
  const when = String(at ?? '').slice(0, 16).replace('T', ' ');
  return [cleanName(code), [cleanName(provider), when].filter(Boolean).join(' '), sha256 ? '#' + shortId(sha256) : ''].filter(Boolean).join(' · ') || 'Artwork';
}

// Two different pictures never share a name on screen: every name used by more than one picture gets the
// picture's short identity added ("BOT-023 — Front · #1a2b3c4d"). Stable, because the identity is the checksum.
export function distinguish(items, nameKey = 'name') {
  const count = new Map();
  for (const it of items) count.set(it[nameKey], (count.get(it[nameKey]) ?? 0) + 1);
  for (const it of items) if (count.get(it[nameKey]) > 1 && it.sha256) { it[nameKey] = `${it[nameKey]} · #${shortId(it.sha256)}`; it.sameName = true; }
  return items;
}

// A name not already used by another picture of this asset: "BOT-023 — Front", then "BOT-023 — Front 2".
export function uniqueName(name, taken) {
  const base = cleanName(name);
  if (!base) return '';
  const used = new Set([...taken].map((t) => cleanName(t).toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) if (!used.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`;
}

// The extension that matches the bytes, from a MIME type or a data URL.
export function extensionOf(mimeOrDataUrl) {
  const m = /^data:([^;,]+)/.exec(String(mimeOrDataUrl ?? ''))?.[1] ?? String(mimeOrDataUrl ?? '');
  return { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[m.toLowerCase()] ?? 'png';
}

// A filename made from a display name: letters, digits and hyphens, never empty, with the right extension.
export function fileNameFor(name, ext = 'png', suffix = '') {
  const base = cleanName(name).normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[—–]/g, '-')
    .replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'artwork';
  return `${base}${suffix ? '-' + suffix : ''}.${ext}`;
}

// Where a picture sits on a sheet: every image panel whose source has these bytes, in sheet order.
// sources: the project's sources; panelList: panels(template, project) with labels, pages and sections.
export function placementsOf(sha256, { sources = {}, slots = {}, panelList = [], pageLabels = {} } = {}) {
  if (!sha256) return [];
  const ids = new Set(Object.entries(sources).filter(([, s]) => s?.sha256 === sha256 && s.status !== 'placeholder').map(([id]) => id));
  if (!ids.size) return [];
  return panelList.filter((p) => ids.has(slots[p.id]?.source) && p.status !== 'hidden' && p.status !== 'placeholder')
    .map((p) => ({ id: p.id, label: niceLabel(p.label), page: p.page, pageLabel: pageLabels[p.page] ?? null, section: p.section, status: p.status, cropped: !!slots[p.id]?.crop }));
}

// "Page 1 · Turnaround" for a placement.
export function whereText(p) {
  const section = p?.section ? p.section.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) : '';
  return [p?.pageLabel, section].filter(Boolean).join(' · ');
}
