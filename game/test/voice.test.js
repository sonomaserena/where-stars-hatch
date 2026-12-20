// The voice keeper (D-064): the hard rules of Celestial Storybook English, checked on every line of
// player-facing text. design/celestial-storybook-english.md is the source; this test only catches what a
// rule can catch (words kept out, exclamation marks, semicolons, British spelling, the Pocket Moon's
// missing contractions). Whether a line sounds like the game is still a writer's judgement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { HATCHLING, GROWTH } from '../src/core/content.js';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const sources = [...['core', 'app', 'platform'].flatMap(d => readdirSync(new URL('src/' + d, root)).filter(f => f.endsWith('.js')).map(f => `src/${d}/${f}`)), 'index.html'];

// Known exceptions, each with its reason. Remove an entry when its reason goes away.
const ALLOWED = [
  { file: 'src/core/hatching.js', text: 'It wiggled! Keep it warm…', why: 'the hatching is being rewritten as Kept for Best (4A.05); drafts go to the founder' },
  { file: 'src/app/main.js', text: 'strongest across both charts; star colours', why: 'the founder results card, a diagnostic' },
];

// prose in a source file: string literals in code, text and labels in HTML, with markup and code removed
function prose(file) {
  const src = read(file), out = [];
  const keep = raw => {
    const t = raw.replace(/\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
    const words = t.match(/[A-Za-z’']{2,}/g) || [];
    if (words.length < 3 || !/[a-z]{3,} [a-z]{2,}/.test(t)) return;
    if (/=>|===|&&|\|\||\(\)|\bpx\b|#[0-9a-f]{3}\b|^[.#\w-]+\s*\{|\bfunction\b|\bconst\b|\breturn\b/.test(t)) return;
    out.push(t);
  };
  if (file.endsWith('.html')) {
    const body = src.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    for (const m of body.matchAll(/>([^<>]+)</g)) keep(m[1]);
    for (const m of body.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"/g)) keep(m[1]);
  } else {
    for (const line of src.split('\n')) {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
      for (const m of line.replace(/\/\/ .*$/, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\\n]|\\.)*)`|"((?:[^"\\\n]|\\.)*)"/g)) keep(m[1] ?? m[2] ?? m[3]);
    }
  }
  return out;
}

const lines = sources.flatMap(file => prose(file).map(text => ({ file, text })))
  .filter(l => !ALLOWED.some(a => a.file === l.file && l.text.includes(a.text)));
const offenders = re => lines.filter(l => re.test(l.text)).map(l => `${l.file}: ${l.text}`);

test('there is enough text to check', () => {
  assert.ok(lines.length > 400, 'only ' + lines.length + ' lines found: has the extraction broken?');
});

test('words kept out (4A.12)', () => {
  const kept = /\b(magic\w*|enchant\w*|cozy|cosy|heartwarming|wholesome|adorable|soulmates?|destin(?:y|ed)|twin flame|karmic|compatib\w*|manifest\w*|vibes?|oops|uh-oh|awesome|yay|thou|thee|hark|limited time|don’t miss|daily|we missed you|don’t go)\b/i;
  assert.deepEqual(offenders(kept), []);
  // hurry is kept out only as pressure (A1): reassurance such as "there's no hurry" is welcome
  assert.deepEqual(lines.filter(l => /\bhurry\b/i.test(l.text) && !/\bno hurry\b/i.test(l.text)).map(l => l.text), []);
});

test('no exclamation marks outside resident dialogue (4A.13)', () => {
  // the residents in the game so far, the Angler and Mrs. Birdsong, use none either
  assert.deepEqual(offenders(/[A-Za-z’'.…]!(?=\s|$|[’”'])/), []);
});

test('no semicolons in player-facing text (4A.13)', () => {
  assert.deepEqual(offenders(/[a-z’,)];\s+[a-z]/i), []);
});

test('British spelling (4A.13)', () => {
  const american = /\b(colou?r(?<!colour)(?:s|ed|ing|ful)?|favorite\w*|behavior\w*|gray\w*|center\w*|toward|traveled|traveling|neighbor\w*|honor\w*|odor\w*|cozy|mom|gotten|realiz\w*|recogniz\w*|organiz\w*|apologiz\w*|catalog|program(?!me))\b/;
  assert.deepEqual(offenders(american), []);
});

test('the Pocket Moon never uses contractions (4A.09)', () => {
  const contraction = /\b\w+(n’t|’m|’re|’ve|’ll|’d)\b|\b(it|that|there|here|what|he|she|who|let)’s\b/i;
  assert.deepEqual([...HATCHLING.diary, ...GROWTH.diary].filter(l => contraction.test(l)), []);
});
