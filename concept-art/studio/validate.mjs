// Validate Studio templates and projects and verify repository sources by checksum.
// Usage: node concept-art/studio/validate.mjs [project.json ...]   (defaults to projects/*.json)
import { readFileSync, readdirSync } from 'node:fs';
import { validateTemplate, validateProject, sha256Hex } from './src/model.js';
import { CATALOG, resolveTemplate } from './src/catalog.js';

const dir = new URL('./', import.meta.url);
const repo = new URL('../../', import.meta.url);
const templates = {};
let failed = 0;
const load = (p) => JSON.parse(readFileSync(new URL(p, dir)));
for (const key of Object.keys(CATALOG)) {
  const [id, rev] = key.split('@');
  let errors;
  try { const { template } = await resolveTemplate({ id, revision: Number(rev) }, load); templates[key] = template; errors = validateTemplate(template); }
  catch (e) { errors = [e.message]; }
  console.log(`${errors.length ? 'FAIL' : 'ok  '} template ${key} (${CATALOG[key].path})${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
  failed += errors.length;
}
const projects = process.argv.slice(2).length ? process.argv.slice(2).map((p) => new URL(p, 'file://' + process.cwd() + '/'))
  : readdirSync(new URL('projects/', dir)).filter((f) => f.endsWith('.json')).map((f) => new URL('projects/' + f, dir));
for (const url of projects) {
  const p = JSON.parse(readFileSync(url));
  const key = `${p.template?.id}@${p.template?.revision}`;
  const t = p.template?.options && CATALOG[key]?.kind === 'layout' ? (await resolveTemplate(p.template, load)).template : templates[key];
  const errors = t ? validateProject(p, t) : [`no template ${p.template?.id} r${p.template?.revision}`];
  for (const [id, s] of Object.entries(p.sources ?? {})) {
    const bytes = s.data ? Buffer.from(s.data.split(',')[1], 'base64') : s.path ? readFileSync(new URL(s.path, repo)) : null;
    if (bytes && (await sha256Hex(bytes)) !== s.sha256) errors.push(`source ${id}: checksum mismatch`);
  }
  console.log(`${errors.length ? 'FAIL' : 'ok  '} project ${url.pathname.split('/').pop()}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
  failed += errors.length;
}
process.exit(failed ? 1 : 0);
