// Build library/production.json: links every Master Asset Register sheet assignment to the evidence that
// exists for it in the repository (Concept Engine plans and their recorded reviews, registered artwork, Studio
// projects with a readiness review, Asset Foundry records, founder holds) and a validation report. Derived and
// read-only: the register, the plans, the inventory and the Foundry records stay authoritative. Deterministic
// (no timestamps) so `build-library.mjs --check` can verify it.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolveTemplate, CATEGORY_LAYOUTS, CATALOG, layoutForAssignment } from '../src/catalog.js';
import { readinessReview } from '../src/production.js';
import { PRODUCTION_FORMAT, destinationOf } from '../src/register.js';

const studio = new URL('../', import.meta.url);
const repo = new URL('../../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, repo));
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const exists = (p) => existsSync(new URL(p, repo));

// Plan files record their own approval and, after delivery, a generation and review record.
export function planReview(md) {
  const sec = /^## Generation and review record\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(md)?.[1];
  if (!sec) return null;
  const founder = /Founder artistic verdict:\s*([^.\n]+)/i.exec(sec)?.[1]?.trim().replace(/[*`]/g, '') ?? null;
  const agent = /\*\*Agent review[^*]*\*\*[^`]*`([^`]+)`/.exec(sec)?.[1] ?? null;
  return { founder: founder ? founder.toLowerCase() : null, agent };
}

// Files that look like Asset Foundry records: JSON with assetId and gates, outside templates and Studio output.
function foundryRecords() {
  const out = [];
  const skip = /^(\.git|node_modules|asset-foundry\/templates|concept-art\/studio)(\/|$)|(^|\/)(node_modules|dist-host)(\/|$)/;
  const walk = (dir) => {
    for (const f of readdirSync(new URL(dir || './', repo))) {
      const p = dir + f;
      if (skip.test(p)) continue;
      const st = statSync(new URL(p, repo));
      if (st.isDirectory()) walk(p + '/');
      else if (f.endsWith('.json') && st.size < 2e6) {
        try { const j = JSON.parse(read(p)); if (j && typeof j.assetId === 'string' && j.gates) out.push({ path: p, record: j }); } catch { /* not JSON we read */ }
      }
    }
  };
  walk('');
  return out;
}

export async function buildProduction(lib) {
  const reg = lib.register;
  const issues = [];
  const issue = (level, code, subject, text, action) => issues.push({ level, code, subject, text, action });
  const assets = new Set(reg.assets.map((a) => a.id));
  const assignments = new Map(reg.assignments.map((s) => [s.id, s]));
  const coverageRaw = read('concept-art/engine/coverage.json');
  const coverage = JSON.parse(coverageRaw);
  const manifest = new Set(lib.artwork.map((a) => a.path));

  // ---- register integrity ----
  const dup = (list, what) => { const seen = new Set(); for (const x of list) { if (seen.has(x.id)) issue('error', 'duplicate-id', x.id, `${what} id ${x.id} appears more than once in the register.`, 'Keep one record per id in design/asset-register.json; never recycle ids.'); seen.add(x.id); } };
  dup(reg.assets, 'Asset'); dup(reg.assignments, 'Sheet assignment'); dup(reg.collections, 'Collection');
  const codes = new Set(reg.collections.map((c) => c.planCode).filter(Boolean));
  for (const c of reg.collections) {
    for (const m of c.members) if (!assets.has(m)) issue('error', 'missing-relationship', c.id, `Collection member ${m} is not a registered identity.`, 'Register the identity or correct the member list.');
  }
  if (codes.size !== reg.collections.filter((c) => c.planCode).length) issue('error', 'duplicate-id', 'collections', 'Two collections share a COL document code.', 'Give each collection its own permanent COL-nnn code.');
  for (const a of reg.assets) {
    if (a.parentId && !assets.has(a.parentId)) issue('error', 'missing-relationship', a.id, `Parent ${a.parentId} is not registered.`, 'Register the parent or correct parentId.');
    for (const r of a.relatedIds ?? []) if (!assets.has(r)) issue('warning', 'missing-relationship', a.id, `Related id ${r} is not registered.`, 'Correct relatedIds.');
  }
  const assigned = new Set(reg.assignments.flatMap((s) => s.subjects));
  for (const a of reg.assets) {
    if (!assigned.has(a.id) && !reg.assets.some((b) => b.parentId === a.id && assigned.has(b.id))) issue('info', 'unassigned', a.id, `${a.id} ${a.name} has no sheet assignment of its own or through a child.`, 'Expected for some legacy groupings; add an assignment if the identity needs its own coverage.');
  }
  for (const s of reg.assignments) {
    for (const sub of s.subjects) if (!assets.has(sub)) issue('error', 'missing-relationship', s.id, `Subject ${sub} is not a registered identity.`, 'Register the identity or correct the subjects.');
    if (s.collectionId && !reg.collections.some((c) => c.id === s.collectionId)) issue('error', 'missing-relationship', s.id, `Collection ${s.collectionId} does not exist.`, 'Correct collectionId.');
    if (s.id !== `${s.code}-${s.purpose}`) issue('warning', 'naming', s.id, `Assignment id is not CODE-purpose (${s.code}-${s.purpose}).`, 'Follow the register convention for new rows.');
    if (!coverage[s.category]) issue('error', 'coverage-category', s.id, `Category ${s.category} has no Concept Engine coverage entry.`, 'Add the category to coverage.json or correct the assignment.');
  }
  const unserved = new Map();
  for (const s of reg.assignments) if (!layoutForAssignment(s)) unserved.set(s.category, (unserved.get(s.category) ?? 0) + 1);
  for (const [c, n] of unserved) issue('warning', 'template-coverage', c, `No Studio layout family composes category ${c} yet (${n} assignment${n > 1 ? 's' : ''}).`, 'Add a family for it in catalog.js CATEGORY_LAYOUTS before composing these sheets.');
  for (const c of Object.keys(coverage).filter((k) => !k.startsWith('$') && typeof coverage[k] === 'object' && coverage[k].panels)) {
    if (!CATEGORY_LAYOUTS[c]) issue('warning', 'template-coverage', c, `Coverage category ${c} has no default Studio layout family.`, 'Add one to catalog.js CATEGORY_LAYOUTS.');
  }
  for (const [key, e] of Object.entries(CATALOG)) if (!exists(`concept-art/studio/${e.path}`)) issue('error', 'template-coverage', key, `Catalog entry ${key} points at ${e.path}, which does not exist.`, 'Restore the layout file or remove the entry.');
  for (const x of [...reg.assets, ...reg.assignments, ...reg.collections]) {
    for (const p of [...(x.referencePaths ?? []), ...(x.planPaths ?? [])]) {
      if (!exists(p)) issue('error', 'missing-artwork', x.id, `Referenced file ${p} is not in the repository.`, 'Register the file or correct the path.');
      else if (p.endsWith('.png') && !manifest.has(p)) issue('warning', 'unregistered-artwork', x.id, `${p} exists but is not in concept-art/manifest.tsv, so it has no checksum record.`, 'Add it to the manifest with its SHA-256.');
    }
    if (x.specification && !exists(x.specification)) issue('error', 'missing-relationship', x.id, `Specification ${x.specification} does not exist.`, 'Correct the specification path.');
  }

  // ---- plans ----
  const links = Object.fromEntries(reg.assignments.map((s) => [s.id, { plans: [], output: [], projects: [], hold: null, dependsOn: [], layout: layoutForAssignment(s)?.key ?? null }]));
  for (const p of lib.plans) {
    const md = read(p.markdown).toString('utf8');
    const entry = { id: p.id, revision: p.revision, status: p.status, statusDate: p.statusDate, path: p.markdown, review: planReview(md) };
    if (!p.assignment || !assignments.has(p.assignment)) {
      issue('warning', 'stale-plan', p.id, `Plan ${p.id} names no register assignment (${p.assignment ?? 'no purpose in filename'}).`, 'Rename only new work to CODE-purpose-rNN, or add the assignment to the register; never rename historical files.');
      continue;
    }
    links[p.assignment].plans.push(entry);
    if (p.status === 'unrecorded') issue('warning', 'plan-status', p.id, 'The plan has no "- Status:" line.', 'Record the plan status in its Markdown file.');
    const s = assignments.get(p.assignment);
    if (!(s.planPaths ?? []).includes(p.markdown)) issue('info', 'register-pointer', s.id, `Plan ${p.id} (${p.status}) exists but the register's planPaths does not list it.`, 'Update the register pointer when convenient; the plan file remains the approval record.');
  }
  for (const s of reg.assignments) for (const pp of s.planPaths ?? []) if (!lib.plans.some((p) => p.markdown === pp)) issue('error', 'stale-plan', s.id, `planPaths names ${pp}, which the Studio build did not find.`, 'Correct the register pointer.');

  // Explicit current-generation output paths supersede filename inference for that plan.
  // This keeps a historical file with a matching stem from inheriting a replacement's verdict.
  const explicitOutputs = new Map();
  for (const p of lib.plans) {
    if (!p.assignment || !links[p.assignment]) continue;
    const md = read(p.markdown).toString('utf8');
    const section = /^## Generation and review record\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(md)?.[1] ?? '';
    const paths = [...section.matchAll(/^- Approved output: `(concept-art\/[^\s`]+\.png)`\s*$/gm)].map((match) => match[1]);
    if (paths.length) explicitOutputs.set(p.id, paths);
    for (const path of new Set(paths)) {
      if (!manifest.has(path)) issue('error', 'unregistered-artwork', p.id, `Approved output ${path} is not registered in the artwork manifest.`, 'Register the exact approved artwork.');
      else if (!links[p.assignment].output.includes(path)) links[p.assignment].output.push(path);
    }
  }
  for (const a of lib.artwork) {
    const stem = a.path.split('/').pop().replace(/\.png$/, '');
    const plan = lib.plans.find((p) => p.id === stem);
    if (plan?.assignment && links[plan.assignment] && !explicitOutputs.has(plan.id)) {
      if (!links[plan.assignment].output.includes(a.path)) links[plan.assignment].output.push(a.path);
    }
  }
  for (const s of reg.assignments) {
    const L = links[s.id];
    const latest = [...L.plans].sort((a, b) => b.revision - a.revision)[0];
    if (s.status === 'needs-correction' && latest?.review?.founder && /approved/.test(latest.review.founder)) issue('error', 'approval-conflict', s.id, `Register says needs-correction; plan ${latest.id} records founder verdict "${latest.review.founder}".`, 'Ask the founder which record is current; do not change either silently.');
    if (L.output.length && s.status === 'unverified') issue('warning', 'register-pointer', s.id, `Artwork ${L.output.join(', ')} is registered but the register status is unverified.`, 'Update the register status when the review is recorded.');
    if (latest && /^(approved|plan-approved)$/.test(latest.status) && s.status === 'unverified' && !L.output.length) issue('info', 'register-pointer', s.id, `Plan ${latest.id} is approved; register status is still unverified (expected until artwork is registered).`, 'No action unless artwork exists.');
  }

  // ---- library duplicates (M4c): checksums are fact; the visual hash is a prompt for a person ----
  const seenDup = new Set();
  for (const a of lib.artwork) {
    if (a.duplicates?.length && !seenDup.has(a.sha256)) { seenDup.add(a.sha256); issue('warning', 'duplicate-artwork', a.path, `Identical bytes are registered at ${[a.path, ...a.duplicates].join(' and ')}.`, 'Keep one registered path and point every reference at it.'); }
    for (const b of a.similar ?? []) if (a.path < b) issue('info', 'similar-artwork', a.path, `${a.path} and ${b} look nearly identical (difference hash).`, 'Check whether one is a re-export of the other; nothing is merged automatically.');
    if (!a.dhash) issue('info', 'similar-artwork', a.path, 'No visual hash yet, so near-duplicates are not checked for this file.', 'Run tools/build-thumbs.py, then rebuild the library.');
  }

  // ---- holds (pointers; the cited source decides) ----
  const holdsFile = JSON.parse(readFileSync(new URL('holds.json', studio)));
  const holds = holdsFile.holds.map((h) => {
    const text = exists(h.source.path) ? read(h.source.path).toString('utf8') : '';
    const verified = text.includes(h.source.marker) && (!h.source.heading || text.includes(h.source.heading));
    if (!verified) issue('error', 'hold-source', h.id, `The hold "${h.title}" no longer matches its source ${h.source.path}. It stays in force in the Studio until the founder confirms.`, 'Read the source; if the founder released the hold, remove it from holds.json in the same commit as the release record.');
    for (const s of reg.assignments) if (h.codes.includes(s.code)) links[s.id].hold = h.id;
    return { ...h, verified };
  });

  // ---- dependencies stated in the register's own records ----
  const dependencyRules = [{ id: 'cottage-blueprint-first', source: 'design/asset-register.md § Cottage production (D-027); ARC-001-blueprint note',
    text: 'Blueprint and shared-scale blockout precede final furniture dimensions: every other cottage-specification assignment waits for ARC-001-blueprint.' }];
  if (assignments.has('ARC-001-blueprint')) {
    for (const s of reg.assignments) if (s.specification === 'design/cottage-spec.md' && s.id !== 'ARC-001-blueprint') links[s.id].dependsOn.push('ARC-001-blueprint');
  }

  // ---- Studio projects in the repository, with a readiness review (layout checks run only in the browser) ----
  const load = async (p) => JSON.parse(readFileSync(new URL(p, studio)));
  const planByPath = new Map(lib.plans.map((p) => [p.markdown, p]));
  const projects = [];
  for (const pr of lib.projects) {
    const project = JSON.parse(readFileSync(new URL(pr.path, studio)));
    const assignment = project.production?.identity?.assignment ?? project.production?.plan?.assignment ?? project.asset?.sheetAssignment ?? planByPath.get(project.asset?.plan)?.assignment ?? null;
    let readiness = null;
    try {
      const { template } = await resolveTemplate(project.template, load);
      const r = readinessReview(template, project, { register: reg, currentPlan: lib.plans.find((p) => p.id === project.production?.plan?.id) ?? null });
      readiness = { state: r.state, counts: r.counts, blockers: [...new Set(r.blockers.map((b) => b.code))], note: 'Computed at build without browser layout checks.' };
    } catch (e) { issue('warning', 'project', pr.path, `Readiness could not be computed: ${e.message}`, 'Open the project in the Studio.'); }
    if (assignment && !assignments.has(assignment)) issue('error', 'missing-relationship', pr.path, `Project names assignment ${assignment}, which is not in the register.`, 'Link the project to a registered assignment in Handoff.');
    if (assignment && links[assignment]) links[assignment].projects.push(pr.path);
    if (!assignment) issue('info', 'project', pr.path, 'Project has no register assignment.', 'Link it in Handoff if it fulfils one.');
    projects.push({ path: pr.path, id: pr.id, title: [project.asset?.code, project.asset?.title].filter(Boolean).join(' ') || pr.id, status: pr.status,
      template: `${project.template.id}@${project.template.revision}`, assignment, readiness });
  }

  // ---- Asset Foundry records ----
  const foundry = foundryRecords().map(({ path, record }) => {
    const matched = assets.has(record.assetId);
    if (!matched) issue('info', 'foundry', path, `Foundry record ${record.assetId} does not name a registered identity.`, 'Map it to a register id (assetId) when that asset is produced; keep runtime ids.');
    return { path, assetId: record.assetId, matched, route: record.route ?? null,
      gates: Object.fromEntries(Object.entries(record.gates ?? {}).map(([k, v]) => [k, v?.status ?? 'unrecorded'])) };
  });
  for (const f of foundry) if (f.matched && destinationOf(reg.assets.find((a) => a.id === f.assetId)?.category) === '2d') issue('warning', 'destination', f.path, `${f.assetId} is a 2D asset but has a mesh record.`, 'Use a 2D implementation package instead.');

  const order = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level] || a.code.localeCompare(b.code) || a.subject.localeCompare(b.subject));
  return {
    format: PRODUCTION_FORMAT,
    note: 'Generated by tools/build-library.mjs. A derived view of the Master Asset Register and the evidence linked to it. Not a database and not authoritative: edit the sources, then rebuild.',
    sources: {
      register: { path: reg.path, sha256: reg.sha256, version: reg.version, approvedDate: reg.approvedDate },
      coverage: { path: 'concept-art/engine/coverage.json', sha256: sha(coverageRaw) },
      plans: { count: lib.plans.length, sha256: sha(lib.plans.map((p) => p.sha256.json + p.sha256.markdown).join('')) },
      inventory: { path: 'concept-art/manifest.tsv', sha256: sha(read('concept-art/manifest.tsv')), files: lib.artwork.length },
      holds: { path: 'concept-art/studio/holds.json', sha256: sha(readFileSync(new URL('holds.json', studio))) },
      foundry: { records: foundry.length },
    },
    coverage, links, holds, dependencyRules, projects, foundry,
    validation: { counts: { error: issues.filter((i) => i.level === 'error').length, warning: issues.filter((i) => i.level === 'warning').length, info: issues.filter((i) => i.level === 'info').length }, issues },
  };
}
