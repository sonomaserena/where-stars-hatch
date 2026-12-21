// Plan kit tests. Run: node --test concept-planner/plan-kit/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import {
  ROOT, PLANS, CONFIGS, parseArrangement, parsePalette, parseOpen, buildGuide, buildBrief, configFromGuide, registerPlan,
  jsonText, sheet, swatchSlotsOf, textSlotsOf, sha256,
} from '../lib.mjs';

const PLAN = `# X-01 — Test | Turnaround r01

### 4. Exact Studio arrangement — character-turnaround@1

**Page 1 — Identity**

- **Front** (generate; \`identity.turnaround.front\`): The figure facing us.
- **Plan** (supplied, wide; \`elevations.plan.floor-plan\`): A floor plan.
- **Ruler** (drawn ruler; \`identity.scale.ruler\`): Height marks.
- **Spring** (plate seasons; \`states.seasons.season-1\`): Spring cell.
- **Summer** (plate seasons; \`states.seasons.season-2\`): Summer cell.
- **Unused** (hidden; \`identity.details.detail-3\`): Not drawn.
- **Production notes** (\`variations.production-notes.text\`): Notes for the sheet.
- **Materials**: six swatches, §5.
- **Broken** (generate \`identity.oops\`): no semicolon.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Apricot | \`#d99156\` | The accepted sheet |
| Cream | \`#F4DFC0\` | Sampled |

## Open items

- Non-blocking: heights are estimates.
- Blocking: the reference is missing.
- A plain note.
`;

test('panel bullets: modes, wide, text fields, notes and unreadable lines', () => {
  const { panels, text, errors } = parseArrangement(PLAN);
  assert.deepEqual(panels.map((p) => [p.id, p.mode, p.arg]), [
    ['identity.turnaround.front', 'generate', null], ['elevations.plan.floor-plan', 'supplied', null], ['identity.scale.ruler', 'drawn', 'ruler'],
    ['states.seasons.season-1', 'plate', 'seasons'], ['states.seasons.season-2', 'plate', 'seasons'], ['identity.details.detail-3', 'hidden', null],
  ]);
  assert.equal(panels[0].label, 'Front');
  assert.equal(panels[0].subject, 'The figure facing us.');
  assert.deepEqual(text, [{ id: 'variations.production-notes.text', label: 'Production notes', text: 'Notes for the sheet.' }]);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Unreadable panel bullet: - \*\*Broken\*\*/);
});

test('a plan without the arrangement section is refused', () => {
  assert.match(parseArrangement('# Nothing here\n').errors[0], /no "Exact Studio arrangement"/);
});

test('palette table and open items', () => {
  assert.deepEqual(parsePalette(PLAN), [
    { name: 'Apricot', hex: '#D99156', valueSource: 'The accepted sheet' }, { name: 'Cream', hex: '#F4DFC0', valueSource: 'Sampled' },
  ]);
  assert.deepEqual(parseOpen(PLAN), ['heights are estimates.', { text: 'the reference is missing.', blocking: true }, 'A plain note.']);
});

test('guide: defaults, anchor match, per-panel overrides, groups, text and palette swatches', () => {
  const md = PLAN.replace(/^- \*\*Broken.*\n/m, '');
  const config = {
    plan: 'X-01-turnaround-r01', family: 'character-turnaround@1',
    defaults: { generate: { references: ['a', 'b'], exclude: 'Text.', match: 'identity.turnaround.front' }, supplied: { references: ['a'], exclude: 'Shading.' }, plate: { references: ['a'] } },
    panels: { 'elevations.plan.floor-plan': { references: ['b'], purpose: 'The plan' }, 'identity.scale.ruler': { from: null } },
    groups: { seasons: { subject: 'Four seasons in one picture.' } },
    consistency: 'Same figure.', references: [{ id: 'a', path: 'x.png', role: 'look', required: true }],
  };
  const { guide, errors } = buildGuide(md, config, { swatchSlots: ['m.swatch-1', 'm.swatch-2'] });
  assert.deepEqual(errors, []);
  assert.equal(guide.planSha256, sha256(Buffer.from(md)));
  const p = guide.panels;
  assert.deepEqual(p['identity.turnaround.front'], { mode: 'generate', label: 'Front', required: true, subject: 'The figure facing us.', purpose: 'Front', from: 'X-01-turnaround plan §4', references: ['a', 'b'], exclude: 'Text.' });
  assert.deepEqual(p['elevations.plan.floor-plan'].references, ['b']);
  assert.equal(p['elevations.plan.floor-plan'].purpose, 'The plan');
  assert.equal(p['elevations.plan.floor-plan'].match, undefined);
  assert.deepEqual(p['identity.scale.ruler'].drawn, { kind: 'ruler' });
  assert.equal('from' in p['identity.scale.ruler'], false, 'null overrides remove the field');
  assert.deepEqual(p['states.seasons.season-1'].match, undefined);
  assert.deepEqual(guide.groups, { seasons: { subject: 'Four seasons in one picture.', panels: ['states.seasons.season-1', 'states.seasons.season-2'] } });
  assert.deepEqual(p['identity.details.detail-3'], { mode: 'hidden', label: 'Unused', required: false, subject: 'Not drawn.', purpose: 'Unused', from: 'X-01-turnaround plan §4' });
  assert.equal(guide.text['variations.production-notes.text'], 'Notes for the sheet.');
  assert.deepEqual(guide.swatches['m.swatch-1'], { name: 'Apricot', hex: '#D99156', valueSource: 'The accepted sheet' });
  assert.equal(guide.open.length, 3);
});

test('guide: palette size must match the materials count, plate groups need a subject, text bullets must exist', () => {
  const { errors } = buildGuide(PLAN.replace(/^- \*\*Broken.*\n/m, ''), { plan: 'X-01-turnaround-r01', family: 'f@1' }, { swatchSlots: ['m.swatch-1'], textSlots: new Set() });
  assert.ok(errors.some((e) => /palette table has 2 colours; the sheet's materials count gives 1/.test(e)));
  assert.ok(errors.some((e) => /Group seasons needs a subject/.test(e)));
  assert.ok(errors.some((e) => /variations.production-notes.text is not a text field/.test(e)));
});

test('brief: fixed field order, identity from consistency, paths pinned to the commit', () => {
  const b = buildBrief({ consistency: 'Same figure.', brief: { title: 'T', code: 'X-01', revision: 1, category: 'people', references: ['a.md', { path: 'b.png', commit: 'f'.repeat(40) }], materials: 'm', scale: 's', states: 'st', clearances: 'c', variation: 'v', sourceStatus: 'ss' } }, 'e'.repeat(40));
  assert.deepEqual(Object.keys(b), ['code', 'revision', 'category', 'title', 'references', 'identity', 'materials', 'scale', 'states', 'clearances', 'variation', 'sourceStatus']);
  assert.equal(b.identity, 'Same figure.');
  assert.deepEqual(b.references, [{ path: 'a.md', commit: 'e'.repeat(40) }, { path: 'b.png', commit: 'f'.repeat(40) }]);
});

const REGISTER = `{
  "assignments": [
    {
      "id": "A-01-turnaround",
      "status": "unverified",
      "referencePaths": [
        "concept-art/a.png"
      ]
    },
    {
      "id": "B-02-study",
      "requirement": "required",
      "status": "unverified"
    },
    {
      "id": "C-03-study",
      "planPaths": [
        "concept-art/engine/plans/C-03-study-r01.md"
      ],
      "status": "unverified"
    }
  ]
}
`;

test('register: after referencePaths, after status, appended to an existing list, idempotent', () => {
  const paths = ['concept-art/engine/plans/A-01-turnaround-r01.md', 'concept-art/engine/plans/A-01-turnaround-r01.guide.json'];
  const a = registerPlan(REGISTER, 'A-01-turnaround', paths);
  assert.match(a, /"referencePaths": \[\n {8}"concept-art\/a.png"\n {6}\],\n {6}"planPaths": \[\n {8}"concept-art\/engine\/plans\/A-01-turnaround-r01.md",\n/);
  assert.deepEqual(JSON.parse(a).assignments[0].planPaths, paths);
  assert.equal(registerPlan(a, 'A-01-turnaround', paths), a);
  const b = registerPlan(REGISTER, 'B-02-study', ['p.md']);
  assert.deepEqual(Object.keys(JSON.parse(b).assignments[1]), ['id', 'requirement', 'status', 'planPaths']);
  const c = registerPlan(REGISTER, 'C-03-study', ['concept-art/engine/plans/C-03-study-r02.md']);
  assert.equal(JSON.parse(c).assignments[2].planPaths.length, 2);
  assert.throws(() => registerPlan(REGISTER, 'Z-99', ['p.md']), /No register entry Z-99/);
});

// Every committed guide whose plan uses panel bullets is rebuilt from its plan through configFromGuide, byte for
// byte. This is what proves one generator serves every family the plans use.
test('every bullet-format plan in the repository regenerates its committed guide exactly', async () => {
  const dir = path.join(ROOT, PLANS);
  let n = 0;
  const families = new Set();
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.guide.json'))) {
    const id = f.slice(0, -'.guide.json'.length);
    if (!existsSync(path.join(dir, `${id}.md`))) continue;
    const md = readFileSync(path.join(dir, `${id}.md`), 'utf8');
    if (!parseArrangement(md).panels.length) continue;
    const text = readFileSync(path.join(dir, f), 'utf8');
    const g = JSON.parse(text);
    const { template } = await sheet(g.family, g.layout ?? {});
    const { guide, errors } = buildGuide(md, configFromGuide(g, null, md), { swatchSlots: swatchSlotsOf(template), textSlots: textSlotsOf(template) });
    assert.deepEqual(errors, [], id);
    assert.equal(jsonText(guide), text, id);
    n++; families.add(g.family);
  }
  assert.ok(n >= 30, `only ${n} plans checked`);
  assert.ok(families.size >= 6, `only ${families.size} families`);
});

test('every saved config rebuilds its committed guide exactly', async () => {
  const dir = path.join(ROOT, CONFIGS);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const config = JSON.parse(readFileSync(path.join(dir, f), 'utf8'));
    const md = readFileSync(path.join(ROOT, PLANS, `${config.plan}.md`), 'utf8');
    const { template } = await sheet(config.family, config.layout ?? {});
    const { guide, errors } = buildGuide(md, config, { swatchSlots: swatchSlotsOf(template), textSlots: textSlotsOf(template) });
    assert.deepEqual(errors, [], f);
    assert.equal(jsonText(guide), readFileSync(path.join(ROOT, PLANS, `${config.plan}.guide.json`), 'utf8'), f);
  }
});
