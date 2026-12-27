// The page asks the model for these pieces by name. node check.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { FACES, SMALL, POSES, weights } from './faces.js';
const raw = fs.readFileSync(new URL('../../felt-juniper/juniper.glb', import.meta.url)), g = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12))), shapes = n => new Set(g.meshes.find(m => m.name === n)?.extras?.targetNames);
for (const [n, list] of Object.entries({ Smile: ['wide', 'small', 'frown', 'smirk'], Mouth: ['open', 'grin', 'oh'], Tongue: ['grin'], 'Eye.L': ['blink', 'laugh', 'mend', 'rest', 'side', 'up'], 'Eye.R': ['blink', 'laugh', 'mend', 'rest', 'side', 'up'], 'Glint.R': ['rest', 'side', 'up'], 'Brow.L': ['up', 'down', 'worry', 'flat'], 'Brow thread.R': ['up', 'down', 'worry', 'flat'], 'Lid.L': ['mend'] })) for (const k of list) assert.ok(shapes(n).has(k), `${n} can't ${k}`);
const clips = new Set(g.animations.map(a => a.name)); for (const [n, p] of Object.entries(POSES)) assert.ok(clips.has(p.clip), n);
const nodes = new Set(g.nodes.map(n => n.name)); for (const n of ['Grip.L', 'Grip.R', 'Thumb.L', 'Thumb.R', 'Index.L', 'IndexTip.L', 'Pinky.R', 'Curl.L', 'Curl.R', 'Freckles']) assert.ok(nodes.has(n), n);
assert.equal(Object.keys(FACES).length, 7); assert.equal(Object.keys(SMALL).length, 5);
const known = new Set([...Object.keys(weights()), 'up', 'drop', 'worry', 'flat']); for (const f of [...Object.values(FACES), ...Object.values(SMALL), ...Object.values(POSES).map(p => p.face || {})]) for (const k in f) assert.ok(known.has(k), k);
assert.ok(raw.length < 6e6, 'too heavy for a phone'); console.log('Juniper has every piece the page asks for.');
