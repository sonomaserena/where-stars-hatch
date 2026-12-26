// Runs the game tests that belong to the files changed, and only those (AGENTS.md, "Proportionate automated testing").
// Claude Code runs it by itself when it's about to finish (.claude/settings.json). By hand, from anywhere in the repo:
//   node .claude/hooks/check-changes.mjs            what's uncommitted or not yet on origin/main
//   node .claude/hooks/check-changes.mjs --list     say which tests, without running them
// A conversation that changed nothing costs nothing, and the same work is never checked twice.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), game = join(root, 'game'), mode = process.argv[2];
const git = (...a) => { try { return execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).replace(/\n$/, ''); } catch { return ''; } };
const hook = mode === '--start' || mode === '--stop';
let input = {};
if (hook) try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { /* no input: carry on without a session */ }

// what this session started from, what it has already checked, and how often it has been sent back
const note = join(tmpdir(), `wsh-check-${String(input.session_id ?? 'none').replace(/[^\w-]/g, '')}.json`);
const load = () => { try { return JSON.parse(readFileSync(note, 'utf8')); } catch { return {}; } };
const save = s => writeFileSync(note, JSON.stringify(s));
if (mode === '--start') { const s = load(); if (!s.from) save({ ...s, from: git('rev-parse', 'HEAD') }); process.exit(0); }

const state = hook ? load() : {};
const lines = s => s.split('\0').filter(Boolean);
const changed = [...new Set([
  ...lines(git('diff', '--name-only', '-z', 'HEAD')),
  ...lines(git('ls-files', '--others', '--exclude-standard', '-z')),
  ...lines(git('diff', '--name-only', '-z', state.from || git('merge-base', 'HEAD', 'origin/main') || 'HEAD', 'HEAD')),
])].sort();

// a test belongs to a file when it is that file, imports it, or names it
const tests = readdirSync(join(game, 'test')).filter(f => f.endsWith('.test.js')).map(f => {
  const path = join(game, 'test', f), text = readFileSync(path, 'utf8');
  const imports = new Set([...text.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)].map(m => relative(root, resolve(dirname(path), m[1]))));
  return { f, text, uses: p => p === `game/test/${f}` || imports.has(p) || (!/^game\/src\//.test(p) && text.includes(basename(p))) || text.includes(p.replace(/^game\//, '')) };
});
const run = tests.filter(t => changed.some(t.uses)).map(t => `test/${t.f}`);
const scripts = changed.filter(p => /^game\/.*\.m?js$/.test(p) && existsSync(join(root, p)));
if (mode === '--list') { console.log(run.join('\n') || 'No game tests belong to these changes.'); process.exit(0); }
if (!run.length && !scripts.length) process.exit(0);

const hash = createHash('sha256');
for (const p of changed) { const at = join(root, p); hash.update(p); if (existsSync(at) && statSync(at).isFile()) hash.update(readFileSync(at)); }
const work = hash.digest('hex');
if (state.done === work) process.exit(0);

const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
const go = (cmd, args, timeout) => spawnSync(cmd, args, { cwd: game, encoding: 'utf8', timeout, env, maxBuffer: 1 << 26 });
const bad = [];
for (const p of scripts) { const r = go('node', ['--check', join(root, p)], 20000); if (r.status) bad.push(r.stderr.trim()); }
let slow = false;
if (!bad.length && run.length) {
  if (!existsSync(join(game, 'node_modules'))) { const r = go('npm', ['ci', '--no-audit', '--no-fund'], 90000); if (r.status !== 0) finish(`The game's packages wouldn't install, so its tests did not run:\n${(r.stderr ?? '').slice(-800)}`); }
  const r = go('node', ['--test', '--test-reporter=spec', ...run], 120000);
  if (r.error?.code === 'ETIMEDOUT') slow = true;
  else if (r.status !== 0) bad.push((r.stdout.split('failing tests:')[1] ?? r.stdout + r.stderr).trim().slice(0, 6000));
}

// tell the person, and let Claude stop
function finish(message) {
  if (hook) { save({ ...state, done: work, tries: 0 }); console.log(JSON.stringify({ systemMessage: message })); process.exit(0); }
  console.error(message); process.exit(1);
}
if (slow) finish(`The tests for these changes took over two minutes and were stopped, so they are unproven: ${run.join(', ')}`);
if (!bad.length) { if (hook) save({ ...state, done: work, tries: 0 }); else console.log(`Passed: ${[...run, ...scripts].join(', ')}`); process.exit(0); }
const tries = (state.tries ?? 0) + 1;
if (hook && tries > 3) finish('The game checks for this work are still failing after three attempts to fix them. Treat it as unfinished.');
if (hook) save({ ...state, tries });
console.error(`Not finished: the checks for what changed are failing.\n\n${bad.join('\n\n')}\n\nFix the cause, not the test. If it isn't yours or can't be fixed now, tell Serena plainly what is broken.`);
process.exit(hook ? 2 : 1);
