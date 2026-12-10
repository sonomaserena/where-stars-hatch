// Format a production brief. This command never sends references to a generator.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const catalog = JSON.parse(readFileSync(new URL('./coverage.json', import.meta.url)));
export function compile(brief) {
  const category = Object.hasOwn(catalog, brief.category) && catalog[brief.category];
  if (!category || !/^[A-Z]{1,8}-?[0-9]+[A-Z]?$/.test(brief.code) ||
      !Number.isSafeInteger(brief.revision) || brief.revision < 1) throw Error('Invalid category, asset code or revision');
  if (!Array.isArray(brief.references) || !brief.references.length ||
      !brief.references.every(ref => /^[0-9a-f]{40}$/.test(ref.commit) && typeof ref.path === 'string' &&
        /^[a-zA-Z0-9_./-]+$/.test(ref.path) && !ref.path.startsWith('/') && !ref.path.split('/').includes('..'))) throw Error('Pin each authorized source path and revision');
  const fields = ['title','identity','materials','scale','states','clearances','variation','sourceStatus'];
  for (const field of fields) if (typeof brief[field] !== 'string' || !brief[field].trim()) throw Error('Missing ' + field);
  return [brief.code + '-r' + String(brief.revision).padStart(2,'0') + ' · ' + brief.title,
    'Celestial Folkcraft. Retain approved proportions, textile grain, rounded silhouettes and quiet local light.',
    ...brief.references.map(r => r.path + '@' + r.commit), category.panels,
    ...fields.slice(1).map(k => k + ': ' + brief[k]),
    'Label every panel, separate mesh, map, glow and interactive parts; compare at Wander, Look Closer and Little Universe scale.'].join('\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(compile(JSON.parse(readFileSync(process.argv[2], 'utf8'))));
}
