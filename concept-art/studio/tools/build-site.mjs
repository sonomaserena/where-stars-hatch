// Build the private hosted copy of the Studio (D-025) into concept-art/studio/dist-host.
// The hosted site mirrors repository paths so the app resolves artwork exactly as it does locally:
//   /concept-art/studio/...   the Studio app and its built-in Help and guide PDFs (no tests, tools or server)
//   /concept-art/<artwork>    only the registered artwork the library index lists, checksum-verified
//   /concept-art/engine/plans the plan text, brief JSON and panel guide the Plans view links to
// Nothing else from the repository is published. Usage: node tools/build-site.mjs
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(STUDIO, '..', '..');
const OUT = join(STUDIO, 'dist-host');
const APP_ITEMS = ['index.html', 'sw.js', 'manifest.webmanifest', 'src', 'fonts', 'icons', 'design-system', 'templates', 'library', 'projects', 'previews', 'guide'];

rmSync(OUT, { recursive: true, force: true });
const put = (repoPath, from = join(REPO, repoPath)) => { const to = join(OUT, repoPath); mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); };

// Build inputs the app never reads stay out of the hosted copy (dhash.json feeds the library index only).
// The guide's build tools and print sources make the PDFs; Help reads only the Markdown, screenshots and PDFs.
const BUILD_ONLY = new Set([join(STUDIO, 'library/thumbs/dhash.json'), join(STUDIO, 'guide/tools'), join(STUDIO, 'guide/print')]);
for (const item of APP_ITEMS) cpSync(join(STUDIO, item), join(OUT, 'concept-art/studio', item), { recursive: true, filter: (src) => !BUILD_ONLY.has(src) });

const lib = JSON.parse(readFileSync(join(STUDIO, 'library/index.json'), 'utf8'));
const files = new Map();
for (const a of lib.artwork) files.set(a.path, a.sha256);
for (const p of lib.plans) { files.set(p.markdown, null); files.set(p.json, null); if (p.guide) files.set(p.guide.path, null); }
files.set('concept-art/engine/generation-context.json', null); // the canonical generation context (M5)
for (const f of readdirSync(join(STUDIO, 'projects'))) {
  const proj = JSON.parse(readFileSync(join(STUDIO, 'projects', f), 'utf8'));
  for (const s of Object.values(proj.sources ?? {})) if (s.path) files.set(s.path, s.sha256);
}
let bytes = 0;
for (const [path, sha] of files) {
  if (!/^concept-art\//.test(path) || path.includes('..')) throw Error(`refusing to publish ${path}`);
  const src = join(REPO, path);
  const buf = readFileSync(src);
  if (sha && createHash('sha256').update(buf).digest('hex') !== sha) throw Error(`checksum mismatch: ${path}`);
  put(path); bytes += buf.length;
}
// The repository revision this build came from, recorded in every generation package and artwork record.
let commit = process.env.GITHUB_SHA ?? null;
if (!commit) { try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch { commit = null; } }
writeFileSync(join(OUT, 'concept-art/studio/build.json'), JSON.stringify({ commit, builtAt: new Date().toISOString() }) + '\n');
let count = 0, total = 0, largest = 0;
(function walk(d) { for (const e of readdirSync(d)) { const p = join(d, e); const s = statSync(p); if (s.isDirectory()) walk(p); else { count++; total += s.size; largest = Math.max(largest, s.size); } } })(OUT);
if (largest > 25 * 1024 * 1024) throw Error('a file exceeds the 25 MiB static asset limit');
console.log(`dist-host: ${count} files, ${(total / 1e6).toFixed(1)} MB (${files.size} repository files, ${(bytes / 1e6).toFixed(1)} MB); largest ${(largest / 1e6).toFixed(2)} MB`);
