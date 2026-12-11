// The shared workspace (M6 Stage 2, D-043): the rules every side agrees on. The Studio in the browser, the
// Worker and the studio-agent command line all import this file, so a project travels between them in one form.
//
// A project travels as a manifest: the ordinary project JSON with every supplied picture's bytes taken out and
// kept once, by SHA-256, as a blob. Repository artwork keeps its path (the hosted Studio already serves it) and
// the Studio's own small placeholder drawings stay inline. Opening a manifest puts the bytes back, so a draft on
// a device is the same self-contained project it has always been, and project files and backups are unchanged.
// No dependencies; no Node or browser specifics.

export const PART = 1024 * 1024; // bytes per stored part: under the 2 MB per-value limit of Durable Object storage
export const IMAGE_MAX = 64 * 1024 * 1024;
export const MANIFEST_MAX = 16 * 1024 * 1024;
export const MANIFEST_MIME = 'application/vnd.wsh-studio-project+json';
export const INLINE_MAX = 96 * 1024; // the largest inline placeholder drawing kept in a manifest
export const PROJECT_FORMAT = 'wsh-studio-project'; // as model.js
export const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
export const SHA_RE = /^[0-9a-f]{64}$/;

// Raster pictures only: SVG, HTML and anything else that could carry active content never becomes a blob.
export function sniffRaster(b) {
  const at = (i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b.length >= 8 && b[0] === 0x89 && at(1, 'PNG')) return 'image/png';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 12 && at(0, 'RIFF') && at(8, 'WEBP')) return 'image/webp';
  if (b.length >= 6 && (at(0, 'GIF87a') || at(0, 'GIF89a'))) return 'image/gif';
  if (b.length >= 12 && at(4, 'ftyp')) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (/^avi[fs]$/.test(brand)) return 'image/avif';
    if (/^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(brand)) return 'image/heic';
  }
  return null;
}

// How a blob is cut into parts: [{ index, start, end }].
export function partsOf(bytes) {
  const out = [];
  for (let i = 0, at = 0; at < bytes || (bytes === 0 && i === 0); i++, at += PART) out.push({ index: i, start: at, end: Math.min(bytes, at + PART) });
  return out;
}

const isPlaceholder = (s) => s.status === 'placeholder' && /^data:image\/svg\+xml[;,]/.test(s.data ?? '') && s.data.length <= INLINE_MAX;

const swapKey = (o, from, to, value) => Object.fromEntries(Object.entries(o).map(([k, v]) => (k === from ? [to, value] : [k, v])));

// project -> { manifest, blobs: [{ sha256, sourceIds, data (data URL) }] }. Throws for a source that cannot travel.
export function toManifest(project) {
  if (project?.format !== PROJECT_FORMAT) throw Error('Not a Studio project');
  const sources = {};
  const blobs = new Map();
  for (const [id, s] of Object.entries(project.sources ?? {})) {
    if (s.path) { const { data, ...rest } = s; sources[id] = rest; continue; }
    if (isPlaceholder(s)) { sources[id] = s; continue; }
    if (!s.data || !SHA_RE.test(s.sha256 ?? '')) throw Error(`The picture ${s.name ?? id} has no stored bytes or checksum, so it cannot be shared.`);
    sources[id] = swapKey(s, 'data', 'stored', 'workspace'); // same key position, so the project file round-trips exactly
    if (!blobs.has(s.sha256)) blobs.set(s.sha256, { sha256: s.sha256, sourceIds: [], data: s.data });
    blobs.get(s.sha256).sourceIds.push(id);
  }
  return { manifest: { ...project, sources }, blobs: [...blobs.values()] };
}

// manifest + bytes -> project. dataOf(sha256) returns the data URL for a stored blob (or throws).
export async function fromManifest(manifest, dataOf) {
  const sources = {};
  for (const [id, s] of Object.entries(manifest.sources ?? {})) {
    if (s.stored === 'workspace') sources[id] = swapKey(s, 'stored', 'data', await dataOf(s.sha256));
    else sources[id] = s;
  }
  return { ...manifest, sources };
}

export const blobShas = (manifest) => [...new Set(Object.values(manifest.sources ?? {}).filter((s) => s.stored === 'workspace').map((s) => s.sha256))];

// Problems with a manifest as a whole: shape, identity, source forms. [] when it is acceptable.
export function manifestIssues(m, id) {
  const out = [];
  if (m?.format !== PROJECT_FORMAT) return ['not a Studio project'];
  if (m.id !== id) out.push(`project id ${m.id} does not match ${id}`);
  if (!m.template?.id || !Number.isInteger(m.template.revision)) out.push('no template');
  if (typeof m.slots !== 'object' || !m.slots) out.push('no slots');
  for (const [sid, s] of Object.entries(m.sources ?? {})) {
    if (s.path) { if (!/^concept-art\/[A-Za-z0-9._/ -]+$/.test(s.path) || s.path.includes('..')) out.push(`source ${sid}: path outside the repository's concept art`); }
    else if (s.stored === 'workspace') { if (!SHA_RE.test(s.sha256 ?? '') || 'data' in s) out.push(`source ${sid}: stored picture without a clean checksum`); }
    else if (!isPlaceholder(s)) out.push(`source ${sid}: embedded picture data (only small placeholder drawings may stay inline)`);
  }
  return out;
}

// What only the founder may set: panel reviews, the review log and locks.
export function protectedState(p) {
  const locked = Object.fromEntries(Object.entries(p.slots ?? {}).filter(([, a]) => a?.locked).map(([k, a]) => [k, a]));
  return { review: p.production?.review ?? {}, reviewLog: p.production?.reviewLog ?? [], locked };
}
const same = (a, b) => stable(a) === stable(b);
export function stable(v) {
  return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
}

// An agent may carry over the founder's reviews and locks from the base it continues, unchanged, and add none.
// base: the manifest of the server revision the draft derives from, or null.
export function agentViolations(m, base) {
  const mine = protectedState(m), theirs = base ? protectedState(base) : { review: {}, reviewLog: [], locked: {} };
  const out = [];
  for (const [slot, r] of Object.entries(mine.review)) {
    if (!theirs.review[slot] || !same(r, theirs.review[slot])) out.push(`a review of ${slot} that the founder did not make`);
    else if (!same(m.slots?.[slot], base.slots?.[slot])) out.push(`${slot} changed although the founder reviewed it`);
  }
  for (const [slot, a] of Object.entries(mine.locked)) if (!theirs.locked[slot] || !same(a, theirs.locked[slot])) out.push(`${slot} locked or changed while locked`);
  const log = mine.reviewLog.map(stable), baseLog = new Set(theirs.reviewLog.map(stable));
  if (log.some((e) => !baseLog.has(e))) out.push('review log entries the founder did not make');
  return out;
}

// The short description a project list shows.
export function summaryOf(m) {
  return {
    title: [m.asset?.code, m.asset?.title].filter(Boolean).join(' ') || m.id,
    code: m.asset?.code || null,
    assignment: m.production?.identity?.assignment ?? m.production?.plan?.assignment ?? m.asset?.sheetAssignment ?? null,
    plan: m.production?.plan?.id ?? null,
    template: `${m.template?.id} r${m.template?.revision}`,
    agent: m.agent ? { actor: m.agent.actor ?? null, tool: m.agent.tool ?? null, composedAt: m.agent.composedAt ?? null } : null,
  };
}

export const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
