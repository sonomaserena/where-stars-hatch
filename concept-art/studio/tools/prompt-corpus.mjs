#!/usr/bin/env node
// Prompt corpus: renders every prompt the Studio can produce, for every plan in the library, into one plain-text
// file for review. Each route is labelled with what the founder selects to get it. Nothing is sent anywhere.
// Usage: node tools/prompt-corpus.mjs [out.txt]
import { readFileSync, writeFileSync } from 'node:fs';
import { buildLibrary } from './build-library.mjs';
import { resolveTemplate, CATEGORY_LAYOUTS, layoutForAssignment } from '../src/catalog.js';
import { newProject } from '../src/model.js';
import { panels, inheritFromPlan, panelBrief } from '../src/production.js';
import { assemblePackage } from '../src/generation.js';
import { guideLayout, applyPanelGuide, generationPlan, itemPrompt, soloPanelPrompt, guideRequest } from '../src/panel-guide.js';

const here = (p) => new URL(p, import.meta.url);
const repo = (p) => new URL('../../../' + p, import.meta.url);
const load = async (p) => JSON.parse(readFileSync(here('../' + p)));
const context = JSON.parse(readFileSync(here('../../engine/generation-context.json')));
const library = buildLibrary();
const register = library.register;
const at = '2026-12-11T00:00:00Z';

export async function sheetFor(plan) {
  const a = register?.assignments.find((x) => x.id === plan.assignment);
  const family = (a ? layoutForAssignment(a)?.key : null) ?? CATEGORY_LAYOUTS[plan.category];
  if (!family) return null;
  const [id, rev] = family.split('@');
  const g = plan.guide?.guide ?? null;
  const ref = { id, revision: Number(rev), ...(g ? { options: guideLayout(g) } : {}) };
  const { template, layout } = await resolveTemplate(ref, load);
  let project = newProject(ref, { id: `${plan.id}-corpus`, asset: { code: '', title: '', category: '' } });
  project = g ? applyPanelGuide(project, template, g, { plan, register, at }) : inheritFromPlan(project, template, plan, register);
  return { template, layout, project, family, guide: g };
}

export async function corpus() {
  const out = [];
  const head = (s) => out.push('', '='.repeat(100), s, '='.repeat(100));
  const sub = (s, text) => out.push('', `--- ${s} ---`, text || '(empty)');
  for (const plan of library.plans) {
    const s = await sheetFor(plan);
    if (!s) { head(`${plan.id}: no Studio layout family`); continue; }
    const { template, layout, project, family, guide } = s;
    const md = plan.markdown ? readFileSync(repo(plan.markdown), 'utf8') : '';
    head(`${plan.id} · ${plan.category} · ${plan.status} · ${family} · ${guide ? 'panel guide' : 'no panel guide'}`);
    const ps = panels(template, project).filter((p) => p.status !== 'hidden' && p.role !== 'diagram');
    const refs = [{ key: 'r1', path: 'concept-art/ref.png', title: 'Example reference', role: `Named in the approved plan ${plan.id}`, kind: 'plan' }];
    const base = { template, project, register, plan, planMarkdown: md, context, references: refs, now: at };
    sub('Generate · For: The whole sheet', assemblePackage({ ...base, target: { kind: 'sheet' } }).prompt);
    const p0 = ps[0];
    if (p0) {
      sub(`Generate · For: Selected panel (${p0.label})`, assemblePackage({ ...base, target: { kind: 'panels', ids: [p0.id] } }).prompt);
      const sec = ps.filter((x) => x.section === p0.section && x.page === p0.page).map((x) => x.id);
      sub(`Generate · For: Its section (${p0.section}, ${sec.length} panels)`, assemblePackage({ ...base, target: { kind: 'panels', ids: sec } }).prompt);
      sub('Generate · Edit artwork', assemblePackage({ ...base, target: { kind: 'sheet' }, mode: 'edit', instruction: 'Warm the light slightly.' }).prompt);
      sub(`Review · Copy generation brief (${p0.label})`, panelBrief(template, project, [p0.id], { plan, register }));
    }
    if (guide) {
      const gp = generationPlan(template, project, { provider: 'chatgpt' });
      for (const it of gp.items) sub(`Artwork · ChatGPT picture ${it.n} (${it.labels.join(' + ')})`, itemPrompt(template, project, it, { plan, register, context, provider: 'chatgpt' }));
      const solo = soloPanelPrompt(template, project, gp.items[0].ids[0], { plan, register, context });
      if (solo) sub(`Generate · Selected panel (guided, Sunburst): ${solo.label}`, solo.prompt);
    } else {
      sub('Plans · Guide request (opening lines only)', guideRequest(template, layout, plan, { family, planText: '(plan text)' }).split('\n').slice(0, 6).join('\n'));
    }
  }
  return out.join('\n').trim() + '\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const text = await corpus();
  const file = process.argv[2] ?? 'prompt-corpus.txt';
  writeFileSync(file, text);
  console.log(`${file}: ${text.length.toLocaleString()} characters`);
}
