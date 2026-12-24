// Build library/index.json: the Studio's static index of registered concept art (from
// concept-art/manifest.tsv), Concept Engine plans with their compiled briefs, coverage categories
// and the Studio's repository projects. Static so the Studio needs no directory listing when hosted.
// Usage: node concept-art/studio/tools/build-library.mjs [--check]
// Thumbnails are made separately by tools/build-thumbs.py (Pillow).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { compile } from '../../engine/brief.mjs';
import { buildProduction } from './build-production.mjs';
import { checkGuideShape, PANEL_GUIDE_FORMAT } from '../src/panel-guide.js';

const studio = new URL('../', import.meta.url);
const art = new URL('../../', import.meta.url); // concept-art/
const read = (u) => readFileSync(u);
export const THUMB_WIDTH = 360;
export const thumbName = (sha) => `library/thumbs/${sha.slice(0, 16)}.jpg`;

function pngSize(buf) {
  if (buf.toString('latin1', 1, 4) !== 'PNG') throw Error('not a PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
const titleCase = (s) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const repo = new URL('../../../', import.meta.url);

// Palette values named in a plan. Table rows (| Name | `#HEX` | basis |) are read exactly; otherwise colours
// are read from the plan's palette prose and materials field with the words just before each value as its
// name. Every value keeps the plan's own basis: a proposal until the plan or later evidence says otherwise.
const NOISE = /^(proposed|anchor|and|or|the|a|with|from|canonical|observed|actual|retain|richer|muted)$/i;
export function planPalette(md, json) {
  const out = [], seen = new Set();
  const push = (name, hex, basis) => {
    hex = '#' + hex.toUpperCase();
    if (seen.has(hex)) return;
    seen.add(hex);
    out.push({ name: name.trim().replace(/\s+/g, ' ') || hex, hex, basis });
  };
  for (const m of md.matchAll(/^\|\s*([^|`#]+?)\s*\|\s*`#([0-9A-Fa-f]{6})`\s*\|\s*([^|]*?)\s*\|/gm)) push(m[1], m[2], m[3] || 'plan');
  if (out.length) return out;
  const section = /^##+ [^\n]*(palette|materials?)[^\n]*\n([\s\S]*?)(?=^##+ |$(?![\s\S]))/im.exec(md)?.[2] ?? '';
  for (const text of [section, json.materials ?? '']) {
    for (const m of text.matchAll(/((?:[A-Za-z][A-Za-z'-]*\s+){0,3})`?#([0-9A-Fa-f]{6})\b/g)) {
      const words = m[1].trim().split(/\s+/).filter(Boolean);
      while (words.length && NOISE.test(words[0])) words.shift();
      push(words.join(' '), m[2], 'plan text, proposed');
    }
  }
  return out;
}

// Derived, read-only digest of the Master Asset Register (design/asset-register.json, D-026) so the hosted
// Studio can resolve stable identities and sheet assignments. The register itself stays the source of truth;
// the digest carries its checksum and is rebuilt (and --check verified) whenever it changes.
function registerDigest() {
  const path = 'design/asset-register.json';
  const buf = read(new URL(path, repo));
  const r = JSON.parse(buf);
  return { path, sha256: sha(buf), version: r.version, approvedDate: r.approvedDate, source: r.source,
    note: 'Verbatim copy of the Master Asset Register for the hosted Studio, checked by checksum. Register status is a planning pointer, not approval; approvals live in their authoritative records.',
    notes: r.notes, assets: r.assets, collections: r.collections, assignments: r.sheetAssignments, legacyReferences: r.legacyReferences };
}

// The Asset Foundry record template, carried verbatim so packages can seed a record without a second schema.
function foundryTemplate() {
  const path = 'asset-foundry/templates/asset-record.json';
  const buf = read(new URL(path, repo));
  return { path, sha256: sha(buf), record: JSON.parse(buf) };
}

// Library facts derived from repository records (M4c): which register rows cite each artwork, which repository
// Studio projects use it, exact duplicates (same SHA-256 at another path) and visually near-identical artwork
// (difference hash within SIMILAR_BITS of 64, from library/thumbs/dhash.json) for a person to check.
export const SIMILAR_BITS = 3;
const hamming = (a, b) => { let x = BigInt('0x' + a) ^ BigInt('0x' + b), n = 0; while (x) { n += Number(x & 1n); x >>= 1n; } return n; };
function enrichArtwork(artwork, projectFiles, register) {
  const hashUrl = new URL('library/thumbs/dhash.json', studio);
  const hashes = existsSync(hashUrl) ? JSON.parse(read(hashUrl)) : {};
  const rows = [...register.assets.map((x) => ['asset', x]), ...register.collections.map((x) => ['collection', x]), ...register.assignments.map((x) => ['assignment', x])];
  for (const a of artwork) {
    a.registerRefs = rows.filter(([, x]) => (x.referencePaths ?? []).includes(a.path)).map(([kind, x]) => ({ kind, id: x.id }));
    a.usedBy = projectFiles.filter(([, p]) => Object.values(p.sources ?? {}).some((s) => s.sha256 === a.sha256 || s.path === a.path)).map(([f]) => `projects/${f}`);
    a.duplicates = artwork.filter((b) => b !== a && b.sha256 === a.sha256).map((b) => b.path);
    a.dhash = hashes[a.sha256] ?? null;
  }
  for (const a of artwork) {
    a.similar = a.dhash ? artwork.filter((b) => b !== a && b.dhash && b.sha256 !== a.sha256 && hamming(a.dhash, b.dhash) <= SIMILAR_BITS).map((b) => b.path) : null;
  }
}

// A plan's panel guide (CODE-purpose-rNN.guide.json), if it has one: its path, checksum, contents and shape
// problems. The Studio checks it fully against the compiled sheet when it prepares one (src/panel-guide.js).
function planGuide(planDir, f) {
  const name = f.replace(/\.json$/, '.guide.json');
  const url = new URL(name, planDir);
  if (!existsSync(url)) return null;
  const buf = read(url);
  let guide = null, errors;
  try { guide = JSON.parse(buf.toString('utf8')); errors = checkGuideShape(guide); } catch (e) { errors = [`Not readable JSON: ${e.message}`]; }
  if (guide && guide.format !== PANEL_GUIDE_FORMAT) errors = [`${name} is not a ${PANEL_GUIDE_FORMAT} file.`];
  return { path: `concept-art/engine/plans/${name}`, sha256: sha(buf), errors, guide: errors.length ? null : guide };
}

export function buildLibrary() {
  const rows = read(new URL('manifest.tsv', art)).toString('utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
  const coverage = JSON.parse(read(new URL('engine/coverage.json', art)));
  const plans = [];
  const planDir = new URL('engine/plans/', art);
  for (const f of readdirSync(planDir).filter((f) => f.endsWith('.json') && !f.endsWith('.guide.json')).sort()) {
    const json = JSON.parse(read(new URL(f, planDir)));
    const mdName = f.replace(/\.json$/, '.md');
    const jsonBuf = read(new URL(f, planDir));
    const mdBuf = existsSync(new URL(mdName, planDir)) ? read(new URL(mdName, planDir)) : null;
    const md = mdBuf ? mdBuf.toString('utf8') : '';
    const stem = f.replace(/\.json$/, '');
    const purpose = stem.startsWith(json.code + '-') ? stem.slice(json.code.length + 1).replace(/-r\d+$/, '') : null;
    const status = /^- Status: `([^`]+)`(?: \(([^)]*)\))?/m.exec(md);
    let brief = null, briefError = null;
    try { brief = compile(json); } catch (e) { briefError = e.message; }
    plans.push({ id: f.replace(/\.json$/, ''), code: json.code, revision: json.revision, category: json.category, title: json.title,
      status: status?.[1] ?? 'unrecorded', statusDate: status?.[2] ?? null,
      markdown: `concept-art/engine/plans/${mdName}`, json: `concept-art/engine/plans/${f}`,
      references: json.references ?? [], brief, briefError,
      purpose, assignment: purpose ? `${json.code}-${purpose}` : null,
      sha256: { json: sha(jsonBuf), markdown: mdBuf ? sha(mdBuf) : null },
      spec: Object.fromEntries(['identity', 'materials', 'scale', 'states', 'clearances', 'variation', 'sourceStatus'].filter((k) => json[k]).map((k) => [k, json[k]])),
      palette: planPalette(md, json), guide: planGuide(planDir, f) });
  }
  const artwork = rows.map(([path, driveName, bytes, sha256]) => {
    const buf = read(new URL(path, art));
    const actual = createHash('sha256').update(buf).digest('hex');
    if (actual !== sha256) throw Error(`${path}: checksum ${actual} does not match manifest ${sha256}`);
    const stem = path.split('/').pop().replace(/\.png$/, '');
    const m = /^([A-Z]+-?\d+[A-Z]?)-(.*)$/.exec(stem);
    const code = m ? m[1] : null;
    return { path: `concept-art/${path}`, folder: path.split('/').slice(0, -1).join('/'), code, title: titleCase(m ? m[2] : stem),
      bytes: Number(bytes), sha256, ...pngSize(buf), thumb: thumbName(sha256), origin: { manifest: 'concept-art/manifest.tsv', originalName: driveName },
      plans: plans.filter((p) => p.code && code === p.code).map((p) => p.id) };
  });
  const projectFiles = readdirSync(new URL('projects/', studio)).filter((f) => f.endsWith('.json')).sort().map((f) => [f, JSON.parse(read(new URL('projects/' + f, studio)))]);
  const projects = projectFiles.map(([f, p]) => ({ path: `projects/${f}`, id: p.id, asset: p.asset ?? null, template: p.template, status: p.status ?? '' }));
  enrichArtwork(artwork, projectFiles, registerDigest());
  return {
    format: 'wsh-studio-library', note: 'Generated by tools/build-library.mjs from concept-art/manifest.tsv and concept-art/engine. Do not edit by hand.',
    artwork, plans, coverage: Object.fromEntries(Object.entries(coverage).map(([k, v]) => [k, { category: v.category, panels: v.panels, required: v.required }])),
    projects, register: registerDigest(), foundry: foundryTemplate(), approvals: JSON.parse(read(new URL('approvals.json', studio))),
  };
}

// Both generated files: the library index and the production index (tools/build-production.mjs).
export async function buildAll() {
  const lib = buildLibrary();
  return { 'library/index.json': JSON.stringify(lib, null, 1) + '\n', 'library/production.json': JSON.stringify(await buildProduction(lib), null, 1) + '\n' };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const files = await buildAll();
  if (process.argv.includes('--check')) {
    const stale = Object.entries(files).filter(([f, text]) => !existsSync(new URL(f, studio)) || read(new URL(f, studio)).toString('utf8') !== text).map(([f]) => f);
    console.log(stale.length ? `${stale.join(', ')} stale: run tools/build-library.mjs` : 'library/index.json and library/production.json are current');
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, text] of Object.entries(files)) writeFileSync(new URL(f, studio), text);
  console.log('wrote ' + Object.keys(files).join(', '));
}
