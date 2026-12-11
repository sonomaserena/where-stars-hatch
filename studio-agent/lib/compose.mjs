// Job → native Studio project. Every edit goes through the Studio's own operations (newProject, inheritFromPlan,
// linkPlan, updateSlot, addSource, reconcileSlots, gridRects) and the result is checked with validateProject and the
// readiness review, so an agent-made sheet is the same kind of object the founder makes by hand and stays fully
// editable in the Studio. Node only; no network, no generation, no approvals.
import { basename, dirname, isAbsolute, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { newProject, updateSlot, addSource, validateProject, coverageStatus, reconcileSlots, rasterReport, parseProject, stableStringify } from '../../concept-art/studio/src/model.js';
import { placeImage, wrapText } from '../../concept-art/studio/src/compose.js';
import { CATALOG } from '../../concept-art/studio/src/catalog.js';
import { inheritFromPlan, panels as panelStatus, readinessReview, reviewOf, planLink, registerAsset } from '../../concept-art/studio/src/production.js';
import { linkPlan, linkMismatch } from '../../concept-art/studio/src/plan-link.js';
import { gridRects, registeredMatch } from '../../concept-art/studio/src/batch.js';
import { suggestName, cleanName } from '../../concept-art/studio/src/artwork-names.js';
import { validateJob, validateAgainstTemplate } from './job.mjs';
import { guideFor } from './context.mjs';
import { applyPanelGuide } from '../../concept-art/studio/src/panel-guide.js';
import { readBatch, inventory, dataUrl, sha256 } from './images.mjs';
import { resolveSubject, template as loadTemplate, refOf, TOOL_VERSION, repoRevision } from './studio.mjs';

export class Refusal extends Error {
  constructor(reasons) { super(reasons.join('\n')); this.reasons = reasons; }
}

const round = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });
export const stampOf = (iso) => iso.replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

// The batch a job draws from, with every file identified. location: a folder or a ZIP.
export function openIntake(location) {
  const batch = readBatch(location);
  const inv = inventory(batch);
  const byName = new Map();
  batch.files.forEach((f) => { if (f.bytes) byName.set(f.name, f.bytes); });
  return { location, kind: batch.kind, inv, byName };
}

function findFile(intake, file) {
  const want = file.replace(/\\/g, '/').replace(/^\.\//, '');
  if (intake.byName.has(want)) return want;
  const base = want.split('/').pop();
  const same = [...intake.byName.keys()].filter((n) => n.split('/').pop() === base);
  return same.length === 1 ? same[0] : null;
}

// Crop rectangle in source pixels for one panel entry. analysis: the browser's content box for these bytes, if any.
function cropFor(e, meta, analysis, note) {
  const full = { x: 0, y: 0, w: meta.width, h: meta.height };
  const c = e.crop ?? 'full';
  if (c === 'full') return full;
  if (c === 'content') {
    const box = analysis?.contentBox;
    if (!box) { note(`content crop needs the browser intake analysis; used the whole picture`); return full; }
    const pad = Math.round((e.pad ?? 0.04) * Math.max(box.w, box.h));
    const x0 = Math.max(0, box.x - pad), y0 = Math.max(0, box.y - pad);
    const x1 = Math.min(meta.width, box.x + box.w + pad), y1 = Math.min(meta.height, box.y + box.h + pad);
    return round({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  if (c.grid) {
    const cell = gridRects(meta.width, meta.height, c.grid).find((r) => r.name === c.grid.cell);
    if (!cell) throw new Refusal([`grid ${c.grid.rows} × ${c.grid.cols} has no cell ${c.grid.cell}`]);
    return { x: cell.x, y: cell.y, w: cell.w, h: cell.h };
  }
  const r = round(c);
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > meta.width || r.y + r.h > meta.height) {
    throw new Refusal([`crop ${r.x},${r.y} ${r.w}×${r.h} is outside the ${meta.width} × ${meta.height} picture`]);
  }
  return r;
}

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const ratioText = (w, h) => { const r = w / h; return r > 1.05 ? `landscape ${r.toFixed(2)}:1` : r < 0.95 ? `portrait 1:${(1 / r).toFixed(2)}` : 'square'; };

// Compose a job. ctx: { jobDir, lib, intake (path override), analysis ({sha256: {contentBox,…}}), actor, now }.
// Returns { project, template, layout, subject, findings, intake }. Throws Refusal when nothing should be written.
export async function composeJob(job, ctx) {
  const { lib, jobDir = process.cwd(), actor = 'agent', now = new Date().toISOString(), analysis = {} } = ctx;
  const findings = { errors: [], warnings: [], notes: [] };
  const warn = (code, text, slot) => findings.warnings.push({ code, text, ...(slot ? { slot } : {}) });
  const info = (code, text, slot) => findings.notes.push({ code, text, ...(slot ? { slot } : {}) });

  const jobErrors = validateJob(job);
  if (jobErrors.length) throw new Refusal(jobErrors);

  // Identity, plan, holds and family: the same rules as Plans → New sheet for this plan and Assets → Blank sheet.
  const subject = resolveSubject(lib, { plan: job.plan, assignment: job.assignment });
  if (subject.error) throw new Refusal([subject.error]);
  if (subject.hold) throw new Refusal([`${subject.assignment} is on hold (${subject.hold.title}). Only the founder releases a hold; nothing was composed.`]);
  if (!subject.plan && subject.blockedBy.length) throw new Refusal([`${subject.assignment} waits for ${subject.blockedBy.join(', ')}; that sheet comes first.`]);
  if (job.plan && subject.planState?.state !== 'approved') warn('plan', `Plan ${subject.plan.id} is ${subject.planState.label}, not approved. The sheet is composed, but readiness and generation stay blocked until the founder approves a plan.`);
  if (!subject.plan) warn('plan', `No approved plan is linked for ${subject.assignment}; readiness reports the missing plan.`);
  const family = job.family ?? subject.family;
  if (!family || !CATALOG[family]) throw new Refusal([`No Studio template family ${family ?? ''} serves ${subject.assignment ?? subject.plan?.code}.`]);
  if (job.family && subject.family && job.family !== subject.family) warn('family', `The register's family for ${subject.assignment} is ${subject.family}; this job uses ${job.family}.`);

  // Start: a fresh sheet, or a child draft of an existing project (corrections never overwrite the parent).
  const ref = refOf(family);
  let project, base = null, protectedSlots = new Map();
  if (job.base) {
    const path = isAbsolute(job.base) ? job.base : resolve(jobDir, job.base);
    const text = readFileSync(path, 'utf8');
    base = parseProject(text);
    if (base.template?.id !== ref.id || base.template?.revision !== ref.revision) throw new Refusal([`Base project uses ${base.template?.id}@${base.template?.revision}, not ${family}.`]);
    project = structuredClone(base);
    project.id = job.projectId ?? ctx.projectId ?? `${base.id.replace(/-agent-\d{8}-\d{6}$/, '')}-agent-${stampOf(now)}`;
    if (project.id === base.id) throw new Refusal(['A child draft needs its own projectId; the parent is never overwritten.']);
    project.revision = (base.revision ?? 1) + 1;
    project.derivedFrom = { id: base.id, revision: base.revision ?? 1, sha256: sha256(Buffer.from(text)), at: now };
  } else {
    const id = job.projectId ?? ctx.projectId ?? `${subject.assignment ?? subject.plan.code}-agent-${stampOf(now)}`;
    project = newProject(ref, { id, asset: { code: '', title: '', category: CATALOG[family].title } });
  }
  if (job.layout) project.template = { ...project.template, options: structuredClone(job.layout) };
  const { template, layout } = await loadTemplate(project.template, project.template.options ?? {});
  project.template = { id: template.id, revision: template.revision, options: template.options };
  const tErrors = validateAgainstTemplate(job, template, layout);
  if (tErrors.length) throw new Refusal(tErrors);
  project = reconcileSlots(project, template);

  if (base) {
    for (const s of template.slots) {
      const a = project.slots[s.id];
      const r = reviewOf(project, s.id);
      if (a?.locked) protectedSlots.set(s.id, 'locked in the Studio');
      else if (r?.status === 'approved' && !r.stale) protectedSlots.set(s.id, `approved by the founder on ${String(r.at).slice(0, 10)}`);
    }
    if (subject.plan) {
      const current = project.production?.plan;
      if (!current) {
        const r = linkPlan(project, subject.plan, planLink(subject.plan), lib.register);
        if (r.error) throw new Refusal([r.error]);
        project = r.project;
      } else if (current.id !== subject.plan.id) warn('plan', `The base project links ${current.id}; this job names ${subject.plan.id}. The link is kept; relink under Handoff if the newer plan applies.`);
    }
  } else if (subject.plan) {
    // A plan with a panel guide for this layout prepares the sheet from it, as the Studio does (D-044).
    const g = guideFor(subject, template.options ?? {});
    project = g ? applyPanelGuide(project, template, g, { plan: subject.plan, register: lib.register, path: subject.plan.guide.path, at: now })
      : inheritFromPlan(project, template, subject.plan, lib.register);
  } else {
    const rec = subject.record;
    const primary = registerAsset(lib.register, rec.subjects?.[0]);
    project.production = { identity: { assignment: rec.id, subjects: rec.subjects ?? [] }, review: {}, reviewLog: [] };
    project.asset = { code: rec.code, title: primary?.displayName ?? primary?.name ?? rec.code, category: rec.category, assetIds: rec.subjects, sheetAssignment: rec.id };
  }
  const mismatch = linkMismatch(project, lib.register);
  if (mismatch) throw new Refusal([mismatch.text]);

  // Artwork: identify every file by its bytes. A file already registered in the library is used by repository
  // path, exactly as the Studio does on import; anything else travels embedded, byte for byte.
  const arts = new Map();
  let intake = null;
  if ((job.artwork ?? []).length) {
    const where = ctx.intake ?? job.intake;
    if (!where) throw new Refusal(['The job lists artwork but names no intake folder or ZIP (job.intake or --intake).']);
    intake = openIntake(isAbsolute(where) ? where : resolve(jobDir, where));
    const missing = [];
    for (const a of job.artwork) {
      const name = findFile(intake, a.file);
      if (!name) { missing.push(`artwork ${a.id}: ${a.file} is not in the intake ${basename(intake.location)}`); continue; }
      const refused = intake.inv.refused.find((r) => r.file === name);
      if (refused) { missing.push(`artwork ${a.id}: ${name} was refused at intake: ${refused.reason}`); continue; }
      const item = intake.inv.items.find((i) => i.file === name);
      arts.set(a.id, { ...a, file: name, item, bytes: intake.byName.get(name) });
    }
    if (missing.length) throw new Refusal(missing);
  }
  const placed = new Map(); // art id -> first slot label
  const usedSources = new Map(); // sha -> source id
  const sourceFor = (artId, firstLabel) => {
    const a = arts.get(artId);
    const sha = a.item.sha256;
    if (usedSources.has(sha)) return usedSources.get(sha);
    const reg = registeredMatch(lib.artwork, sha);
    let id;
    if (reg) {
      id = 'art-' + sha.slice(0, 10);
      if (!project.sources[id]) project = addSource(project, id, { path: reg.path, sha256: reg.sha256, width: reg.width, height: reg.height,
        status: 'registered concept art used as reference material; approval scope as recorded in its own plan or inventory entry' });
      info('registered', `${a.file} has the same bytes as registered ${reg.path}; the sheet uses the registered entry by path.`);
    } else {
      id = 'import-' + sha.slice(0, 10);
      if (!project.sources[id]) {
        const displayName = cleanName(a.name) || suggestName(project.asset?.code, firstLabel);
        project = addSource(project, id, { name: a.item.originalName, ...(displayName ? { displayName } : {}), mime: a.item.mime, sha256: sha,
          width: a.item.width, height: a.item.height, data: dataUrl(a.item.mime, a.bytes),
          status: 'supplied for agent composition, unreviewed; not approved artwork', importedAt: now,
          intake: { file: a.file, batch: basename(intake.location), ...(a.origin ? { origin: a.origin } : {}), ...(a.note ? { note: a.note } : {}) } });
      }
    }
    usedSources.set(sha, id);
    return id;
  };

  // Panels.
  const slotById = new Map(template.slots.map((s) => [s.id, s]));
  const labelOf = (id) => String(project.slots[`${id}.label`]?.text ?? slotById.get(`${id}.label`)?.default ?? slotById.get(id)?.placeholder ?? id).replace(/\s+/g, ' ').trim();
  const expectations = {};
  const groups = new Map();
  for (const [id, e] of Object.entries(job.panels ?? {})) {
    if (e.expect) expectations[id] = e.expect;
    if (protectedSlots.has(id) && (e.art || e.hidden || e.label !== undefined || e.sublabel !== undefined || e.crop || e.zoom || e.offset)) {
      warn('protected', `${labelOf(id)} is ${protectedSlots.get(id)}; the job's change to it was not applied.`, id);
      continue;
    }
    if (e.label !== undefined) project = updateSlot(project, `${id}.label`, { text: e.label }, 'agent: caption');
    if (e.sublabel !== undefined) project = updateSlot(project, `${id}.sublabel`, { text: e.sublabel }, 'agent: sub-caption');
    if (e.hidden) {
      project = updateSlot(project, id, { visible: false }, 'agent: hidden');
      if (slotById.get(id).required) warn('hidden-required', `${labelOf(id)} is required but the job hides it; readiness will block handoff.`, id);
      continue;
    }
    if (!e.art) continue;
    const a = arts.get(e.art);
    const sourceId = sourceFor(e.art, labelOf(id));
    const crop = cropFor(e, a.item, analysis[a.item.sha256], (t) => warn('crop', `${labelOf(id)}: ${t}.`, id));
    let groundY;
    if (e.groundY === 'content-bottom') {
      const box = analysis[a.item.sha256]?.contentBox;
      if (box) groundY = Math.min(crop.y + crop.h, box.y + box.h);
      else warn('ground', `${labelOf(id)}: content-bottom needs the browser intake analysis; the picture is centred instead.`, id);
    } else if (typeof e.groundY === 'number') groundY = e.groundY;
    if (groundY !== undefined && !slotById.get(id).baseline) { info('ground', `${labelOf(id)} has no shared ground line in this template; groundY is kept but has no effect.`, id); }
    project = updateSlot(project, id, { source: sourceId, crop, fit: e.fit ?? 'contain', groundY, align: e.align ?? 'center', zoom: e.zoom ?? 1,
      offset: e.offset ?? { x: 0, y: 0 }, feather: e.feather ?? 0, placeholder: false, visible: true }, `agent: ${a.file}`);
    if (!placed.has(e.art)) placed.set(e.art, id);
    if (e.scaleGroup) { if (!groups.has(e.scaleGroup)) groups.set(e.scaleGroup, []); groups.get(e.scaleGroup).push(id); }
  }

  // Common scale: panels in one group show source pixels at one magnification (matched turnaround views).
  for (const [g, ids] of groups) {
    const bases = ids.map((id) => { const s = slotById.get(id), a = project.slots[id]; return { id, base: Math.min(s.box.w / a.crop.w, s.box.h / a.crop.h), user: job.panels[id].zoom ?? 1, fit: a.fit }; });
    if (bases.some((b) => b.fit === 'cover')) { warn('scale-group', `Scale group ${g} mixes in cover-fitted panels; common scale applies to contain only, so it was not applied.`); continue; }
    const common = Math.min(...bases.map((b) => b.base));
    for (const b of bases) project = updateSlot(project, b.id, { zoom: +(common / b.base * b.user).toFixed(4) }, `agent: scale group ${g}`);
    info('scale-group', `Scale group ${g}: ${ids.length} panels at one magnification (${common.toFixed(4)} sheet units per source pixel). Matching only holds if the pictures were drawn at one scale.`);
  }

  for (const [id, text] of Object.entries(job.text ?? {})) {
    if (protectedSlots.has(id)) { warn('protected', `${id} is ${protectedSlots.get(id)}; text not changed.`, id); continue; }
    project = updateSlot(project, id, { text: String(text).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '') }, 'agent: text');
  }
  if (job.swatches && job.swatches !== 'plan') for (const [id, s] of Object.entries(job.swatches)) {
    if (protectedSlots.has(id)) { warn('protected', `${id} is ${protectedSlots.get(id)}; swatch not changed.`, id); continue; }
    project = updateSlot(project, id, { name: s.name, hex: s.hex.toUpperCase(), valueSource: s.valueSource, placeholder: false }, 'agent: swatch');
  }
  if (job.hiddenLayers) project.hiddenLayers = [...job.hiddenLayers];

  // Unused artwork and intake files are listed, never silently dropped.
  for (const id of arts.keys()) if (!placed.has(id)) info('unused-artwork', `Artwork ${id} (${arts.get(id).file}) is listed in the job but not placed in any panel.`);
  if (intake) {
    const listed = new Set([...arts.values()].map((a) => a.file));
    const extra = intake.inv.items.filter((i) => !listed.has(i.file) && !i.duplicateOf);
    if (extra.length) info('unreferenced-intake', `${extra.length} supplied file${extra.length > 1 ? 's are' : ' is'} not named in the job: ${extra.map((i) => i.file).join(', ')}.`);
    for (const r of intake.inv.refused) warn('intake-refused', `${r.file} was not accepted: ${r.reason}.`);
    for (const i of intake.inv.items.filter((x) => x.duplicateOf)) info('duplicate', `${i.file} has the same bytes as ${i.duplicateOf}.`);
  }

  // The project's own record of how it was made.
  const coverage = coverageStatus(template, project);
  const required = coverage.filter((c) => !c.optional).reduce((n, c) => n + c.required, 0);
  const filled = coverage.filter((c) => !c.optional).reduce((n, c) => n + c.filled, 0);
  project.status = `Composed by ${actor} with the Studio agent${subject.plan ? ` from ${subject.plan.id} (${subject.plan.status})` : ''}: ${filled} of ${required} required panels hold supplied artwork. Draft for the founder's review; not accepted art.`;
  project.savedAt = now;
  const rev = repoRevision();
  project.agent = {
    format: 'wsh-studio-agent-record', tool: 'studio-agent', toolVersion: TOOL_VERSION, actor, composedAt: now,
    job: { title: job.title ?? null, sha256: sha256(Buffer.from(stableStringify(job))) },
    repository: rev, library: { plans: lib.production.sources?.plans?.sha256 ?? null, register: lib.production.sources?.register?.sha256 ?? null },
    plan: subject.plan ? { id: subject.plan.id, status: subject.plan.status, sha256: subject.plan.sha256 ?? null } : null,
    intake: intake ? { batch: basename(intake.location), kind: intake.kind, files: intake.inv.items.length, refused: intake.inv.refused.length } : null,
    ...(Object.keys(expectations).length ? { expectations } : {}),
    ...(project.derivedFrom ? { derivedFrom: project.derivedFrom } : {}),
  };

  project = JSON.parse(JSON.stringify(project)); // exactly what the file will hold (no undefined fields)
  const errors = validateProject(project, template);
  if (errors.length) throw new Refusal(errors.map((e) => `project check: ${e}`));

  staticChecks({ template, project, subject, lib, findings, expectations });
  return { project, template, layout, subject, findings, intake, protectedSlots: [...protectedSlots.keys()] };
}

// Checks that need no browser: what is missing and exactly what would fill it, panels the art underfills or
// overflows, enlargement beyond source pixels, estimated text fit and the Studio's own readiness review.
export function staticChecks({ template, project, subject, lib, findings, expectations = {} }) {
  const warn = (code, text, slot) => findings.warnings.push({ code, text, ...(slot ? { slot } : {}) });
  const pageTitle = Object.fromEntries((template.pages ?? []).map((p) => [p.id, p.title]));
  const sectionTitle = (s) => String(project.slots[`${s.page}.${s.section}.title`]?.text ?? template.slots.find((x) => x.id === `${s.page}.${s.section}.title`)?.default ?? s.section ?? '').trim();
  const list = panelStatus(template, project);
  const slotById = new Map(template.slots.map((s) => [s.id, s]));
  findings.missing = list.filter((p) => p.status === 'missing' || (p.status === 'empty' && expectations[p.id])).map((p) => {
    const s = slotById.get(p.id);
    return { slot: p.id, page: p.page, pageTitle: pageTitle[p.page] ?? null, section: sectionTitle(s), label: p.label, role: p.role, required: p.required,
      shape: ratioText(p.box.w, p.box.h), minPixels: { width: Math.ceil(p.box.w * 3), height: Math.ceil(p.box.h * 3) },
      packagePixels: { width: Math.ceil(p.box.w * 2), height: Math.ceil(p.box.h * 2) }, expect: expectations[p.id] ?? null };
  });
  findings.panels = list.map((p) => ({ slot: p.id, page: p.page, label: p.label, status: p.status, required: p.required, source: p.source?.id ?? null }));
  for (const p of list.filter((x) => x.source && x.crop)) {
    const s = slotById.get(p.id), a = project.slots[p.id];
    const pl = placeImage(s, a, template);
    const shown = overlap(pl, s.box);
    const visible = shown / (pl.w * pl.h), fill = shown / (s.box.w * s.box.h);
    const intended = a.fit === 'cover' || (a.zoom ?? 1) > 1.001 || a.offset?.x || a.offset?.y;
    if (visible < 0.98 && !intended) warn('clipped', `${p.label}: ${Math.round((1 - visible) * 100)}% of the chosen crop falls outside the panel.`, p.id);
    if (fill < 0.4) warn('underfilled', `${p.label}: the art covers ${Math.round(fill * 100)}% of the panel (art ${ratioText(a.crop.w, a.crop.h)}, panel ${ratioText(s.box.w, s.box.h)}). A tighter crop or a "content" crop would use the space; never stretch it.`, p.id);
  }
  for (const r of rasterReport(template, project, placeImage, 2)) if (r.upsampled) warn('enlarged', `${r.slot}: at the package's 2× export each source pixel covers ${r.outputPxPerSourcePx} output pixels; it will look soft. Supply a larger original.`, r.slot);
  for (const s of template.slots.filter((x) => x.kind === 'text' && x.wrap && !x.contentFrom)) {
    const st = template.theme.styles[s.style];
    const text = String(project.slots[s.id]?.text ?? s.default ?? '');
    const lh = st.lineHeight ?? Math.round(st.size * 1.2);
    const lines = wrapText(text, s.box.w, st).length;
    const fits = Math.max(1, Math.floor((s.box.h - st.size) / lh) + 1);
    if (lines > fits) warn('text-estimate', `${s.id}: about ${lines} lines in a box that holds ${fits}; shorten it (the browser check measures exactly).`, s.id);
  }
  findings.coverage = coverageStatus(template, project);
  findings.readiness = readinessReview(template, project, { register: lib.register, currentPlan: subject.plan ?? null });
}
