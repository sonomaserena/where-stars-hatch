// What a sheet needs, in one answer: the approved plan and its status, the register assignment, holds and
// dependencies, the governing standards, and every slot of the family the sheet uses, with the picture shapes and
// source sizes each panel needs. An agent reads this, then the plan itself, before writing a job.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { newProject } from '../../concept-art/studio/src/model.js';
import { layoutControls } from '../../concept-art/studio/src/layout.js';
import { CATALOG } from '../../concept-art/studio/src/catalog.js';
import { inheritFromPlan, requirementsFromPlan, PHYSICAL } from '../../concept-art/studio/src/production.js';
import { applyPanelGuide, guideLayout, generationPlan, openItems, EXPORT_SCALE } from '../../concept-art/studio/src/panel-guide.js';
import { destinationOf, DESTINATION_TEXT } from '../../concept-art/studio/src/register.js';
import { REPO, template as loadTemplate, refOf } from './studio.mjs';

const shape = (b) => { const r = b.w / b.h; return r > 1.05 ? `landscape ${r.toFixed(2)}:1` : r < 0.95 ? `portrait 1:${(1 / r).toFixed(2)}` : 'square'; };

// The guide a subject's plan carries, when it serves this family and these layout options (D-044).
export function guideFor(subject, options = null) {
  const g = subject.plan?.guide?.guide ?? null;
  if (!g || (g.family && g.family !== subject.family)) return null;
  if (options && Object.keys(options).length) {
    const want = guideLayout(g).counts ?? {}, have = options.counts ?? {};
    if (Object.keys({ ...want, ...have }).some((k) => want[k] !== have[k])) return null;
  }
  return g;
}

// The sheet as a fresh project would start: the family compiled with the given layout options and the plan
// inherited. With a panel guide and no other layout asked for, the sheet starts prepared from the guide.
export async function startingSheet(lib, subject, options = {}) {
  const ref = refOf(subject.family);
  const g = guideFor(subject, options);
  if (g && !Object.keys(options).length) options = guideLayout(g);
  const { template, layout } = await loadTemplate({ ...ref, options }, options);
  let project = newProject({ ...ref, options: template.options }, { id: 'preview', asset: { code: '', title: '', category: CATALOG[subject.family].title } });
  if (subject.plan) project = g ? applyPanelGuide(project, template, g, { plan: subject.plan, register: lib.register, path: subject.plan.guide.path })
    : inheritFromPlan(project, template, subject.plan, lib.register);
  return { template, layout, project, guide: g };
}

export async function describe(lib, subject, options = {}) {
  const { template, layout, project, guide } = await startingSheet(lib, subject, options);
  const category = subject.record?.category ?? subject.plan?.category ?? null;
  const dest = category ? destinationOf(category) : null;
  const standards = [
    'AGENTS.md', 'design/visual-spec.md', 'concept-art/engine/README.md', 'concept-art/studio/README.md',
    ...(subject.plan ? [subject.plan.markdown, subject.plan.json] : []),
    ...(category && PHYSICAL.has(category) ? ['asset-foundry/README.md', 'research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol'] : []),
  ].filter((p) => existsSync(join(REPO, p.split('#')[0])));
  const text = (id) => project.slots[id]?.text ?? template.slots.find((s) => s.id === id)?.default ?? '';
  const pageTitle = Object.fromEntries((template.pages ?? []).map((p) => [p.id, p.title]));
  return {
    subject: {
      plan: subject.plan ? { id: subject.plan.id, status: subject.plan.status, statusDate: subject.plan.statusDate, state: subject.planState?.label, markdown: subject.plan.markdown, json: subject.plan.json } : null,
      assignment: subject.assignment, title: subject.record?.title ?? subject.plan?.title ?? null, category, destination: dest ? DESTINATION_TEXT[dest] ?? dest : null,
      subjects: subject.record?.subjects ?? (subject.plan ? [subject.plan.code] : []), stage: subject.stage,
      hold: subject.hold ? { id: subject.hold.id, title: subject.hold.title } : null, waitsFor: subject.blockedBy,
    },
    family: { key: subject.family, title: CATALOG[subject.family]?.title, pages: (template.pages ?? []).map((p) => ({ id: p.id, title: p.title })), layers: template.layers,
      layoutControls: layout ? layoutControls(layout) : null },
    coverage: category && lib.coverage?.[category] ? lib.coverage[category] : null,
    standards,
    panels: template.slots.filter((s) => s.kind === 'image' && !s.contentFrom).map((s) => ({
      slot: s.id, page: s.page ?? null, pageTitle: pageTitle[s.page] ?? null, section: s.section ?? null, sectionTitle: text(`${s.page}.${s.section}.title`),
      label: text(`${s.id}.label`), sublabel: template.slots.some((x) => x.id === `${s.id}.sublabel`) ? text(`${s.id}.sublabel`) : null,
      role: s.role ?? 'art', required: !!s.required, sharedGround: !!s.baseline, shape: shape(s.box), box: s.box,
      minPixels: { width: Math.ceil(s.box.w * 3), height: Math.ceil(s.box.h * 3) },
    })),
    text: template.slots.filter((s) => s.kind === 'text' && !s.contentFrom && !/\.(label|sublabel)$/.test(s.id)).map((s) => ({
      slot: s.id, page: s.page ?? null, value: text(s.id), wrap: !!s.wrap, box: { w: s.box.w, h: s.box.h }, style: s.style,
      prompt: /^\[[\s\S]*\]$/.test(String(text(s.id)).trim()),
    })),
    swatches: template.slots.filter((s) => s.kind === 'swatch' && !s.contentFrom).map((s) => ({ slot: s.id, required: !!s.required, value: project.slots[s.id] ?? null, defaultName: s.default?.name ?? null })),
    guide: guide ? guideSummary(subject, template, project, guide) : null,
    palette: subject.plan?.palette ?? [],
    requirements: subject.plan ? requirementsFromPlan(subject.plan) : [],
  };
}

// The panel guide as the agent needs it: each panel's mode, purpose and subject, and the generation order.
function guideSummary(subject, template, project, g) {
  const plan = generationPlan(template, project);
  return {
    path: subject.plan.guide.path, sha256: subject.plan.guide.sha256, author: g.author ?? null, consistency: g.consistency ?? null,
    panels: Object.fromEntries(Object.entries(g.panels ?? {}).map(([id, p]) => [id, { mode: p.mode ?? 'generate', group: p.group ?? null, purpose: p.purpose ?? null, subject: p.subject ?? null, match: p.match ?? [] }])),
    order: plan.items.map((it) => ({ n: it.n, panels: it.ids, canvas: `${it.canvas.width}x${it.canvas.height}`, plate: it.kind === 'plate', after: it.after, sharpness: Math.round((Math.min(it.minScale, EXPORT_SCALE) / EXPORT_SCALE) * 100) })),
    notGenerated: plan.skipped, warnings: plan.warnings, open: openItems(g),
  };
}
