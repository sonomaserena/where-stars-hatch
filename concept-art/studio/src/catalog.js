// Every template this Studio build can open, by id@revision. "layout" entries are compiled from a
// declarative layout plus the shared design tokens and the project's layout options; "template"
// entries are fixed, hand-placed templates (the M1 pilot). Paths are relative to the Studio folder.
import { compileLayout } from './layout.js';

export const TOKENS_PATH = 'design-system/tokens.json';

// scope: 'single' families document one subject; 'multi' families compare several subjects or states,
// so group and system assignments stay on them. group: which home-screen shelf lists the family.
const L = (id, title, scope, group) => ({ kind: 'layout', path: `templates/${id}.layout.json`, title, scope, group });
export const CATALOG = {
  'environment-tree@1': L('environment-tree', 'Tree species', 'single', 'Living things'),
  'ground-cover@1': L('ground-cover', 'Grass and ground cover', 'single', 'Living things'),
  'botanical-study@1': L('botanical-study', 'Botanical species', 'single', 'Living things'),
  'wildlife-study@1': L('wildlife-study', 'Wildlife anatomy and motion', 'single', 'Living things'),
  'character-turnaround@1': L('character-turnaround', 'Resident or companion', 'single', 'Characters'),
  'expression-sheet@1': L('expression-sheet', 'Expressions', 'single', 'Characters'),
  'wardrobe-fitting@1': L('wardrobe-fitting', 'Wardrobe on the wearer', 'single', 'Characters'),
  'object-turnaround@1': L('object-turnaround', 'Prop, furniture or natural object', 'single', 'Objects and places'),
  'architecture-documentation@1': L('architecture-documentation', 'Architecture and modular structure', 'single', 'Objects and places'),
  'overlay-comparison@1': L('overlay-comparison', 'Decor overlays', 'multi', 'Objects and places'),
  'surface-study@1': L('surface-study', 'Material, surface or terrain', 'multi', 'Surfaces, light and effects'),
  'atmosphere-phases@1': L('atmosphere-phases', 'Light, sky and atmosphere', 'multi', 'Surfaces, light and effects'),
  'effect-sequence@1': L('effect-sequence', 'Effect sequence', 'multi', 'Surfaces, light and effects'),
  'wordmark-identity@1': L('wordmark-identity', 'Wordmark, emblem and icons', 'single', '2D graphics and interface'),
  'layered-graphic@1': L('layered-graphic', 'Layered scene or responsive graphic', 'multi', '2D graphics and interface'),
  'interface-states@1': L('interface-states', 'Interface screens and states', 'multi', '2D graphics and interface'),
  'brand-identity@1': L('brand-identity', 'Brand identity: wordmark, emblem and icons', 'single', 'Experience design'),
  'illustration-master@1': L('illustration-master', 'Illustration master and studies', 'single', 'Experience design'),
  'component-library@1': L('component-library', 'Modular components and layers', 'multi', 'Experience design'),
  'responsive-screens@1': L('responsive-screens', 'Responsive screens, controls and flow', 'multi', 'Experience design'),
  'motion-storyboard@1': L('motion-storyboard', 'Motion studies and storyboard', 'multi', 'Experience design'),
  'collection-lineup@1': L('collection-lineup', 'Collection lineup', 'multi', 'Collections and systems'),
  'system-study@1': L('system-study', 'System, composition or comparison', 'multi', 'Collections and systems'),
  'tree-species@1': { kind: 'template', path: 'templates/tree-species-v1.json', title: 'Tree species, M1 pilot (fixed T01 layout)' },
};

// Which layout family composes each Concept Engine coverage category (coverage.json keys) by default.
export const CATEGORY_LAYOUTS = {
  tree: 'environment-tree@1', ground: 'ground-cover@1', botanical: 'botanical-study@1', wildlife: 'wildlife-study@1',
  people: 'character-turnaround@1', companion: 'character-turnaround@1', expression: 'expression-sheet@1', wardrobe: 'wardrobe-fitting@1',
  prop: 'object-turnaround@1', furniture: 'object-turnaround@1', natural: 'object-turnaround@1', food: 'object-turnaround@1',
  architecture: 'architecture-documentation@1', decor: 'overlay-comparison@1', material: 'surface-study@1', terrain: 'surface-study@1',
  lighting: 'atmosphere-phases@1', cosmos: 'atmosphere-phases@1', effect: 'effect-sequence@1',
  branding: 'layered-graphic@1', interface: 'interface-states@1',
};

// Sheet purposes whose subject calls for a different family than the category default (category:purpose).
export const PURPOSE_LAYOUTS = {
  'branding:wordmark': 'brand-identity@1', 'branding:emblem-icons': 'brand-identity@1', 'branding:bedroom-composition': 'illustration-master@1',
  'branding:modular-layers': 'component-library@1', 'branding:responsive-menu': 'responsive-screens@1', 'branding:atmosphere-transition': 'motion-storyboard@1',
  'interface:celestial-icons': 'wordmark-identity@1',
  'interface:guide-illustration': 'layered-graphic@1', 'wardrobe:collection': 'wardrobe-fitting@1', 'decor:overview': 'collection-lineup@1',
  'architecture:atmosphere': 'atmosphere-phases@1',
  'companion:egg-answers': 'motion-storyboard@1',
};

// The family for one register sheet assignment: an explicit purpose override; otherwise a group or system
// sheet on a single-subject category moves to the lineup or system family; otherwise the category default.
export function layoutForAssignment(a) {
  if (!a) return null;
  const explicit = PURPOSE_LAYOUTS[`${a.category}:${a.purpose}`];
  if (explicit) return { key: explicit, reason: `${a.purpose} sheets use this family` };
  const base = CATEGORY_LAYOUTS[a.category];
  if (!base) return null;
  if (CATALOG[base].scope === 'single' && a.approach === 'group') return { key: 'collection-lineup@1', reason: 'group sheet: several subjects at one scale' };
  if (CATALOG[base].scope === 'single' && a.approach === 'system') return { key: 'system-study@1', reason: 'system sheet: how the parts work together' };
  return { key: base, reason: `default family for ${a.category}` };
}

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
