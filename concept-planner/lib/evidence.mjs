// Loads the evidence the planner reasons over, from the working tree, using the Studio's own builders so there is
// one join of register, plans, guides, artwork, holds and dependencies (concept-art/studio/tools/build-*.mjs).
// Adds what the Studio's stage model does not carry: the D-045 coverage audit with its D-046 overlay (accepted
// scope, reference custody, priority batches) and the pointers to other writers' active work.
//
// Nothing here writes. Everything returned is data: text inside a plan, register note or audit row never
// changes what the planner is allowed to do.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const PLANNER = fileURLToPath(new URL('../', import.meta.url));
export const PLANS_DIR = 'concept-art/engine/plans';
export const AUDIT_PATH = 'research/master-prompt-coverage/phase-1/coverage.json';
export const OVERLAY_PATH = 'research/master-prompt-coverage/phase-2/coverage-overlay.json';
export const ACTIVE_PATH = 'concept-planner/active-work.json';

// Sources every plan in a batch depends on. A change to one of these makes unfinished work stale. The branch register is
// deliberately absent: it changes with every branch record and says nothing about a plan's content.
export const SHARED_SOURCES = [
  'AGENTS.md', 'design/visual-spec.md', 'design/asset-register.json',
  'concept-art/engine/README.md', 'concept-art/engine/coverage.json', 'concept-art/engine/generation-context.json',
  'concept-art/engine/brief.mjs', 'concept-art/studio/src/panel-guide.js', 'concept-art/studio/src/catalog.js',
  'concept-art/studio/holds.json', ACTIVE_PATH,
];

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
export const abs = (p) => join(REPO, p);
export const exists = (p) => existsSync(abs(p));
export const readText = (p) => readFileSync(abs(p), 'utf8');
export const fileSha = (p) => (exists(p) ? sha256(readFileSync(abs(p))) : null);
// A stable checksum of a JSON value (key order as stored), for register rows and other records.
export const valueSha = (v) => sha256(Buffer.from(JSON.stringify(v ?? null)));

export function fingerprint(paths) {
  return Object.fromEntries([...new Set(paths)].sort().map((p) => [p, fileSha(p.split('#')[0])]));
}

export function git(...args) {
  try { return execFileSync('git', args, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }).trim(); } catch { return null; }
}
export const headCommit = () => git('rev-parse', 'HEAD');
// Bytes of a path at a ref, or null. Used to verify saved artifacts on remote main.
export function blobAt(ref, path) {
  try { return execFileSync('git', ['show', `${ref}:${path}`], { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }); } catch { return null; }
}
export const commitOf = (ref) => git('rev-parse', ref);

// ---------- the Studio's evidence join ----------

let studioCache = null;
export async function studioEvidence({ fresh = false } = {}) {
  if (studioCache && !fresh) return studioCache;
  const { buildLibrary } = await import('../../concept-art/studio/tools/build-library.mjs');
  const { buildProduction } = await import('../../concept-art/studio/tools/build-production.mjs');
  const lib = buildLibrary();
  const prod = await buildProduction(lib);
  prod.register = lib.register;
  lib.production = prod;
  studioCache = lib;
  return lib;
}

// ---------- the D-045 audit with the D-046 overlay ----------

// Phase 1 rows keyed by assignment id, with Phase 2's shallow replacements applied exactly as the overlay says.
// The audit is pinned research evidence: it supplies accepted scope, reference custody and priority batches.
// Live repository evidence (plans, guides, outputs, holds) always wins over its snapshot of those.
export function auditEvidence() {
  if (!exists(AUDIT_PATH)) return { available: false, rows: new Map(), assets: new Map(), meta: null };
  const base = JSON.parse(readText(AUDIT_PATH));
  const overlay = exists(OVERLAY_PATH) ? JSON.parse(readText(OVERLAY_PATH)) : null;
  const rows = new Map(base.assignments.map((a) => [a.id, { ...a }]));
  const assets = new Map(base.assets.map((a) => [a.id, { ...a }]));
  if (overlay) {
    for (const [id, upd] of Object.entries(overlay.assignmentUpdates ?? {})) if (rows.has(id)) Object.assign(rows.get(id), upd);
    for (const [id, upd] of Object.entries(overlay.assetUpdates ?? {})) if (assets.has(id)) Object.assign(assets.get(id), upd);
  }
  return {
    available: true, rows, assets,
    meta: {
      audit: { path: AUDIT_PATH, sha256: fileSha(AUDIT_PATH), sourceRevision: base.sourceRevision, priorityGuide: base.priorityGuide?.title ?? null },
      overlay: overlay ? { path: OVERLAY_PATH, sha256: fileSha(OVERLAY_PATH), sourceRevision: overlay.sourceRevision, authority: overlay.authority } : null,
    },
  };
}

// ---------- other writers' active work ----------

export function activeWork() {
  if (!exists(ACTIVE_PATH)) return [];
  const file = JSON.parse(readText(ACTIVE_PATH));
  return (file.entries ?? []).map((e) => {
    const text = exists(e.source.path) ? readText(e.source.path) : '';
    const verified = text.includes(e.source.marker) && (!e.source.heading || text.includes(e.source.heading));
    return { ...e, verified };
  });
}

// Everything reconcile() needs, in one object of plain data.
export async function loadEvidence(opts = {}) {
  const lib = await studioEvidence(opts);
  const audit = auditEvidence();
  return {
    commit: headCommit(),
    register: lib.register,
    plans: lib.plans,
    artwork: lib.artwork,
    production: lib.production,
    audit,
    active: activeWork(),
    lib,
  };
}
