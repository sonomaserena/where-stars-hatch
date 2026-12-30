// Focused game checks and independent tests for the verification harness itself.
// Manual: node .claude/hooks/check-changes.mjs [--list]
// Stop may end an incomplete session, but only actual passing results enter the pass cache.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cached, finishState, issue } from './check-results.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), game = join(root, 'game'), mode = process.argv[2];
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).replace(/\n$/, '');
const maybeGit = (...a) => { try { return git(...a); } catch { return ''; } };
const hook = mode === '--start' || mode === '--stop';
let input = {};
if (hook) try { input = JSON.parse(readFileSync(0, 'utf8')) ?? {}; } catch { /* no session: one check only, no retries/cache */ }
const key = createHash('sha256').update(root + '\0' + String(input.session_id || '')).digest('hex').slice(0, 32);
const note = hook && input.session_id ? join(tmpdir(), 'wsh-check-v2-' + key + '.json') : null;
const load = () => { if (note) try { return JSON.parse(readFileSync(note, 'utf8')); } catch {} return {}; };
const save = s => {
  if (!note) return;
  const temp = note + '.' + process.pid;
  try { writeFileSync(temp, JSON.stringify(s), { mode: 0o600 }); renameSync(temp, note); }
  catch { console.error('Could not save verification state; no cached evidence is available.'); }
};
const state = load();
const warn = message => console.log(JSON.stringify(mode === '--stop' ? { continue: false, stopReason: message, systemMessage: message } : { systemMessage: message }));
function report(outcome, work = null) {
  const label = outcome.status === 'failed' ? 'FAILED' : 'UNVERIFIED';
  const message = 'WSH verification ' + label + ': ' + outcome.message +
    '\nDo not claim these checks passed or mark this work complete. Record the unresolved check and exact retry command; retain passing evidence.';
  if (!hook) { console.error(message); process.exit(1); }
  if (!work) { warn(message); process.exit(0); }
  // Without a reliable session id the retry cap cannot be enforced, so permit a recorded stop.
  const { exit, next } = finishState(state, work, outcome, !!note);
  save(next);
  if (exit === 2) console.error(message + '\nFix the cause, not the test. If it cannot be fixed safely, report the blocker.');
  else warn(message + '\nAutomatic retries stopped; this is unfinished evidence, not success.');
  process.exit(exit);
}
if (mode === '--start') {
  try { if (!state.from) save({ from: git('rev-parse', 'HEAD') }); process.exit(0); }
  catch { report({ status: 'unverified', message: 'Session baseline could not be read from Git.' }); }
}

try {
  const lines = s => s.split('\0').filter(Boolean);
  const base = state.from || maybeGit('merge-base', 'HEAD', 'origin/main') || 'HEAD';
  const changed = [...new Set([
    ...lines(git('diff', '--name-only', '-z', 'HEAD')),
    ...lines(git('ls-files', '--others', '--exclude-standard', '-z')),
    ...lines(git('diff', '--name-only', '-z', base, 'HEAD')),
  ])].sort();

  // A test belongs to a file when it is that file, imports it, or names it.
  const tests = readdirSync(join(game, 'test')).filter(f => f.endsWith('.test.js')).map(f => {
    const path = join(game, 'test', f), text = readFileSync(path, 'utf8');
    const imports = new Set([...text.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)].map(m => relative(root, resolve(dirname(path), m[1]))));
    return { f, uses: p => p === 'game/test/' + f || imports.has(p) || (!/^game\/src\//.test(p) && text.includes(basename(p))) || text.includes(p.replace(/^game\//, '')) };
  });
  const run = tests.filter(t => changed.some(t.uses)).map(t => 'test/' + t.f);
  const scripts = changed.filter(p => /^game\/.*\.m?js$/.test(p) && existsSync(join(root, p)));
  const harness = changed.some(p => /^\.claude\/(?:hooks\/|settings\.json$)|^\.github\/workflows\/verify-harness\.yml$/.test(p));
  const checks = [...scripts, ...run.map(f => 'game/' + f), ...(harness ? ['.claude/hooks/check-changes.test.mjs'] : [])];
  if (mode === '--list') {
    console.log([...run, ...(harness ? ['.claude/hooks/check-changes.test.mjs'] : [])].join('\n') || 'No matching tests.');
    process.exit(0);
  }
  if (!checks.length) { if (!hook) console.log('No matching checks for these changes.'); process.exit(0); }

  const hash = createHash('sha256').update('verification-v2\0');
  for (const p of [...new Set([...changed, ...checks])].sort()) {
    const at = join(root, p);
    hash.update(p + '\0');
    if (existsSync(at) && statSync(at).isFile()) hash.update(readFileSync(at));
    hash.update('\0');
  }
  const work = hash.digest('hex'), previous = cached(state, work);
  if (previous?.status === 'passed') process.exit(0);
  if (previous) {
    warn('WSH verification ' + previous.status.toUpperCase() + ' (unchanged, not a pass): ' + previous.message +
      '\nNo automatic retry. Preserve the blocker and rerun the unresolved check manually when feasible.');
    process.exit(0);
  }

  // Keep the hook inside Claude's 240-second limit, even with installation and numerous syntax checks.
  const deadline = Date.now() + 210000;
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const go = (cmd, args, max, cwd = game) => {
    const left = deadline - Date.now();
    if (left <= 0) return { status: null, error: { code: 'ETIMEDOUT' } };
    return spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: Math.min(max, left), env, maxBuffer: 1 << 26 });
  };
  const checked = [];
  function verify(cmd, args, max, label, cwd = game) {
    const r = go(cmd, args, max, cwd), fault = issue(r, label);
    if (fault) {
      const detail = (r.stdout?.split('failing tests:')[1] ?? (r.stdout || '') + (r.stderr || '')).trim().slice(-4500);
      report({ ...fault, message: fault.message +
        (checked.length ? '\nAlready passed: ' + checked.join(', ') + '.' : '') +
        '\nRetry: ' + cmd + ' ' + args.map(a => JSON.stringify(a)).join(' ') + (cwd === game ? ' (from game/)' : ' (from repository root)') +
        (detail ? '\n' + detail : '') }, work);
    }
    checked.push(label);
  }
  // Run harness tests separately, without loading game dependencies.
  if (harness) verify(process.execPath, ['--test', '.claude/hooks/check-changes.test.mjs'], 30000, 'Harness tests', root);
  for (const p of scripts) verify(process.execPath, ['--check', join(root, p)], 20000, p);
  if (run.length) {
    if (!existsSync(join(game, 'node_modules'))) {
      const r = go('npm', ['ci', '--no-audit', '--no-fund'], 90000), fault = issue(r, 'Game dependency installation');
      if (fault) report({ status: 'unverified', message: fault.message + '\nTests did not run. Retry: cd game && npm ci --no-audit --no-fund && node --test ' + run.join(' ') + '\n' + (r.stderr || '').slice(-800) }, work);
    }
    verify(process.execPath, ['--test', '--test-reporter=spec', ...run], 120000, 'Focused game tests: ' + run.join(', '));
  }
  if (hook) save(finishState(state, work, { status: 'passed' }).next);
  else console.log('Passed: ' + checked.join('; '));
} catch (err) {
  report({ status: 'unverified', message: 'Check selection or execution stopped unexpectedly: ' + String(err.message).slice(0, 500) });
}
