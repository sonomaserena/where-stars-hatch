// Validate Studio templates and projects and verify repository sources by checksum.
// Usage: node concept-art/studio/validate.mjs [project.json ...]   (defaults to projects/*.json)
import { readFileSync, readdirSync } from 'node:fs';
import { validateTemplate, validateProject, sha256Hex } from './src/model.js';

const dir = new URL('./', import.meta.url);
const repo = new URL('../../', import.meta.url);
const templates = {};
let failed = 0;
for (const f of readdirSync(new URL('templates/', dir)).filter((f) => f.endsWith('.json'))) {
  const t = JSON.parse(readFileSync(new URL('templates/' + f, dir)));
  const errors = validateTemplate(t);
  templates[`${t.id}@${t.revision}`] = t;
  console.log(`${errors.length ? 'FAIL' : 'ok  '} template ${f}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
  failed += errors.length;
}
const projects = process.argv.slice(2).length ? process.argv.slice(2).map((p) => new URL(p, 'file://' + process.cwd() + '/'))
  : readdirSync(new URL('projects/', dir)).filter((f) => f.endsWith('.json')).map((f) => new URL('projects/' + f, dir));
for (const url of projects) {
  const p = JSON.parse(readFileSync(url));
  const t = templates[`${p.template?.id}@${p.template?.revision}`];
  const errors = t ? validateProject(p, t) : [`no template ${p.template?.id} r${p.template?.revision}`];
  for (const [id, s] of Object.entries(p.sources ?? {})) {
    const bytes = s.data ? Buffer.from(s.data.split(',')[1], 'base64') : s.path ? readFileSync(new URL(s.path, repo)) : null;
    if (bytes && (await sha256Hex(bytes)) !== s.sha256) errors.push(`source ${id}: checksum mismatch`);
  }
  console.log(`${errors.length ? 'FAIL' : 'ok  '} project ${url.pathname.split('/').pop()}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
  failed += errors.length;
}
process.exit(failed ? 1 : 0);
