// Experience Design families and the lettering exception (D-048): the six Where Wonder Sleeps sheets open on
// reusable 2D families, their guide requests describe every control, and only panels a family marks for lettering
// may carry exact plan text. Run: node --test concept-art/studio/test/experience-design.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveTemplate, layoutForAssignment, CATALOG } from '../src/catalog.js';
import { newProject } from '../src/model.js';
import { NO_TEXT, panelBrief } from '../src/production.js';
import { checkGuideShape, validatePanelGuide, applyPanelGuide, guideRequest, guideLayout, generationPlan, itemPrompt, letteringPlanText } from '../src/panel-guide.js';
import { assemblePackage } from '../src/generation.js';
import { buildLibrary } from '../tools/build-library.mjs';

const here = (p) => new URL(p, import.meta.url);
const load = async (p) => JSON.parse(readFileSync(here('../' + p)));
const library = buildLibrary();
const context = JSON.parse(readFileSync(here('../../engine/generation-context.json')));
const register = JSON.parse(readFileSync(here('../../../design/asset-register.json')));
const planFor = (a) => library.plans.find((p) => p.assignment === a && /approved/i.test(p.status)) ?? library.plans.find((p) => p.assignment === a);
const BRD = {
  'BRD-001-wordmark': 'brand-identity@1', 'BRD-001-emblem-icons': 'brand-identity@1', 'BRD-002-bedroom-composition': 'illustration-master@1',
  'BRD-002-modular-layers': 'component-library@1', 'BRD-003-responsive-menu': 'responsive-screens@1', 'BRD-002-atmosphere-transition': 'motion-storyboard@1',
};

test('each BRD sheet opens on its family and its guide request names lettering, optional parts and supplied work', async () => {
  for (const [a, key] of Object.entries(BRD)) {
    const asg = register.sheetAssignments.find((s) => s.id === a);
    assert.equal(layoutForAssignment(asg).key, key, a);
    const plan = planFor(a);
    assert.ok(plan, `${a} has a plan`);
    const [id, revision] = key.split('@');
    const { template, layout } = await resolveTemplate({ id, revision: +revision }, load);
    const req = guideRequest(template, layout, plan, { family: key });
    assert.match(req, new RegExp(`"family": "${key}"`), a);
    assert.match(req, /Use supplied for panels made outside image generation/, a);
    assert.match(req, /Optional sections \(hide with layout\.hiddenSections\)/, a);
    const lettered = template.slots.filter((s) => s.kind === 'image' && s.lettering);
    if (key === 'illustration-master@1' || key === 'component-library@1') assert.equal(lettered.length, 0, `${key} pictures stay unlettered`);
    else assert.ok(lettered.length && req.includes('lettering allowed') && req.includes('"lettering": ["exact text from the plan"]'), a);
  }
  const { template } = await resolveTemplate({ id: 'responsive-screens', revision: 1 }, load);
  for (const s of template.slots.filter((x) => x.section === 'state-a' && x.kind === 'image')) {
    const want = { 'phone-portrait': 9 / 16, 'phone-landscape': 16 / 9, 'tablet-portrait': 3 / 4, 'tablet-landscape': 4 / 3, desktop: 16 / 9 }[s.id.split('.').pop()];
    assert.ok(Math.abs(s.box.w / s.box.h / want - 1) < 0.01, `${s.id} keeps its screen's aspect at the default layout`);
  }
  assert.equal(CATALOG['wordmark-identity@1'].kind, 'layout', 'earlier 2D families stay available for existing sheets');
});

// A small, synthetic BRD-001 guide: the primary mark is generated with the plan's exact title, two variants are supplied
// and one icon is generated without lettering. Test data only; ChatGPT authors the real guide.
const plan = planFor('BRD-001-wordmark');
const synthetic = () => ({
  format: 'wsh-studio-panel-guide', version: 1, plan: plan.id, family: 'brand-identity@1', author: 'synthetic test',
  layout: { counts: { primary: 1, variants: 2, 'app-icons': 1 }, hiddenSections: ['studies', 'construction', 'lockups', 'clear-space', 'sizes', 'mask'], hiddenPages: ['more'] },
  panels: {
    'identity.primary.primary-1': { mode: 'generate', subject: 'The stacked title lettering on parchment.', lettering: ['Where Stars Hatch'], order: 1 },
    'identity.variants.variant-1': { mode: 'supplied', subject: 'Light version from the vector master.' },
    'identity.variants.variant-2': { mode: 'supplied', subject: 'Dark version from the vector master.' },
    'identity.app-icons.icon-1': { mode: 'generate', subject: 'A small star-and-egg mark with no words.' },
  },
});
async function prepare(g) {
  const { template, layout } = await resolveTemplate({ id: 'brand-identity', revision: 1 }, load, guideLayout(g));
  const project = applyPanelGuide(newProject({ id: 'brand-identity', revision: 1, options: guideLayout(g) }, { id: 'BRD-001-lettering-test' }), template, g, { plan, register: library.register, at: '2026-12-11T00:00:00Z' });
  return { template, layout, project };
}

test('lettering is allowed only on lettering panels, only as exact plan text, within limits', async () => {
  const g = synthetic();
  const { template, layout } = await prepare(g);
  const check = (x) => validatePanelGuide(x, { template, layout, plan, family: 'brand-identity@1' });
  assert.deepEqual(check(g).errors, []);
  const onIcon = synthetic(); onIcon.panels['identity.app-icons.icon-1'].lettering = ['Where Stars Hatch'];
  assert.match(check(onIcon).errors.join('\n'), /icon-1: this picture stays unlettered/);
  const invented = synthetic(); invented.panels['identity.primary.primary-1'].lettering = ['Where Stars Hatch Forever'];
  assert.match(check(invented).errors.join('\n'), /not in the approved plan word for word/);
  const wrongCase = synthetic(); wrongCase.panels['identity.primary.primary-1'].lettering = ['WHERE STARS HATCH FOREVER'];
  assert.match(check(wrongCase).errors.join('\n'), /not in the approved plan/);
  const supplied = synthetic(); supplied.panels['identity.variants.variant-1'].lettering = ['Where Stars Hatch'];
  assert.match(check(supplied).warnings.join('\n'), /variant-1: lettering is used only in generated and plate prompts/);
  const many = synthetic(); many.panels['identity.primary.primary-1'].lettering = Array(13).fill('Where Stars Hatch');
  assert.match(checkGuideShape(many).join('\n'), /13 entries; the limit is 12/);
  // The Studio fetches the plan's full Markdown only for a guide with lettering, and checks quotes against it too.
  let fetched = 0;
  const fetchText = async (path) => { fetched++; return readFileSync(here('../../../' + path), 'utf8'); };
  const plain = synthetic(); delete plain.panels['identity.primary.primary-1'].lettering;
  assert.equal(await letteringPlanText(plain, plan, fetchText), '');
  assert.equal(fetched, 0, 'no fetch for an unlettered guide');
  const md = await letteringPlanText(g, plan, fetchText);
  assert.ok(md.length > 1000 && fetched === 1);
  const phrase = md.split('\n').find((l) => l.startsWith('#') && !JSON.stringify(plan).includes(l.replace(/^#+\s*/, '').trim()))?.replace(/^#+\s*/, '').trim();
  if (phrase) {
    const fromMarkdown = synthetic(); fromMarkdown.panels['identity.primary.primary-1'].lettering = [phrase];
    assert.match(check(fromMarkdown).errors.join('\n'), /not in the approved plan/, 'the indexed entry alone lacks it');
    assert.deepEqual(validatePanelGuide(fromMarkdown, { template, layout, plan, family: 'brand-identity@1', planText: md }).errors, [], 'the full plan text has it');
  }
  assert.equal(await letteringPlanText(g, plan, async () => { throw Error('offline'); }), '', 'offline falls back to the indexed plan');
  const long = synthetic(); long.panels['identity.primary.primary-1'].lettering = ['x'.repeat(81), ''];
  assert.equal(checkGuideShape(long).filter((e) => /lettering\[\d\]/.test(e)).length, 2);
});

test('a lettered panel quotes its text exactly in every prompt route; other panels keep the no-text rule', async () => {
  const { template, project } = await prepare(synthetic());
  const items = generationPlan(template, project).items;
  const prompt = (sid) => itemPrompt(template, project, items.find((it) => it.ids.includes(sid)), { plan, register: library.register, context });
  const mark = prompt('identity.primary.primary-1');
  assert.match(mark, /Lettering: the picture contains exactly this text and nothing else: "Where Stars Hatch"\. Spell it exactly/);
  assert.ok(!mark.includes(NO_TEXT));
  assert.ok(prompt('identity.app-icons.icon-1').includes(NO_TEXT));
  for (const sb of ['sunburst']) assert.match(itemPrompt(template, project, items[0], { plan, register: library.register, context, provider: sb }), /"Where Stars Hatch"/);

  const pkg = (ids) => assemblePackage({ template, project, register: library.register, plan, context, target: { kind: 'panels', ids } });
  // One guided panel sends the guide's own prompt; several panels go through the sheet's panel list.
  const one = pkg(['identity.primary.primary-1']).sections.map((s) => s.text).join('\n');
  assert.match(one, /Lettering: the picture contains exactly this text and nothing else: "Where Stars Hatch"/);
  const two = pkg(['identity.primary.primary-1', 'identity.app-icons.icon-1']);
  const text = two.sections.map((s) => s.text).join('\n');
  assert.match(text, /Lettering, exactly: "Where Stars Hatch"\./);
  assert.match(text, /no text inside the picture except the exact lettering named above/);
  const icon = pkg(['identity.app-icons.icon-1']).sections.map((s) => s.text).join('\n');
  assert.ok(icon.includes(NO_TEXT) && !icon.includes('Where Stars Hatch"'));
  const both = two.sections.find((s) => s.id === 'avoid').text;
  assert.match(both, /the PRIMARY 1 picture contains exactly "Where Stars Hatch".*No other text/);

  const brief = panelBrief(template, project, ['identity.primary.primary-1'], { plan, register: library.register });
  assert.match(brief, /Lettering, exactly: "Where Stars Hatch"/);
  assert.ok(panelBrief(template, project, ['identity.app-icons.icon-1'], { plan, register: library.register }).includes(NO_TEXT));
});
