// Generation packages (M5, D-036): the Concept Engine context for one sheet or a group of panels, assembled
// selectively from the approved plan, the canonical generation context, the register, the sheet and the
// founder's reference choices. Provider-independent: the same package is copied into ChatGPT by hand or
// sent to Sunburst, so both routes get identical prompts and references. Pure and DOM-free.
import { panels, identityOf, sheetDestination, APPROVED_PLAN, SPEC_FOR_SECTION, letteringOf, quoteLettering, textRule } from './production.js';
import { paletteOf } from './batch.js';
import { holdFor } from './holds.js';
import { displayName, sourceName, placementsOf, distinguish } from './artwork-names.js';
import { linkMismatch } from './plan-link.js';
import { soloPanelPrompt, swatchName } from './panel-guide.js';

export { holdFor };

export const GENERATION_FORMAT = 'wsh-studio-generation-package';
export const ARTWORK_FORMAT = 'wsh-studio-generated-artwork';
export const PROMPT_LIMIT = 32000;
export const PROVIDERS = {
  chatgpt: { label: 'ChatGPT (by hand)', paid: false },
  sunburst: { label: 'Sunburst', paid: true },
  other: { label: 'Another tool', paid: false },
};
const IMAGE = /\.(png|jpe?g|webp)$/i;
const DASH = ' — ';

// The plan's own image-generation brief: the section headed "Image-generation brief" (or the older
// "Generation instructions"), up to the next heading of the same or higher level.
export function extractBrief(markdown) {
  const lines = String(markdown ?? '').split('\n');
  const start = lines.findIndex((l) => /^#{2,3}\s.*(image-generation brief|generation instructions)/i.test(l));
  if (start < 0) return null;
  const level = /^#+/.exec(lines[start])[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (/^#+\s/.test(lines[i]) && /^#+/.exec(lines[i])[0].length <= level) { end = i; break; }
  return lines.slice(start + 1, end).join('\n').replace(/^\s*---\s*$/gm, '').trim() || null;
}

const provenance = /\b(SHA-?256|checksum|byte-identical|commit|custody|pinned)\b/i;
const plainSentences = (s, max = 900) => {
  const out = [];
  for (const part of String(s ?? '').split(/(?<=[.;])\s+/).filter((x) => x && !provenance.test(x))) { if ((out.join(' ') + ' ' + part).length > max && out.length) break; out.push(part); }
  return out.join(' ');
};

// Every image that could go with a generation, best first, each once. Identity is the image's checksum, so
// the same picture kept in the generated collection and placed on the sheet is one candidate that knows both
// homes; different crops of one file are panels of one candidate, because the whole file is what is sent.
// The approved plan is the asset-specific authority: the images it names come first and start chosen; the
// register's pointers follow and start chosen only when the plan names no image.
//
// Each candidate carries what the selector shows: name, thumbnail (a Studio path, a data URL, or none for a
// sheet source whose preview the browser makes from its bytes), its panels on this sheet with page and section,
// its review, its group (plan, sheet, asset, related) and its scope (sheet, asset, all) for the filters.
// options: template and pageLabels give panel placements; generated is this device's collection; added are
// library paths the founder added by hand.
const GROUPS = { plan: 'plan', register: 'related', asset: 'related', library: 'related' };
export function referenceCandidates({ project, template = null, register = null, artwork = [], plan = null, generated = [], added = [], pageLabels = {} }) {
  const id = identityOf(project, register);
  const code = id.code || project.asset?.code || '';
  const byPath = new Map(artwork.map((a) => [a.path, a]));
  const panelList = template ? panels(template, project) : [];
  const where = (sha) => placementsOf(sha, { sources: project.sources, slots: project.slots, panelList, pageLabels });
  const generatedBySha = new Map(generated.filter((g) => g.record?.sha256).map((g) => [g.record.sha256, g]));
  const out = [];
  const bySha = new Map();
  const add = (c) => {
    const key = c.sha256 ? 'sha:' + c.sha256 : c.path ?? c.sourceId ?? c.generatedId;
    if (!key) return;
    const have = out.find((x) => x.key === key);
    if (have) { // the same bytes again: keep the first (best) role, remember the other homes
      for (const k of ['path', 'sourceId', 'generatedId', 'thumb', 'provider', 'model', 'file', 'at', 'projectId']) have[k] ??= c[k] ?? null;
      if (c.kind !== have.kind && !have.also.includes(c.kind)) have.also.push(c.kind);
      return;
    }
    const placements = c.sha256 ? where(c.sha256) : [];
    const c2 = { key, path: null, sourceId: null, generatedId: null, thumb: null, provider: null, model: null, file: null, at: null, projectId: null, required: false,
      ...c, placements, also: [] };
    c2.title = c2.name;
    if (placements.length && c2.group !== 'plan') c2.group = 'sheet';
    out.push(c2);
    if (c.sha256) bySha.set(c.sha256, c2);
  };
  const reg = (a, role, kind, extra = {}) => add({ sha256: a.sha256 ?? null, path: a.path, width: a.width ?? null, height: a.height ?? null,
    name: [a.code, a.title].filter(Boolean).join(DASH) || a.path, thumb: a.thumb ?? null, thumbKind: 'studio', role, kind, group: GROUPS[kind] ?? 'related',
    scope: kind === 'library' ? 'all' : 'asset', review: 'registered', file: a.path.split('/').pop(), ...extra });
  const genItem = (g, role, kind, scope, extra = {}) => { const r = g.record; return { sha256: r.sha256, width: r.width, height: r.height,
    name: displayName(g, { panels: where(r.sha256), code }), thumb: g.thumb ?? null, thumbKind: 'data', role, kind, group: 'asset', scope, review: 'unreviewed',
    provider: r.providerLabel ?? r.provider, model: r.model ?? null, file: r.importedFile ?? null, at: r.generatedAt ?? null, projectId: g.projectId ?? null, generatedId: g.id, ...extra }; };

  for (const r of plan?.references ?? []) if (IMAGE.test(r.path) && byPath.has(r.path)) reg(byPath.get(r.path), `Named in the approved plan ${plan.id}`, 'plan', { required: true, scope: 'sheet' });
  for (const p of id.record?.referencePaths ?? []) if (byPath.has(p)) reg(byPath.get(p), 'Register pointer (check it against the plan)', 'register');
  const subjects = new Set(id.subjects);
  for (const a of artwork) if ((a.registerRefs ?? []).some((r) => subjects.has(r.id) || r.id === id.assignment)) reg(a, 'Registered artwork of this asset', 'asset');
  for (const [sid, s] of Object.entries(project.sources ?? {})) {
    if (s.status === 'placeholder') continue;
    if (s.path && byPath.has(s.path)) { reg(byPath.get(s.path), 'Registered artwork on this sheet', 'sheet', { scope: 'sheet', sourceId: sid }); continue; }
    const g = generatedBySha.get(s.sha256);
    if (g) { add(genItem(g, g.record.provider === 'sunburst' ? 'Generated with Sunburst' : `Imported · ${g.record.providerLabel}`, 'sheet', 'sheet', { sourceId: sid })); continue; }
    const ps = where(s.sha256);
    add({ sha256: s.sha256 ?? null, path: s.path ?? null, width: s.width ?? null, height: s.height ?? null, name: sourceName(s, { panels: ps, code }),
      thumb: null, thumbKind: 'source', role: s.generation ? `Imported · ${s.generation.providerLabel ?? s.generation.provider}` : 'Imported on this sheet', kind: 'sheet', group: 'sheet', scope: 'sheet',
      review: s.generation ? 'unreviewed' : 'imported, unreviewed', provider: s.generation?.providerLabel ?? null, model: s.generation?.model ?? null,
      file: s.generation?.importedFile ?? s.name ?? null, at: s.generation?.generatedAt ?? s.importedAt ?? null, sourceId: sid });
  }
  for (const g of generated) {
    if (!g.record?.sha256) continue;
    const forSheet = g.projectId === project.id;
    const forAsset = !!code && g.record.asset?.code === code;
    const role = g.record.provider === 'sunburst' ? 'Generated with Sunburst' : `Imported · ${g.record.providerLabel ?? g.record.provider}`;
    add(genItem(g, forSheet || forAsset ? role : `${role} for ${g.record.asset?.code || 'another sheet'}`, 'generated', forSheet ? 'sheet' : forAsset ? 'asset' : 'all', forSheet || forAsset ? {} : { group: 'related' }));
  }
  for (const p of added) if (byPath.has(p)) reg(byPath.get(p), 'Added by you from the library', 'library', { scope: 'sheet' });
  distinguish(out);
  for (const c of out) c.title = c.name;
  const first = out.some((c) => c.kind === 'plan') ? 'plan' : 'register';
  let on = 0;
  for (const c of out) c.selected = c.kind === first && on++ < 4;
  return out;
}

// The default chosen references, in order, as stable keys.
export const defaultSelection = (candidates) => candidates.filter((c) => c.selected).map((c) => c.key);

// Rewrite the reference lines of an edited prompt so they name the current images, leaving the founder's other
// words alone. Returns null when the prompt has no REFERENCE IMAGES section to update.
export function replaceReferenceLines(prompt, lines) {
  const m = /(^|\n)REFERENCE IMAGES\n([\s\S]*?)(?=\n\n|$)/.exec(String(prompt ?? ''));
  if (!m) return null;
  const start = m.index + m[1].length;
  const end = start + 'REFERENCE IMAGES\n'.length + m[2].length;
  return prompt.slice(0, start) + 'REFERENCE IMAGES\n' + (lines.join('\n') || 'None.') + prompt.slice(end);
}

// What the sheet or the chosen panels look like, in words a generator can follow. For chosen panels, each one says
// what it shows: the panel guide's subject when there is one, otherwise its caption and the plan passages its
// section draws on.
function layoutText(template, project, target, plan = null) {
  const ps = panels(template, project).filter((p) => p.status !== 'hidden');
  const chosen = target.kind === 'panels' ? ps.filter((p) => target.ids.includes(p.id)) : ps;
  const shape = (b) => { const r = b.w / b.h; return r > 1.05 ? `landscape ${r.toFixed(2)}:1` : r < 0.95 ? `portrait 1:${(1 / r).toFixed(2)}` : 'square'; };
  if (target.kind === 'panels') {
    const gp = project.production?.guide?.panels ?? {};
    const spec = plan?.spec ?? {};
    const one = chosen.length === 1;
    const head = one ? 'Make one picture for this panel. It is cropped into the sheet later, so fill the panel\'s shape.'
      : `Make ${chosen.length} separate pictures, one per panel, in this order. Keep one scale, ground line and light across them so they read as a set.`;
    // A guide's subject belongs to its panel; a plan passage shared by several panels is stated once for all of them.
    const shared = new Map();
    const body = chosen.map((p) => {
      const g = gp[p.id];
      const l = letteringOf(template, project, p.id);
      const line = `${p.label}${p.sublabel ? ` — ${p.sublabel}` : ''} (${shape(p.box)}${p.section ? `, ${p.section.replace(/-/g, ' ')} section` : ''}).${l ? ` Lettering, exactly: ${quoteLettering(l)}.` : ''}`;
      if (g?.subject) return `${line} Show: ${g.subject.trim()}${g.purpose ? ` Purpose: ${g.purpose.trim()}` : ''}`;
      const fields = (SPEC_FOR_SECTION[p.section] ?? ['identity']).filter((f) => spec[f]);
      const passage = fields.map((f) => plainSentences(spec[f], 500)).join(' ');
      if (passage) { if (!shared.has(passage)) shared.set(passage, []); shared.get(passage).push(p.label); }
      return line;
    });
    for (const [passage, labels] of shared) body.push(`From the plan${labels.length > 1 ? `, for ${labels.join(', ')}` : ''}: ${passage}`);
    return [head, ...body].join('\n');
  }
  const groups = new Map();
  for (const p of chosen) {
    const k = p.section ?? 'sheet';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  const head = `One complete production concept sheet, ${template.canvas.width} × ${template.canvas.height} (landscape ${(template.canvas.width / template.canvas.height).toFixed(2)}:1), with a title, the panels below in reading order and a labelled swatch strip. Labels sit outside the artwork.`;
  const lettered = chosen.map((p) => [p, letteringOf(template, project, p.id)]).filter(([, l]) => l);
  return [head, ...[...groups].map(([sec, list]) => `${sec.replace(/-/g, ' ').toUpperCase()}: ${list.map((p) => `${p.label} (${shape(p.box)}${p.required ? '' : ', optional'})`).join('; ')}`),
    ...(lettered.length ? [`Lettering inside the artwork, and only here: ${lettered.map(([p, l]) => `${p.label} ${quoteLettering(l)}`).join('; ')}. Spell it exactly; every other picture stays unlettered.`] : [])].join('\n');
}

// Assemble the package. options: target { kind: 'sheet' } | { kind: 'panels', ids }, mode 'generate' | 'edit',
// selected references (from referenceCandidates), instruction (edit), disabled section ids, prompt override.
// missingReferences: chosen references that are no longer available; promptReferences: the reference lines
// the founder's edited prompt was written against (an edited prompt is kept, never silently replaced).
export function assemblePackage({ template, project, register = null, plan = null, planMarkdown = '', context, target = { kind: 'sheet' }, mode = 'generate',
  references = [], instruction = '', disabled = [], promptOverride = null, promptReferences = null, missingReferences = [], repository = null, holds = [], now = new Date().toISOString() }) {
  const id = identityOf(project, register);
  const link = project.production?.plan ?? null;
  const approved = !!link && APPROVED_PLAN.test(link.status ?? '') && (!plan || APPROVED_PLAN.test(plan.status ?? ''));
  const dest = sheetDestination(template, project, register) ?? '3d';
  const blockers = [], warnings = [];
  const code = id.code || project.asset?.code || '';
  const hold = holdFor(holds, code, id.assignment);
  if (hold) blockers.push({ id: 'hold', text: `${hold.title} is on a founder hold${hold.source?.path ? ` (${hold.source.path})` : ''}. No generation until the founder releases it.` });
  if (!link) blockers.push({ id: 'plan', text: 'No concept plan is linked. Link the approved plan under Handoff first.' });
  else if (!approved) blockers.push({ id: 'plan', text: `Plan ${link.id} is ${link.status}. Generation waits for founder approval of the plan.` });
  const mismatch = linkMismatch(project, register);
  if (mismatch) blockers.push({ id: 'plan-mismatch', text: mismatch.text });
  else if (plan && link && plan.assignment && link.assignment && plan.assignment !== link.assignment) blockers.push({ id: 'plan-mismatch', text: `The linked plan record says ${link.assignment}, but plan ${plan.id} is for ${plan.assignment}. Relink the plan under Handoff.` });
  for (const m of missingReferences) blockers.push({ id: 'reference-missing', text: `Chosen reference "${m.name}" is no longer available on this device. Remove it from the chosen references or restore it; nothing is made with a different picture in its place.` });
  if (plan && link && plan.sha256?.markdown && link.sha256?.markdown && plan.sha256.markdown !== link.sha256.markdown) warnings.push({ id: 'plan-changed', text: 'The plan file changed since it was linked. Relink it under Handoff so the package uses the current text.' });
  if (mode === 'edit' && !String(instruction).trim()) blockers.push({ id: 'instruction', text: 'Say what to change in the artwork.' });
  if (!references.length && mode === 'generate') warnings.push({ id: 'no-reference', text: 'No reference image is selected. The identity will come from words alone.' });
  if (references.some((r) => r.kind === 'generated' || (r.kind === 'sheet' && !r.path))) warnings.push({ id: 'unreviewed-reference', text: 'An unreviewed image is selected as a reference. It is not approved art.' });

  const brief = extractBrief(planMarkdown);
  if (link && !brief) warnings.push({ id: 'no-brief', text: 'The plan has no image-generation brief section; its specification fields are used instead.' });
  const spec = plan?.spec ?? {};
  const pal = paletteOf(template, project);
  const reqs = (project.production?.requirements ?? []).filter((r) => r.basis !== 'not-applicable' && ['negative-space', 'articulation', 'scale', 'construction'].includes(r.kind));
  const ctx = context?.sections ?? {};
  const name = [code, project.asset?.title].filter(Boolean).join(' — ') || project.id;
  const first = mode === 'edit' ? 2 : 1; // in an edit, Image 1 is the artwork being edited
  const refLines = references.map((r, i) => `Image ${i + first}: ${r.title}. ${r.role}.`);

  // One panel with panel-guide guidance: start from the guide's prompt for that panel, which was written from the
  // approved plan, instead of the whole-plan brief. The references actually sent still get their own numbered section.
  const guided = mode === 'generate' && target.kind === 'panels' && target.ids.length === 1
    ? soloPanelPrompt(template, project, target.ids[0], { plan, register, context, provider: 'sunburst' }) : null;
  if (guided) for (const o of guided.open) warnings.push({ id: 'guide-open', text: `The panel guide leaves this open: ${o.text}` });

  const sections = [];
  const add = (sid, title, text, source) => { if (String(text ?? '').trim()) sections.push({ id: sid, title, text: String(text).trim(), source, on: !disabled.includes(sid) }); };
  if (mode === 'edit') {
    add('instruction', 'Edit instruction', `Edit Image 1. Change only this: ${String(instruction).trim()}\nKeep everything else exactly as it is: composition, panel layout, labels and their wording, identity, proportions, palette, materials and light.`, 'founder');
    add('references', 'Reference images', ['Image 1: the artwork to edit. Change only what the instruction asks.', ...refLines].join('\n'), 'founder selection');
    add('folkcraft', ctx.folkcraft?.title, ctx.folkcraft?.text, ctx.folkcraft?.sources?.join(', '));
    add('preserve', ctx.preserve?.title, ctx.preserve?.text, ctx.preserve?.sources?.join(', '));
  } else if (guided) {
    add('guide', `Panel guide — ${guided.label}`, guided.prompt, project.production?.guide?.applied?.path ?? `panel guide (${project.production?.guide?.applied?.source ?? 'on this sheet'})`);
    add('references', 'Reference images', refLines.join('\n'), 'founder selection');
    if (references.length) add('preserve', ctx.preserve?.title, ctx.preserve?.text, ctx.preserve?.sources?.join(', '));
  } else {
    const forPanels = target.kind === 'panels';
    const n = forPanels ? target.ids.length : 0;
    add('task', 'Task', forPanels
      ? `Create the artwork for ${n === 1 ? 'one panel' : `${n} panels`} of the ${name} concept sheet${id.assignment ? ` (sheet ${id.assignment})` : ''}. ${n === 1 ? 'This is a single panel picture' : 'These are panel pictures'}, not the whole sheet: no sheet title, other panels, swatch strip, labels or captions.`
      : `Create a professional Where Stars Hatch production concept sheet for ${name}${id.assignment ? ` (sheet ${id.assignment})` : ''}.`, 'sheet identity');
    add('references', 'Reference images', refLines.join('\n'), 'founder selection');
    add('layout', forPanels ? (n === 1 ? 'The panel to make' : 'The panels to make') : 'Sheet layout and panels', layoutText(template, project, target, plan), `${template.id}@${template.revision}`);
    const planText = brief ?? [spec.identity, spec.states].filter(Boolean).map((s) => plainSentences(s, 1400)).join('\n');
    add('plan', `Approved concept plan${link ? ` — ${link.id}${link.statusDate ? ', ' + link.status + ' ' + link.statusDate : ''}` : ''}${forPanels ? ' (context)' : ''}`,
      forPanels && planText ? `The plan's brief for the whole sheet, for identity, palette and limits only. Make only what is described under ${n === 1 ? 'The panel to make' : 'The panels to make'}.\n${planText}` : planText, link?.markdown);
    add('folkcraft', ctx.folkcraft?.title, ctx.folkcraft?.text, ctx.folkcraft?.sources?.join(', '));
    if (!forPanels) add('standard', ctx.standard?.title, ctx.standard?.text, ctx.standard?.sources?.join(', '));
    add('materials', 'Palette, materials and proportions', [
      pal.length ? `Swatches (name and value): ${pal.map((c) => `${swatchName(c.name)} ${c.hex}`).join(', ')}.` : '',
      spec.materials ? `Materials: ${plainSentences(spec.materials)}` : '',
      spec.scale ? `Proportions and scale: ${plainSentences(spec.scale)}` : '',
    ].filter(Boolean).join('\n'), 'sheet swatches and plan specification');
    // The general negative-space rule is about built 3D forms; the plan's own requirements apply everywhere.
    // A requirement that only repeats the plan's scale text, already given above, is left out.
    const shown = new Set([spec.scale, spec.materials].filter(Boolean).map((t) => plainSentences(t)));
    const reqLines = reqs.filter((r) => !shown.has(plainSentences(r.text))).map((r) => `${r.kind}: ${r.text}`);
    const general = dest === '3d' ? ctx.negative?.text : null;
    add('negative', general ? ctx.negative?.title : 'Requirements from the plan', [general, ...reqLines].filter(Boolean).join('\n'), general ? ctx.negative?.sources?.join(', ') : 'plan requirements');
    add('production', context?.destinations?.[dest]?.title, context?.destinations?.[dest]?.text, `destination ${dest}`);
    const keep = references.length ? ctx.preserve : ctx['preserve-unreferenced'] ?? ctx.preserve;
    add('preserve', keep?.title, [keep?.text, spec.variation ? `Permitted variation only: ${plainSentences(spec.variation, 500)}` : ''].filter(Boolean).join('\n'), keep?.sources?.join(', '));
    const lettered = forPanels && target.ids.some((sid) => letteringOf(template, project, sid));
    const labelOf = (sid) => `the ${panels(template, project).find((p) => p.id === sid)?.label ?? sid} picture`;
    add('avoid', ctx.avoid?.title, [ctx.avoid?.text, forPanels ? textRule(template, project, target.ids, labelOf) : ''].filter(Boolean).join('\n'), ctx.avoid?.sources?.join(', '));
    add('decisions', ctx.decisions?.title, ctx.decisions?.text, ctx.decisions?.sources?.join(', '));
    add('repeat', 'Critical (repeated)', forPanels
      ? `${references.length ? 'Match the identity in Image 1 exactly. ' : ''}Make only ${n === 1 ? 'this panel' : 'these panels'}: ${lettered ? 'no text inside the picture except the exact lettering named above' : 'no text inside the picture'}, nothing cropped, nothing added that the plan does not ask for.`
      : `${references.length ? 'Match the identity in Image 1 exactly. ' : ''}Every panel labelled outside the artwork, nothing cropped, nothing added that the plan does not ask for, the same design in every view.`, 'prompting practice');
  }
  const assembled = sections.filter((s) => s.on).map((s) => `${s.title.toUpperCase()}\n${s.text}`).join('\n\n');
  const prompt = promptOverride ?? assembled;
  const currentLines = (mode === 'edit' ? ['Image 1: the artwork to edit. Change only what the instruction asks.', ...refLines] : refLines).join('\n');
  const referencesChanged = promptOverride != null && promptReferences != null && promptReferences !== currentLines;
  if (referencesChanged) blockers.push({ id: 'prompt-references', text: 'The chosen references changed after you edited the prompt, so its image numbers may be wrong. Update its reference lines, or go back to the assembled prompt.' });
  if (prompt.length > PROMPT_LIMIT) blockers.push({ id: 'length', text: `The prompt is ${prompt.length.toLocaleString()} characters; the limit is ${PROMPT_LIMIT.toLocaleString()}. Turn off a section or shorten it.` });
  const aspect = target.kind === 'panels' && target.ids.length === 1
    ? (() => { const p = panels(template, project).find((x) => x.id === target.ids[0]); return p ? p.box.w / p.box.h : template.canvas.width / template.canvas.height; })()
    : template.canvas.width / template.canvas.height;
  return {
    format: GENERATION_FORMAT, version: 1, createdAt: now, mode,
    asset: { code, title: project.asset?.title ?? '', assignment: id.assignment, subjects: id.subjects, project: project.id, destination: dest },
    plan: link ? { id: link.id, revision: link.revision, status: link.status, statusDate: link.statusDate ?? null, markdown: link.markdown, sha256: link.sha256 ?? null, approved } : null,
    template: `${template.id}@${template.revision}`, target: { ...target, aspect },
    repository, context: context ? { format: context.format, version: context.version } : null,
    references: references.map((r, i) => ({ number: mode === 'edit' ? i + 2 : i + 1, key: r.key ?? null, path: r.path, sha256: r.sha256, title: r.title, role: r.role, kind: r.kind })),
    referenceLines: currentLines, assembledPrompt: assembled, referencesChanged,
    instruction: mode === 'edit' ? String(instruction).trim() : null,
    guided: guided ? { panel: guided.label } : null,
    sections, prompt, promptEdited: promptOverride != null && promptOverride !== assembled, blockers, warnings,
  };
}

// The record kept with every piece of generated or imported artwork (provider-independent).
// importedFile: the original filename of an import; intendedPanels: the panels chosen for it at import
// ({ id, label, page, section }). The founder's display name is not part of the record: it lives beside it.
export function artworkRecord(pkg, { provider, model = null, settings = {}, cost = {}, sha256, width, height, requestId = null, ledgerKey = null, now = new Date().toISOString(), title, importedFile = null, intendedPanels = null, mime = null }) {
  return {
    format: ARTWORK_FORMAT, version: 1, provider, providerLabel: PROVIDERS[provider]?.label ?? provider, model, settings,
    asset: pkg?.asset ?? null, plan: pkg?.plan ? { id: pkg.plan.id, revision: pkg.plan.revision, status: pkg.plan.status, sha256: pkg.plan.sha256 } : null,
    template: pkg?.template ?? null, target: pkg?.target ?? null, mode: pkg?.mode ?? 'generate', instruction: pkg?.instruction ?? null,
    prompt: pkg?.prompt ?? null, promptEdited: !!pkg?.promptEdited, references: pkg?.references ?? [], repository: pkg?.repository ?? null,
    cost: { estimateUsd: cost.estimateUsd ?? null, actualUsd: cost.actualUsd ?? null, basis: cost.basis ?? (provider === 'sunburst' ? 'ledger' : 'not tracked') },
    requestId, ledgerKey, generatedAt: now, sha256, width, height, title: title ?? `${pkg?.asset?.code ?? 'artwork'} ${now.slice(0, 10)}`,
    review: { status: 'unreviewed', note: 'Generated or imported artwork enters review unreviewed. It is never approved automatically.' },
    ...(importedFile ? { importedFile } : {}), ...(intendedPanels?.length ? { intendedPanels } : {}), ...(mime ? { mime } : {}),
  };
}

// Human-readable prompt file for the package.
export function promptMarkdown(pkg) {
  const head = [`# Generation package — ${[pkg.asset.code, pkg.asset.title].filter(Boolean).join(' ')}`, '',
    `Created ${pkg.createdAt} by the Concept Art Studio. Mode: ${pkg.mode}. Template ${pkg.template}. Repository ${pkg.repository ?? 'not recorded'}.`,
    pkg.plan ? `Plan ${pkg.plan.id} (${pkg.plan.status}${pkg.plan.statusDate ? ' ' + pkg.plan.statusDate : ''}), ${pkg.plan.markdown}.` : 'No plan linked.',
    '', '## How to use', '',
    'Attach the reference images in the numbered order below, then paste the prompt. The words do not load any image. Import the result into the Studio with Import artwork, choosing the tool you used.',
    '', '## References', '', ...(pkg.references.length ? pkg.references.map((r) => `${r.number}. ${r.title} — ${r.role}${r.path ? ` (\`${r.path}\`)` : ''}`) : ['None selected.']),
    pkg.blockers.length ? ['', '## Blockers', '', ...pkg.blockers.map((b) => `- ${b.text}`)].join('\n') : '',
    '', '## Prompt', '', '```text', pkg.prompt, '```', ''];
  return head.join('\n');
}
