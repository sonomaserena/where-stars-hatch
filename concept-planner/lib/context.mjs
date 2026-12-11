// Context packages and the portable request. A batch freezes the source commit, shares the common sources once and
// attaches what each assignment needs: register rows, coverage, the real Studio sheet (panels, text, swatches, guide
// rules from the Studio's own guideRequest), references with their checksums, specifications, related plans,
// dependencies and the audit's resolutions. Context is data for the authoring agent; it carries no authority.
import { CATALOG } from '../../concept-art/studio/src/catalog.js';
import { guideRequest } from '../../concept-art/studio/src/panel-guide.js';
import { guideStub } from '../../concept-art/studio/src/planner-core.js';
import { PHYSICAL } from '../../concept-art/studio/src/production.js';
import { DESTINATION_TEXT, destinationOf } from '../../concept-art/studio/src/register.js';
import { resolveSubject } from '../../studio-agent/lib/studio.mjs';
import { describe } from '../../studio-agent/lib/context.mjs';
import { template as loadTemplate, refOf } from '../../studio-agent/lib/studio.mjs';
import { readdirSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { SHARED_SOURCES, PLANS_DIR, fingerprint, fileSha, valueSha, readText, exists, abs, git } from './evidence.mjs';

// ---------- existing production assets ----------
// A sheet about a character that already has a production model must be planned against that model: its
// recorded provenance, rig and runtime records. (Founder correction, December 11, 2026: the CH-04 Hatchling
// expression plan r01 missed assets/hatchlings/hatchling-fox.glb.) This finds the candidates and their records;
// it verifies nothing about what the model can do. Matching is deliberately narrow:
//   - a companion stage (Fox Hatchling, Fox Budling) matches model files whose path holds every word of its name;
//   - any character matches a model file whose own README row or paragraph names the file beside the subject's code.
// The doll in assets/doll is a test character, not an approved identity, and its README names no code, so it
// is not linked to the player.
const MODEL = /\.(glb|gltf|blend|fbx)$/i;
const CHARACTER = new Set(['companion', 'people']);
let models = null;
export function productionModels() {
  if (models) return models;
  const walk = (dir) => readdirSync(abs(dir)).flatMap((e) => {
    const p = `${dir}/${e}`;
    return statSync(abs(p)).isDirectory() ? walk(p) : [p];
  });
  models = exists('assets') ? walk('assets').filter((p) => MODEL.test(p)).sort() : [];
  return models;
}
const readmeOf = (path) => {
  const parts = path.split('/');
  for (let i = parts.length - 1; i >= 2; i--) { const r = `${parts.slice(0, i).join('/')}/README.md`; if (exists(r)) return r; }
  return null;
};
// Paragraphs and table rows of a README that name a file.
const passagesNaming = (readme, file) => readText(readme).split(/\n\s*\n|\n(?=\|)/).filter((t) => t.includes(file));
const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function productionFor(subjects) {
  const found = new Map();
  for (const a of subjects) {
    if (!a || a.missing || !CHARACTER.has(a.category)) continue;
    const words = (a.name ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const code = a.id.split(':')[0];
    for (const path of productionModels()) {
      const lower = path.toLowerCase(), readme = readmeOf(path);
      const byName = a.kind === 'stage' && words.length >= 2 && words.every((w) => lower.includes(w));
      const byRecord = !!readme && passagesNaming(readme, basename(path)).some((t) => new RegExp(`(^|[^A-Z0-9-])${escRe(code)}(?![0-9])`).test(t)
        && (a.kind !== 'stage' || words.every((w) => t.toLowerCase().includes(w) || lower.includes(w))));
      if (!byName && !byRecord) continue;
      const entry = found.get(path) ?? { path, sha256: fileSha(path), bytes: statSync(abs(path)).size, subjects: [], match: byName ? 'name' : 'record', records: [], mentionedIn: [] };
      if (!entry.subjects.includes(a.id)) entry.subjects.push(a.id);
      found.set(path, entry);
    }
  }
  for (const e of found.values()) {
    const readme = readmeOf(e.path);
    const stem = e.path.replace(/\.[^.]+$/, '');
    e.records = [readme, `${stem}.json`].filter((p) => p && exists(p)).map((p) => ({ path: p, sha256: fileSha(p) }));
    // Where the repository uses or discusses the file (runtime, Foundry, research), by name only.
    e.mentionedIn = (git('grep', '-l', '-F', basename(e.path), '--', 'game', 'asset-foundry', 'design', 'research', 'concept-art/engine') ?? '')
      .split('\n').filter(Boolean).slice(0, 12);
  }
  return [...found.values()];
}
export const PRODUCTION_NOTE = 'Existing production model: recorded evidence, not verified capability. Read its records and the files that use it before planning; reconcile the plan with it, cite its path, and say which capabilities (rig channels, facial controls, motion range) you verified and which you did not.';


export const deliverablesFor = (disposition) => (disposition === 'add-guide' ? ['guide'] : ['plan', 'brief', 'guide']);
export const targetPaths = (target) => ({
  plan: `${PLANS_DIR}/${target}.md`, brief: `${PLANS_DIR}/${target}.json`, guide: `${PLANS_DIR}/${target}.guide.json`,
});

// Inputs whose change makes an unfinished assignment stale. Keys are stable names; values are checksums.
// The batch's own target plan is excluded so its arrival does not stale itself.
// The register's part of an assignment's inputs, from the register JSON alone, so it can be recomputed from the
// register at any commit (import --adopt compares a Studio request's commit with now).
export function registerInputs(reg, id) {
  const s = reg.assignments.find((x) => x.id === id);
  if (!s) return { [`register:assignment/${id}`]: null };
  const assets = new Map(reg.assets.map((a) => [a.id, a]));
  const subjects = s.subjects.flatMap((x) => [assets.get(x), assets.get(assets.get(x)?.parentId)]).filter(Boolean);
  const coll = s.collectionId ? reg.collections.find((c) => c.id === s.collectionId) : null;
  return {
    [`register:assignment/${s.id}`]: valueSha(s),
    [`register:subjects/${s.id}`]: valueSha(subjects),
    ...(coll ? { [`register:collection/${coll.id}`]: valueSha(coll) } : {}),
  };
}

export function inputsFor(row, ev) {
  const reg = ev.register;
  const s = reg.assignments.find((x) => x.id === row.id);
  const assets = new Map(reg.assets.map((a) => [a.id, a]));
  const refs = referencePaths(s, assets);
  const specs = specifications(s, assets);
  const layoutPath = row.family ? `concept-art/studio/${CATALOG[row.family].path}` : null;
  const others = ev.plans.filter((p) => p.assignment === s.id && p.id !== row.target).map((p) => ({ id: p.id, status: p.status, sha: p.sha256 }));
  const coverage = ev.production.coverage?.[s.category] ?? null;
  const production = productionFor(s.subjects.map((id) => assets.get(id)));
  return {
    ...registerInputs(reg, s.id),
    [`coverage:${s.category}`]: valueSha(coverage),
    [`plans:${s.id}`]: valueSha(others),
    ...(layoutPath ? fingerprint([layoutPath]) : {}),
    ...fingerprint([...refs, ...specs]),
    ...fingerprint(production.flatMap((m) => [m.path, ...m.records.map((r) => r.path)])),
  };
}

export function referencePaths(s, assets) {
  return [...new Set([...(s.referencePaths ?? []), ...s.subjects.flatMap((id) => [...(assets.get(id)?.referencePaths ?? []), ...(assets.get(assets.get(id)?.parentId)?.referencePaths ?? [])])])];
}
export function specifications(s, assets) {
  return [...new Set([s.specification, ...s.subjects.map((id) => assets.get(id)?.specification)].filter(Boolean))];
}

// Everything one assignment needs, from the Studio's own resolution of its sheet.
export async function assignmentContext(row, ev) {
  const lib = ev.lib;
  const reg = ev.register;
  const s = reg.assignments.find((x) => x.id === row.id);
  const assets = new Map(reg.assets.map((a) => [a.id, a]));
  const subj = resolveSubject(lib, { assignment: s.id });
  if (subj.error) throw Error(subj.error);
  const sheet = await describe(lib, { ...subj, plan: row.disposition === 'add-guide' ? subj.plan : null });
  const art = new Map(ev.artwork.map((a) => [a.path, a]));
  const refs = referencePaths(s, assets).map((p) => {
    const a = art.get(p);
    return { path: p, sha256: a?.sha256 ?? fileSha(p), size: a ? `${a.width}×${a.height}` : null, registered: !!a,
      inspection: 'not inspected by the planner; the authoring agent records whether it inspected the image' };
  });
  const coll = s.collectionId ? reg.collections.find((c) => c.id === s.collectionId) : null;
  const related = ev.plans.filter((p) => p.code === s.code || s.subjects.some((id) => p.code === id))
    .map((p) => ({ id: p.id, status: p.status, markdown: p.markdown, assignment: p.assignment }));
  const deliverables = deliverablesFor(row.disposition);
  const target = row.target;
  // The Studio's own guide request for this sheet, with the plan named but not yet written.
  const { template, layout } = await loadTemplate({ ...refOf(row.family) });
  const stub = guideStub({ target, disposition: row.disposition, approvedPlan: row.disposition === 'add-guide' ? { ...row.plan, title: subj.plan?.title ?? row.plan?.title } : null, register: s, paths: targetPaths(target) });
  const guideRules = guideRequest(template, layout, stub, { family: row.family });
  return {
    id: s.id, disposition: row.disposition, target, deliverables, paths: targetPaths(target), family: row.family,
    register: s,
    subjects: s.subjects.map((id) => ({ ...(assets.get(id) ?? { id, missing: true }), parent: assets.get(assets.get(id)?.parentId) ?? null })),
    collection: coll,
    coverage: ev.production.coverage?.[s.category] ?? null,
    destination: DESTINATION_TEXT[destinationOf(s.category)],
    physical: PHYSICAL.has(s.category),
    sheet: { pages: sheet.family.pages, panels: sheet.panels.map(({ box, ...p }) => p), text: sheet.text.map(({ box, style, ...t }) => t), swatches: sheet.swatches, layoutControls: sheet.family.layoutControls },
    references: refs,
    specifications: specifications(s, assets).map((p) => ({ path: p, sha256: fileSha(p) })),
    relatedPlans: related,
    productionAssets: productionFor(s.subjects.map((id) => assets.get(id))),
    approvedPlan: row.disposition === 'add-guide' ? row.plan : null,
    blockers: row.blockers,
    audit: row.audit,
    priority: row.priority,
    guideRules,
  };
}

// The sections of a Markdown file under the given headings, verbatim (for the portable request's shared excerpt).
export function excerpt(path, headings) {
  const md = readText(path);
  return headings.map((h) => {
    const re = new RegExp(`^(#+) ${h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm');
    const m = re.exec(md);
    if (!m) return `(${path}: section "${h}" not found)`;
    const rest = md.slice(m.index + m[0].length);
    const end = new RegExp(`^#{1,${m[1].length}} `, 'm').exec(rest);
    return `${m[0]}\n${(end ? rest.slice(0, end.index) : rest).trim()}`;
  }).join('\n\n');
}

export function sharedContext(commit) {
  const gen = JSON.parse(readText('concept-art/engine/generation-context.json'));
  return {
    commit,
    sources: fingerprint([...SHARED_SOURCES, 'concept-art/README.md', 'concept-art/manifest.tsv', 'design/asset-register.md', 'asset-foundry/README.md', 'research/hybrid-asset-production-plan.md'].filter(exists)),
    engineGate: excerpt('concept-art/engine/README.md', ['Mandatory plan persistence and approval gate', 'Panel guides']),
    folkcraft: gen.sections?.folkcraft ?? null,
    destinations: gen.destinations ?? null,
  };
}
