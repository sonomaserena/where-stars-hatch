// Generation packages (M5, D-036): the Concept Engine context for one sheet or a group of panels, assembled
// selectively from the approved plan, the canonical generation context, the register, the sheet and the
// founder's reference choices. Provider-independent: the same package is copied into ChatGPT by hand or
// sent to Sunburst, so both routes get identical prompts and references. Pure and DOM-free.
import { panels, identityOf, sheetDestination, APPROVED_PLAN } from './production.js';
import { paletteOf } from './batch.js';
import { holdFor } from './holds.js';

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

// Images that could go with a generation, best first. The approved plan is the asset-specific authority, so
// the images it names come first and start chosen; the register's reference pointers follow and start chosen
// only when the plan names no image. Registered art of the same assets and art already on the sheet follow.
export function referenceCandidates({ project, register = null, artwork = [], plan = null, generated = [] }) {
  const id = identityOf(project, register);
  const byPath = new Map(artwork.map((a) => [a.path, a]));
  const out = [];
  const seen = new Set();
  const add = (art, role, kind, extra = {}) => {
    const key = art.path ?? art.id;
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push({ key, path: art.path ?? null, sha256: art.sha256 ?? null, width: art.width ?? null, height: art.height ?? null,
      title: [art.code, art.title].filter(Boolean).join(' ') || art.name || key, thumb: art.thumb ?? null, role, kind, ...extra });
  };
  for (const r of plan?.references ?? []) if (IMAGE.test(r.path) && byPath.has(r.path)) add(byPath.get(r.path), `Reference named in the approved plan ${plan.id}`, 'plan', { required: true });
  for (const p of id.record?.referencePaths ?? []) if (byPath.has(p)) add(byPath.get(p), 'Reference pointer in the Master Asset Register (check it against the plan)', 'register');
  const subjects = new Set(id.subjects);
  for (const a of artwork) if ((a.registerRefs ?? []).some((r) => subjects.has(r.id) || r.id === id.assignment)) add(a, 'Registered artwork of this asset', 'asset');
  for (const [sid, s] of Object.entries(project.sources ?? {})) {
    if (s.status === 'placeholder') continue;
    if (s.path && byPath.has(s.path)) add(byPath.get(s.path), 'Artwork already on this sheet', 'sheet');
    else if (s.generation || s.data) add({ id: 'source:' + sid, name: s.name ?? sid, sha256: s.sha256, width: s.width, height: s.height }, 'Imported or generated artwork on this sheet (unreviewed unless reviewed)', 'sheet', { sourceId: sid });
  }
  for (const g of generated) add({ id: 'gen:' + g.id, name: g.title ?? g.id, sha256: g.sha256, width: g.width, height: g.height }, 'Earlier generated artwork for this asset (unreviewed unless reviewed)', 'generated', { generatedId: g.id });
  const first = out.some((c) => c.kind === 'plan') ? 'plan' : 'register';
  let on = 0;
  for (const c of out) c.selected = c.kind === first && on++ < 4;
  return out;
}

// What the sheet or the chosen panels look like, in words a generator can follow.
function layoutText(template, project, target) {
  const ps = panels(template, project).filter((p) => p.status !== 'hidden');
  const chosen = target.kind === 'panels' ? ps.filter((p) => target.ids.includes(p.id)) : ps;
  const shape = (b) => { const r = b.w / b.h; return r > 1.05 ? `landscape ${r.toFixed(2)}:1` : r < 0.95 ? `portrait 1:${(1 / r).toFixed(2)}` : 'square'; };
  const groups = new Map();
  for (const p of chosen) {
    const k = p.section ?? 'sheet';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  const head = target.kind === 'panels'
    ? `Artwork for ${chosen.length} panel${chosen.length === 1 ? '' : 's'} of the sheet, each as its own clean picture with no labels inside it. Keep one scale, ground line and light across them.`
    : `One complete production concept sheet, ${template.canvas.width} × ${template.canvas.height} (landscape ${(template.canvas.width / template.canvas.height).toFixed(2)}:1), with a title, the panels below in reading order and a labelled swatch strip. Labels sit outside the artwork.`;
  return [head, ...[...groups].map(([sec, list]) => `${sec.replace(/-/g, ' ').toUpperCase()}: ${list.map((p) => `${p.label} (${shape(p.box)}${p.required ? '' : ', optional'})`).join('; ')}`)].join('\n');
}

// Assemble the package. options: target { kind: 'sheet' } | { kind: 'panels', ids }, mode 'generate' | 'edit',
// selected references (from referenceCandidates), instruction (edit), disabled section ids, prompt override.
export function assemblePackage({ template, project, register = null, plan = null, planMarkdown = '', context, target = { kind: 'sheet' }, mode = 'generate',
  references = [], instruction = '', disabled = [], promptOverride = null, repository = null, holds = [], now = new Date().toISOString() }) {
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

  const sections = [];
  const add = (sid, title, text, source) => { if (String(text ?? '').trim()) sections.push({ id: sid, title, text: String(text).trim(), source, on: !disabled.includes(sid) }); };
  if (mode === 'edit') {
    add('instruction', 'Edit instruction', `Edit Image 1. Change only this: ${String(instruction).trim()}\nKeep everything else exactly as it is: composition, panel layout, labels and their wording, identity, proportions, palette, materials and light.`, 'founder');
    add('references', 'Reference images', ['Image 1: the artwork to edit. Change only what the instruction asks.', ...refLines].join('\n'), 'founder selection');
    add('folkcraft', ctx.folkcraft?.title, ctx.folkcraft?.text, ctx.folkcraft?.sources?.join(', '));
    add('preserve', ctx.preserve?.title, ctx.preserve?.text, ctx.preserve?.sources?.join(', '));
  } else {
    add('task', 'Task', `Create ${target.kind === 'panels' ? 'panel artwork' : 'a professional Where Stars Hatch production concept sheet'} for ${name}${id.assignment ? ` (sheet ${id.assignment})` : ''}.`, 'sheet identity');
    add('references', 'Reference images', refLines.join('\n'), 'founder selection');
    add('plan', `Approved concept plan${link ? ` — ${link.id}${link.statusDate ? ', ' + link.status + ' ' + link.statusDate : ''}` : ''}`, brief ?? [spec.identity, spec.states].filter(Boolean).map((s) => plainSentences(s, 1400)).join('\n'), link?.markdown);
    add('layout', 'Sheet layout and panels', layoutText(template, project, target), `${template.id}@${template.revision}`);
    add('folkcraft', ctx.folkcraft?.title, ctx.folkcraft?.text, ctx.folkcraft?.sources?.join(', '));
    add('standard', ctx.standard?.title, ctx.standard?.text, ctx.standard?.sources?.join(', '));
    add('materials', 'Palette, materials and proportions', [
      pal.length ? `Swatches (name and value): ${pal.map((c) => `${c.name || 'unnamed'} ${c.hex}`).join(', ')}.` : '',
      spec.materials ? `Materials: ${plainSentences(spec.materials)}` : '',
      spec.scale ? `Proportions and scale: ${plainSentences(spec.scale)}` : '',
    ].filter(Boolean).join('\n'), 'sheet swatches and plan specification');
    add('negative', ctx.negative?.title, [ctx.negative?.text, ...reqs.map((r) => `${r.kind}: ${r.text}`)].filter(Boolean).join('\n'), ctx.negative?.sources?.join(', '));
    add('production', context?.destinations?.[dest]?.title, context?.destinations?.[dest]?.text, `destination ${dest}`);
    add('preserve', ctx.preserve?.title, [ctx.preserve?.text, spec.variation ? `Permitted variation only: ${plainSentences(spec.variation, 500)}` : ''].filter(Boolean).join('\n'), ctx.preserve?.sources?.join(', '));
    add('avoid', ctx.avoid?.title, ctx.avoid?.text, ctx.avoid?.sources?.join(', '));
    add('decisions', ctx.decisions?.title, ctx.decisions?.text, ctx.decisions?.sources?.join(', '));
    add('repeat', 'Critical (repeated)', `${references.length ? 'Match the identity in Image 1 exactly. ' : ''}Every panel labelled outside the artwork, nothing cropped, nothing added that the plan does not ask for, the same design in every view.`, 'prompting practice');
  }
  const assembled = sections.filter((s) => s.on).map((s) => `${s.title.toUpperCase()}\n${s.text}`).join('\n\n');
  const prompt = promptOverride ?? assembled;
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
    references: references.map((r, i) => ({ number: mode === 'edit' ? i + 2 : i + 1, path: r.path, sha256: r.sha256, title: r.title, role: r.role, kind: r.kind })),
    instruction: mode === 'edit' ? String(instruction).trim() : null,
    sections, prompt, promptEdited: promptOverride != null && promptOverride !== assembled, blockers, warnings,
  };
}

// The record kept with every piece of generated or imported artwork (provider-independent).
export function artworkRecord(pkg, { provider, model = null, settings = {}, cost = {}, sha256, width, height, requestId = null, ledgerKey = null, now = new Date().toISOString(), title }) {
  return {
    format: ARTWORK_FORMAT, version: 1, provider, providerLabel: PROVIDERS[provider]?.label ?? provider, model, settings,
    asset: pkg?.asset ?? null, plan: pkg?.plan ? { id: pkg.plan.id, revision: pkg.plan.revision, status: pkg.plan.status, sha256: pkg.plan.sha256 } : null,
    template: pkg?.template ?? null, target: pkg?.target ?? null, mode: pkg?.mode ?? 'generate', instruction: pkg?.instruction ?? null,
    prompt: pkg?.prompt ?? null, promptEdited: !!pkg?.promptEdited, references: pkg?.references ?? [], repository: pkg?.repository ?? null,
    cost: { estimateUsd: cost.estimateUsd ?? null, actualUsd: cost.actualUsd ?? null, basis: cost.basis ?? (provider === 'sunburst' ? 'ledger' : 'not tracked') },
    requestId, ledgerKey, generatedAt: now, sha256, width, height, title: title ?? `${pkg?.asset?.code ?? 'artwork'} ${now.slice(0, 10)}`,
    review: { status: 'unreviewed', note: 'Generated or imported artwork enters review unreviewed. It is never approved automatically.' },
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
