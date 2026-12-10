// Every template this Studio build can open, by id@revision. "layout" entries are compiled from a
// declarative layout plus the shared design tokens and the project's layout options; "template"
// entries are fixed, hand-placed templates (the M1 pilot). Paths are relative to the Studio folder.
import { compileLayout } from './layout.js';

export const TOKENS_PATH = 'design-system/tokens.json';

export const CATALOG = {
  'environment-tree@1': { kind: 'layout', path: 'templates/environment-tree.layout.json', title: 'Tree species' },
  'ground-cover@1': { kind: 'layout', path: 'templates/ground-cover.layout.json', title: 'Grass and ground cover' },
  'character-turnaround@1': { kind: 'layout', path: 'templates/character-turnaround.layout.json', title: 'Resident or companion' },
  'object-turnaround@1': { kind: 'layout', path: 'templates/object-turnaround.layout.json', title: 'Prop, furniture or natural object' },
  'tree-species@1': { kind: 'template', path: 'templates/tree-species-v1.json', title: 'Tree species, M1 pilot (fixed T01 layout)' },
};

// Which layout family composes each Concept Engine coverage category (coverage.json keys). A category
// missing here has no suitable family yet; the production validation reports it rather than forcing one.
export const CATEGORY_LAYOUTS = {
  tree: 'environment-tree@1', ground: 'ground-cover@1', people: 'character-turnaround@1', companion: 'character-turnaround@1',
  prop: 'object-turnaround@1', furniture: 'object-turnaround@1', natural: 'object-turnaround@1', food: 'object-turnaround@1',
};

export const layoutEntries = () => Object.entries(CATALOG).filter(([, e]) => e.kind === 'layout').map(([key, e]) => ({ key, ...e }));

// load(path) returns parsed JSON for a path relative to the Studio folder.
// Returns { template, layout, tokens }; layout and tokens are null for fixed templates.
export async function resolveTemplate(ref, load, options = ref.options ?? {}) {
  const entry = CATALOG[`${ref.id}@${ref.revision}`];
  if (!entry) throw Error(`No template ${ref.id} r${ref.revision} in this Studio build`);
  if (entry.kind === 'template') return { template: await load(entry.path), layout: null, tokens: null };
  const [layout, tokens] = await Promise.all([load(entry.path), load(TOKENS_PATH)]);
  if (layout.id !== ref.id || layout.revision !== ref.revision) throw Error(`${entry.path} is not ${ref.id} r${ref.revision}`);
  if (layout.tokens !== tokens.revision) throw Error(`${ref.id} r${ref.revision} needs design tokens r${layout.tokens}; found r${tokens.revision}`);
  return { template: compileLayout(layout, tokens, options), layout, tokens };
}
