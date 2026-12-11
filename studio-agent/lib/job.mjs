// The job specification: what one sheet should hold, written by an agent (Codex or Claude Code) after reading the
// approved plan and looking at the supplied artwork. It is data, not code: one job per sheet, any family.
// Validation is strict. Unknown fields are refused, and nothing in a job can approve, lock, accept or review art.
import { layoutControls } from '../../concept-art/studio/src/layout.js';

export const JOB_FORMAT = 'wsh-studio-agent-job';
export const JOB_VERSION = 1;

const TOP = ['format', 'version', 'title', 'plan', 'assignment', 'family', 'projectId', 'base', 'intake', 'layout', 'hiddenLayers', 'artwork', 'panels', 'text', 'swatches', 'notes'];
const LAYOUT = ['hiddenSections', 'hiddenPages', 'counts', 'rowWeights'];
const ART = ['id', 'file', 'name', 'origin', 'note'];
const PANEL = ['art', 'crop', 'pad', 'fit', 'align', 'groundY', 'zoom', 'offset', 'feather', 'scaleGroup', 'label', 'sublabel', 'expect', 'hidden'];
const SWATCH = ['name', 'hex', 'valueSource'];
const FORBIDDEN = /^(review|reviews|approve|approved|approval|accept|accepted|acceptance|locked|lock|status)$/i;
const ID = /^[a-z0-9][a-z0-9._-]{0,63}$/;

const keysOk = (obj, allowed, where, errors) => {
  for (const k of Object.keys(obj ?? {})) {
    if (FORBIDDEN.test(k)) errors.push(`${where}.${k}: a job cannot set reviews, approvals, locks or status; the founder does that in the Studio`);
    else if (!allowed.includes(k)) errors.push(`${where}.${k}: unknown field (allowed: ${allowed.join(', ')})`);
  }
};
const isStr = (v) => typeof v === 'string';
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// Structural checks that need no template. Returns a list of errors (empty when the job is well formed).
export function validateJob(job) {
  const errors = [];
  if (!job || typeof job !== 'object' || Array.isArray(job)) return ['job must be a JSON object'];
  keysOk(job, TOP, 'job', errors);
  if (job.format !== JOB_FORMAT) errors.push(`job.format must be "${JOB_FORMAT}"`);
  if (job.version !== JOB_VERSION) errors.push(`job.version must be ${JOB_VERSION}`);
  if (!job.plan && !job.assignment) errors.push('job needs a plan id or a register assignment id');
  for (const k of ['title', 'plan', 'assignment', 'family', 'base', 'intake', 'notes']) if (job[k] !== undefined && job[k] !== null && !isStr(job[k])) errors.push(`job.${k} must be a string`);
  if (job.family && !/^[a-z0-9-]+@\d+$/.test(job.family)) errors.push('job.family must look like botanical-study@1');
  if (job.projectId !== undefined && !/^[A-Za-z0-9][A-Za-z0-9._-]{2,119}$/.test(job.projectId)) errors.push('job.projectId: 3–120 letters, digits, dots, hyphens or underscores');
  if (job.layout !== undefined) {
    if (typeof job.layout !== 'object' || Array.isArray(job.layout)) errors.push('job.layout must be an object');
    else {
      keysOk(job.layout, LAYOUT, 'job.layout', errors);
      for (const k of ['hiddenSections', 'hiddenPages']) if (job.layout[k] !== undefined && !(Array.isArray(job.layout[k]) && job.layout[k].every(isStr))) errors.push(`job.layout.${k} must be a list of ids`);
      for (const [id, n] of Object.entries(job.layout.counts ?? {})) if (!Number.isInteger(n)) errors.push(`job.layout.counts.${id} must be a whole number`);
      for (const [id, n] of Object.entries(job.layout.rowWeights ?? {})) if (!(isNum(n) && n > 0 && n <= 5)) errors.push(`job.layout.rowWeights.${id} must be between 0 and 5`);
    }
  }
  if (job.hiddenLayers !== undefined && !(Array.isArray(job.hiddenLayers) && job.hiddenLayers.every(isStr))) errors.push('job.hiddenLayers must be a list of layer names');
  const artIds = new Set();
  if (job.artwork !== undefined) {
    if (!Array.isArray(job.artwork)) errors.push('job.artwork must be a list');
    else for (const [i, a] of job.artwork.entries()) {
      const w = `job.artwork[${i}]`;
      if (!a || typeof a !== 'object') { errors.push(`${w} must be an object`); continue; }
      keysOk(a, ART, w, errors);
      if (!ID.test(a.id ?? '')) errors.push(`${w}.id: lowercase letters, digits, dots, hyphens; up to 64`);
      else if (artIds.has(a.id)) errors.push(`${w}.id ${a.id} is used twice`);
      else artIds.add(a.id);
      if (!isStr(a.file) || !a.file.trim()) errors.push(`${w}.file: the file name inside the intake`);
      else if (a.file.split(/[\\/]/).includes('..')) errors.push(`${w}.file must stay inside the intake`);
      for (const k of ['name', 'origin', 'note']) if (a[k] !== undefined && !isStr(a[k])) errors.push(`${w}.${k} must be a string`);
    }
  }
  if (job.panels !== undefined) {
    if (typeof job.panels !== 'object' || Array.isArray(job.panels)) errors.push('job.panels must map slot ids to panel entries');
    else for (const [slot, e] of Object.entries(job.panels)) {
      const w = `job.panels["${slot}"]`;
      if (!e || typeof e !== 'object' || Array.isArray(e)) { errors.push(`${w} must be an object`); continue; }
      keysOk(e, PANEL, w, errors);
      if (e.art !== undefined && e.art !== null && !artIds.has(e.art)) errors.push(`${w}.art: no artwork with id ${e.art}`);
      if (e.crop !== undefined) {
        const c = e.crop;
        const rect = c && typeof c === 'object' && ['x', 'y', 'w', 'h'].every((k) => isNum(c[k]));
        const grid = c && typeof c === 'object' && c.grid && Number.isInteger(c.grid.rows) && Number.isInteger(c.grid.cols) && /^r\d+c\d+$/.test(c.grid.cell ?? '');
        if (!(c === 'full' || c === 'content' || rect || grid)) errors.push(`${w}.crop: "full", "content", {x,y,w,h} or {grid:{rows,cols,cell:"r1c2",trim,gap}}`);
      }
      if (e.pad !== undefined && !(isNum(e.pad) && e.pad >= 0 && e.pad <= 0.5)) errors.push(`${w}.pad: a fraction from 0 to 0.5`);
      if (e.fit !== undefined && !['contain', 'cover'].includes(e.fit)) errors.push(`${w}.fit: contain or cover`);
      if (e.align !== undefined && !['center', 'bottom'].includes(e.align)) errors.push(`${w}.align: center or bottom`);
      if (e.groundY !== undefined && !(isNum(e.groundY) || e.groundY === 'content-bottom')) errors.push(`${w}.groundY: a source-pixel row or "content-bottom"`);
      if (e.zoom !== undefined && !(isNum(e.zoom) && e.zoom >= 0.2 && e.zoom <= 8)) errors.push(`${w}.zoom: from 0.2 to 8`);
      if (e.offset !== undefined && !(e.offset && isNum(e.offset.x) && isNum(e.offset.y))) errors.push(`${w}.offset: {x, y} in sheet units`);
      if (e.feather !== undefined && !(isNum(e.feather) && e.feather >= 0 && e.feather <= 40)) errors.push(`${w}.feather: 0 to 40`);
      if (e.scaleGroup !== undefined && !ID.test(e.scaleGroup)) errors.push(`${w}.scaleGroup: a short id`);
      for (const k of ['label', 'sublabel', 'expect']) if (e[k] !== undefined && !isStr(e[k])) errors.push(`${w}.${k} must be a string`);
      if (e.hidden !== undefined && typeof e.hidden !== 'boolean') errors.push(`${w}.hidden must be true or false`);
      if (e.hidden && e.art) errors.push(`${w}: a hidden panel cannot also place artwork`);
    }
  }
  if (job.text !== undefined) {
    if (typeof job.text !== 'object' || Array.isArray(job.text)) errors.push('job.text must map text slot ids to strings');
    else for (const [slot, v] of Object.entries(job.text)) if (!isStr(v) || v.length > 2000) errors.push(`job.text["${slot}"] must be a string of up to 2000 characters`);
  }
  if (job.swatches !== undefined && job.swatches !== 'plan') {
    if (typeof job.swatches !== 'object' || Array.isArray(job.swatches)) errors.push('job.swatches must be "plan" or map swatch slot ids to {name, hex, valueSource}');
    else for (const [slot, s] of Object.entries(job.swatches)) {
      const w = `job.swatches["${slot}"]`;
      if (!s || typeof s !== 'object') { errors.push(`${w} must be an object`); continue; }
      keysOk(s, SWATCH, w, errors);
      if (!/^#[0-9A-Fa-f]{6}$/.test(s.hex ?? '')) errors.push(`${w}.hex must be #RRGGBB`);
      if (!isStr(s.name) || !s.name.trim()) errors.push(`${w}.name is required`);
      if (!isStr(s.valueSource) || !s.valueSource.trim()) errors.push(`${w}.valueSource: where the value comes from (plan, sampled, founder)`);
    }
  }
  return errors;
}

// Checks that need the compiled template: every slot named exists, is of the right kind and can be edited directly.
export function validateAgainstTemplate(job, template, layout) {
  const errors = [];
  const byId = new Map(template.slots.map((s) => [s.id, s]));
  const want = (id, kind, where) => {
    const s = byId.get(id);
    if (!s) { errors.push(`${where}: ${id} is not a slot of ${template.id} r${template.revision} with these layout options`); return null; }
    if (s.kind !== kind) { errors.push(`${where}: ${id} is a ${s.kind} slot, not ${kind}`); return null; }
    if (s.contentFrom) { errors.push(`${where}: ${id} repeats ${s.contentFrom}; set that slot instead`); return null; }
    return s;
  };
  for (const [id, e] of Object.entries(job.panels ?? {})) {
    const s = want(id, 'image', 'panels');
    if (!s) continue;
    if (e.label !== undefined && !byId.has(`${id}.label`)) errors.push(`panels["${id}"].label: this panel has no caption slot`);
    if (e.sublabel !== undefined && !byId.has(`${id}.sublabel`)) errors.push(`panels["${id}"].sublabel: this panel has no sub-caption slot`);
  }
  for (const id of Object.keys(job.text ?? {})) want(id, 'text', 'text');
  if (job.swatches && job.swatches !== 'plan') for (const id of Object.keys(job.swatches)) want(id, 'swatch', 'swatches');
  if (layout && job.layout) {
    const c = layoutControls(layout);
    const known = { hiddenSections: new Set(c.sections.map((s) => s.id)), hiddenPages: new Set(c.pages.map((p) => p.id)) };
    for (const k of ['hiddenSections', 'hiddenPages']) for (const id of job.layout[k] ?? []) if (!known[k].has(id)) errors.push(`layout.${k}: ${id} is not optional in ${template.id} (optional: ${[...known[k]].join(', ') || 'none'})`);
    for (const [id, n] of Object.entries(job.layout.counts ?? {})) {
      const cc = c.counts.find((x) => x.id === id);
      if (!cc) errors.push(`layout.counts: ${id} has no adjustable count`);
      else if (n < cc.min || n > cc.max) errors.push(`layout.counts.${id}: ${n} is outside ${cc.min}–${cc.max}`);
    }
    for (const id of Object.keys(job.layout.rowWeights ?? {})) if (!c.rows.some((r) => r.id === id)) errors.push(`layout.rowWeights: no row ${id}`);
  } else if (!layout && job.layout && Object.keys(job.layout).length) errors.push('layout options apply only to layout families, not fixed templates');
  for (const l of job.hiddenLayers ?? []) if (!template.layers.includes(l)) errors.push(`hiddenLayers: ${l} is not a layer (layers: ${template.layers.join(', ')})`);
  return errors;
}

// ---------- scaffold ----------

const tokens = (s) => String(s ?? '').toLowerCase().replace(/°/g, '').split(/[^a-z0-9]+/).filter((t) => t && !['the', 'a', 'and', 'or', 'of', 'with', 'png', 'jpg', 'jpeg', 'webp', 'r01', 'r02'].includes(t));
const slug = (s) => String(s).toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'art';

// A proposed artwork → panel mapping from file names alone: a file maps to a panel only when its name contains
// every word of exactly one panel's id or caption. Anything ambiguous stays unmapped for the agent to look at.
export function proposeMapping(files, panelList) {
  const out = {}, ambiguous = [];
  for (const f of files) {
    const ft = new Set(tokens(f.file));
    const hits = panelList.filter((p) => {
      const idWords = tokens(p.id.split('.').pop());
      const labelWords = tokens(p.label);
      return (idWords.length && idWords.every((w) => ft.has(w))) || (labelWords.length && labelWords.every((w) => ft.has(w)));
    });
    // Prefer the most specific match (more words) when one panel's words contain another's.
    const best = hits.filter((h) => !hits.some((o) => o !== h && tokens(o.id.split('.').pop()).length > tokens(h.id.split('.').pop()).length
      && tokens(h.id.split('.').pop()).every((w) => tokens(o.id.split('.').pop()).includes(w))));
    if (best.length === 1 && !out[best[0].id]) out[best[0].id] = f.artId;
    else if (hits.length) ambiguous.push({ file: f.file, panels: hits.map((h) => h.id) });
  }
  return { mapping: out, ambiguous };
}

// A starting job for one sheet: every picture panel listed with its caption, shape and the source size that keeps it
// sharp, every text slot the plan does not fill, and the batch's files with ids. Nothing is invented: expectations and
// captions come from the plan only when an agent writes them in.
export function scaffoldJob({ subject, template, project, intake = null, guide = null }) {
  const panelList = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom).map((s) => ({
    id: s.id, label: String(project.slots[`${s.id}.label`]?.text ?? template.slots.find((x) => x.id === `${s.id}.label`)?.default ?? s.placeholder ?? '').replace(/\s+/g, ' ').trim(),
  }));
  const artwork = [];
  const taken = new Set();
  for (const it of (intake?.items ?? []).filter((i) => !i.duplicateOf)) {
    let id = slug(it.file.split('/').pop());
    for (let n = 2; taken.has(id); n++) id = `${slug(it.file.split('/').pop())}-${n}`;
    taken.add(id);
    artwork.push({ id, file: it.file });
  }
  const { mapping, ambiguous } = proposeMapping(artwork.map((a) => ({ file: a.file, artId: a.id })), panelList);
  const panels = {};
  for (const p of panelList) panels[p.id] = { art: mapping[p.id] ?? null, expect: guide?.panels?.[p.id]?.mode === 'drawn' ? 'drawn by the Studio from the panel guide' : guide?.panels?.[p.id]?.subject ?? '' };
  const prompts = template.slots.filter((s) => s.kind === 'text' && !s.contentFrom && /^\[[\s\S]*\]$/.test(String(project.slots[s.id]?.text ?? s.default ?? '').trim()));
  const text = Object.fromEntries(prompts.map((s) => [s.id, String(project.slots[s.id]?.text ?? s.default)]));
  return {
    job: {
      format: JOB_FORMAT, version: JOB_VERSION,
      title: `${subject.assignment ?? subject.plan?.code} · ${template.title}`,
      ...(subject.plan ? { plan: subject.plan.id } : {}), assignment: subject.assignment ?? undefined, family: `${template.id}@${template.revision}`,
      ...(intake ? { intake: intake.location } : {}),
      layout: Object.keys(template.options ?? {}).length ? structuredClone(template.options) : {}, artwork, panels, text, swatches: subject.plan?.palette?.length ? 'plan' : {}, notes: '',
    },
    ambiguous,
  };
}
