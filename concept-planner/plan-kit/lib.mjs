// Plan kit: the pieces for writing a Concept Engine plan's structured brief and panel guide from the plan itself.
// Pure functions first (parsing and building, tested in test/plan-kit.test.mjs), then thin loaders that reach
// the Studio's own modules. Nothing here approves, generates or spends; it only reads plans and writes JSON.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PLANS = 'concept-art/engine/plans';
export const STUDIO = 'concept-art/studio';
export const CONFIGS = 'concept-planner/plan-kit/configs';
const abs = (p) => path.join(ROOT, p);

// ---------- reading a plan ----------

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// The text of the section whose heading contains `title`, up to the next heading at the same level or higher.
export function sectionOf(md, title) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^#{2,4} /.test(l) && l.includes(title));
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+) /);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start + 1, end).join('\n');
}

// One panel bullet in "Exact Studio arrangement":
//   - **Label** (generate; `page.section.slot`): what the panel shows
// The parenthesis holds a mode, then optional words after a comma that the guide ignores (", wide"), then the
// slot id in backticks. Modes: generate, supplied, hidden, drawn ruler|none, plate GROUP. A bullet with only a
// backticked id and no mode, (`page.section.text`), fills a text field on the sheet instead of a picture.
export const BULLET = /^- \*\*(.+?)\*\* \((?:([a-z]+)(?: ([A-Za-z0-9_-]+))?(?:, [^;`]*)?; )?`([^`]+)`\):\s*(.+)$/;
const MODES = ['generate', 'supplied', 'hidden', 'drawn', 'plate'];

export function parseArrangement(md) {
  const sec = sectionOf(md, 'Exact Studio arrangement');
  if (sec === null) return { panels: [], text: [], errors: ['The plan has no "Exact Studio arrangement" section.'] };
  const panels = [], text = [], errors = [];
  for (const line of sec.split('\n')) {
    if (!line.startsWith('- **')) continue;
    const m = line.match(BULLET);
    if (!m) {
      if (/\(.*`[^`]+`.*\)/.test(line)) errors.push(`Unreadable panel bullet: ${line.slice(0, 100)}`);
      continue; // "- **Materials**: eight swatches" and similar notes
    }
    const [, label, mode, arg, id, body] = m;
    if (!mode) { text.push({ id, label, text: body.trim() }); continue; }
    if (!MODES.includes(mode)) { errors.push(`${id}: unknown mode "${mode}"`); continue; }
    if (mode === 'drawn' && !['ruler', 'none'].includes(arg)) errors.push(`${id}: drawn needs "ruler" or "none"`);
    if (mode === 'plate' && !arg) errors.push(`${id}: plate needs its group name, e.g. (plate seasons; \`...\`)`);
    if (panels.some((p) => p.id === id)) errors.push(`${id} appears twice`);
    panels.push({ id, label, mode, arg: arg ?? null, subject: body.trim() });
  }
  if (!panels.length && !errors.length) errors.push('No panel bullets found in "Exact Studio arrangement".');
  return { panels, text, errors };
}

// The palette table: | Name | `#RRGGBB` | Source |
export function parsePalette(md) {
  const sec = sectionOf(md, 'Palette');
  if (sec === null) return [];
  const out = [];
  for (const line of sec.split('\n')) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 2) continue;
    const hex = cells[1].replace(/`/g, '').toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(hex)) continue;
    out.push({ name: cells[0].replace(/\*\*/g, ''), hex, valueSource: (cells[2] ?? '').replace(/`/g, '') });
  }
  return out;
}

// "## Open items": "- Blocking: …" becomes a blocking item; "- Non-blocking: …" or plain bullets do not.
export function parseOpen(md) {
  const sec = sectionOf(md, 'Open items');
  if (sec === null) return [];
  return sec.split('\n').filter((l) => l.startsWith('- ')).map((l) => {
    const t = l.slice(2).trim();
    const b = t.match(/^Blocking:\s*(.+)$/i);
    if (b) return { text: b[1], blocking: true };
    return t.replace(/^Non-blocking:\s*/i, '');
  });
}

// ---------- building the guide ----------

// config: see configs/README.md. family: { template } compiled at the guide's layout (for swatch slot order).
export function buildGuide(md, config, { swatchSlots = [], textSlots = null } = {}) {
  const errors = [];
  const { panels: bullets, text: textBullets, errors: pe } = parseArrangement(md);
  errors.push(...pe);
  const d = config.defaults ?? {};
  const from = config.from ?? `${config.plan.replace(/-r\d+$/, '')} plan §4`;
  const panels = {}, groups = {};
  for (const b of bullets) {
    const base = d[b.mode] ?? {};
    const p = { mode: b.mode, label: b.label, required: b.mode !== 'hidden', subject: b.subject, purpose: b.label, from };
    if (b.mode === 'drawn') p.drawn = { kind: b.arg };
    if (b.mode === 'plate') {
      p.group = b.arg;
      (groups[b.arg] ??= { ...(config.groups?.[b.arg] ?? {}), panels: [] }).panels.push(b.id);
    }
    if (b.mode !== 'hidden') {
      if (base.references) p.references = [...base.references];
      if (base.exclude) p.exclude = base.exclude;
    }
    const anchor = base.match ?? null;
    if (anchor && b.id !== anchor) p.match = [anchor];
    Object.assign(p, config.panels?.[b.id] ?? {});
    for (const k of Object.keys(p)) if (p[k] === null) delete p[k];
    panels[b.id] = p;
  }
  for (const [id, gr] of Object.entries(groups)) if (!gr.subject) errors.push(`Group ${id} needs a subject in config.groups.${id}.`);

  const text = { ...(config.text ?? {}) };
  for (const t of textBullets) {
    if (textSlots && !textSlots.has(t.id)) errors.push(`Text bullet ${t.id} is not a text field on this sheet.`);
    if (text[t.id] === undefined) text[t.id] = t.text;
  }

  let swatches = config.swatches;
  if (swatches === undefined || swatches === 'palette') {
    const pal = parsePalette(md);
    if (pal.length !== swatchSlots.length) errors.push(`The palette table has ${pal.length} colours; the sheet's materials count gives ${swatchSlots.length} swatches. Make layout.counts.materials match the table.`);
    swatches = Object.fromEntries(pal.slice(0, swatchSlots.length).map((s, i) => [swatchSlots[i], s]));
  }

  const guide = {
    format: 'wsh-studio-panel-guide', version: 1, plan: config.plan, planSha256: sha256(Buffer.from(md, 'utf8')),
    family: config.family, author: config.author ?? 'Claude Code', layout: config.layout ?? {},
  };
  if (config.notes) guide.notes = config.notes;
  Object.assign(guide, { consistency: config.consistency, swatches, references: config.references ?? [], text, groups, panels });
  guide.open = config.open === undefined || config.open === 'plan' ? parseOpen(md) : config.open;
  if (config.order) guide.panels = Object.fromEntries(config.order.filter((k) => panels[k]).map((k) => [k, panels[k]]).concat(Object.entries(panels).filter(([k]) => !config.order.includes(k))));
  return { guide, errors };
}

// The structured brief. config.brief holds every field but references and identity; config.brief.references
// lists source paths, pinned here to the full commit of config.brief.sourceCommit.
export const BRIEF_ORDER = ['code', 'revision', 'category', 'title', 'references', 'identity', 'materials', 'scale', 'states', 'clearances', 'variation', 'sourceStatus'];
export function buildBrief(config, commit) {
  const b = config.brief;
  if (!b) return null;
  const all = { ...b, identity: b.identity ?? config.consistency, references: (b.references ?? []).map((p) => (typeof p === 'string' ? { path: p, commit } : p)) };
  return Object.fromEntries(BRIEF_ORDER.filter((k) => all[k] !== undefined).map((k) => [k, all[k]]));
}

// A config that reproduces an existing guide: for migrating old plans and for the round-trip test.
// With the plan's Markdown, labels and subjects that differ from the plan's bullets are kept as overrides.
export function configFromGuide(guide, brief = null, md = null) {
  const bullets = md ? Object.fromEntries(parseArrangement(md).panels.map((b) => [b.id, b])) : {};
  const panels = {};
  for (const [id, p] of Object.entries(guide.panels)) {
    const extra = {};
    for (const k of ['required', 'purpose', 'from', 'references', 'exclude', 'match', 'sublabel', 'order', 'note', 'lettering', 'drawn']) if (p[k] !== undefined) extra[k] = p[k];
    for (const k of ['label', 'subject']) {
      if (p[k] === undefined) extra[k] = null;
      else if (md && bullets[id]?.[k] !== p[k]) extra[k] = p[k];
    }
    panels[id] = extra;
  }
  const cfg = { plan: guide.plan, family: guide.family, author: guide.author, layout: guide.layout ?? {}, consistency: guide.consistency,
    references: guide.references ?? [], text: guide.text ?? {}, swatches: guide.swatches ?? {}, open: guide.open ?? [], panels, order: Object.keys(guide.panels) };
  if (guide.notes) cfg.notes = guide.notes;
  if (guide.groups && Object.keys(guide.groups).length) cfg.groups = Object.fromEntries(Object.entries(guide.groups).map(([k, g]) => [k, Object.fromEntries(Object.entries(g).filter(([f]) => f !== 'panels'))]));
  if (brief) cfg.brief = Object.fromEntries(Object.entries(brief).filter(([k]) => k !== 'identity' || brief.identity !== guide.consistency));
  return cfg;
}

// Byte layout the repository uses for plan JSON: two-space indent, raw UTF-8, final newline.
export const jsonText = (v) => JSON.stringify(v, null, 2) + '\n';

// ---------- the asset register ----------

// Adds planPaths to one sheet assignment in design/asset-register.json, keeping the file's own formatting:
// after referencePaths when the entry has them, otherwise after "status". An existing planPaths list gains the
// missing paths (a new revision sits beside the old). Returns the new text, or throws with the reason.
export function registerPlan(text, entryId, paths) {
  const at = text.indexOf(`"id": "${entryId}"`);
  if (at < 0) throw Error(`No register entry ${entryId}`);
  const open = text.lastIndexOf('{', at);
  let depth = 0, close = -1;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { i++; while (text[i] !== '"') { if (text[i] === '\\') i++; i++; } continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) { close = i; break; } }
  }
  let entry = text.slice(open, close + 1);
  const before = JSON.parse(entry);
  if (before.id !== entryId) throw Error(`Found ${before.id}, not ${entryId}`);
  const ind = entry.match(/\n(\s+)"id"/)[1];
  const list = (ps) => '[\n' + ps.map((p) => `${ind}  ${JSON.stringify(p)}`).join(',\n') + `\n${ind}]`;
  if (before.planPaths) {
    const add = paths.filter((p) => !before.planPaths.includes(p));
    if (!add.length) return text;
    entry = entry.replace(/"planPaths": \[[^\]]*\]/, `"planPaths": ${list([...before.planPaths, ...add])}`);
  } else {
    const ref = entry.match(/"referencePaths": \[[^\]]*\]/);
    const status = entry.match(/"status": "[^"]*"/);
    const anchor = ref ?? status;
    if (!anchor) throw Error(`${entryId} has neither referencePaths nor status to place planPaths after`);
    const end = anchor.index + anchor[0].length;
    entry = entry.slice(0, end) + `,\n${ind}"planPaths": ${list(paths)}` + entry.slice(end);
  }
  const after = JSON.parse(entry);
  const { planPaths, ...rest } = after;
  const { planPaths: _old, ...restBefore } = before;
  if (JSON.stringify(Object.entries(rest).sort()) !== JSON.stringify(Object.entries(restBefore).sort())) throw Error('Register edit changed more than planPaths');
  const out = text.slice(0, open) + entry + text.slice(close + 1);
  JSON.parse(out);
  return out;
}

// ---------- loaders that reach the Studio ----------

export const readText = (p) => readFileSync(abs(p), 'utf8');
export const readJson = (p) => JSON.parse(readText(p));
// The full commit for a revision. A shallow clone may lack older commits: a full 40-character id is then taken
// as given, and a short one is refused with the fix (fetch deeper, or write the full id).
export function gitCommit(rev) {
  try { return execFileSync('git', ['rev-parse', '--verify', '--quiet', `${rev}^{commit}`], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch {
    if (/^[0-9a-f]{40}$/.test(rev)) return rev;
    throw Error(`Commit ${rev} is not in this clone. Run \`git fetch --depth=500 origin main\` or give the full 40-character id.`);
  }
}
export const hasCommit = (sha) => { try { execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { cwd: ROOT, stdio: 'ignore' }); return true; } catch { return false; } };

export async function studio() {
  const s = (p) => import(abs(`${STUDIO}/${p}`));
  const [catalog, layoutMod, guideMod, model, library] = await Promise.all([s('src/catalog.js'), s('src/layout.js'), s('src/panel-guide.js'), s('src/model.js'), s('tools/build-library.mjs')]);
  return { ...catalog, ...layoutMod, ...guideMod, ...model, ...library };
}

// The compiled sheet for a family key like "character-turnaround@1" at the given layout options.
export async function sheet(familyKey, options = {}) {
  const S = await studio();
  const [id, rev] = familyKey.split('@');
  const load = async (p) => JSON.parse(readFileSync(abs(`${STUDIO}/${p}`), 'utf8'));
  const { template, layout } = await S.resolveTemplate({ id, revision: Number(rev) }, load, options);
  return { S, template, layout, ref: { id, revision: Number(rev) } };
}

export const swatchSlotsOf = (template) => template.slots.filter((s) => s.kind === 'swatch' && !s.contentFrom).map((s) => s.id);
export const textSlotsOf = (template) => new Set(template.slots.filter((s) => s.kind === 'text' && !s.contentFrom).map((s) => s.id));
