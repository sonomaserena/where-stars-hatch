// Builds the birthplace list the game searches on the device, from GeoNames (CC BY 4.0, www.geonames.org).
//
//   node tools/build-places.mjs <folder with cities500.txt, admin1CodesASCII.txt, countryInfo.txt>
//
// Writes ../assets/places/places.bin and places.json (counts and the source files' SHA-256). No player
// data is involved: this is a static list of populated places that travels inside the page, so typing a
// birthplace never sends anything anywhere.
//
// Layout (little-endian): 'WSHP', u32 format, u32 header length, header JSON, then columns for every
// place, each split into byte planes (low bytes, then high bytes), which gzip compresses much better:
// latitude and longitude in hundredths of a degree (int16, about a kilometre), time zone index (uint16),
// population as 8·log2(1+pop) (uint8), names joined by '\n' (u32 length + UTF-8), then other spellings of
// larger places: row indices (uint32) and the spellings joined by '\n'.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
if (!src) throw new Error('give the folder holding the GeoNames files');
const read = f => readFileSync(join(src, f));
const sha = b => createHash('sha256').update(b).digest('hex');
const files = ['cities500.txt', 'admin1CodesASCII.txt', 'countryInfo.txt'];
const sums = Object.fromEntries(files.map(f => [f, sha(read(f))]));

const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const ALT_MIN_POP = 100000;   // other spellings (Cologne for Köln) for places this size and larger

const regions = new Map();
for (const line of read('admin1CodesASCII.txt').toString('utf8').split('\n')) { const f = line.split('\t'); if (f.length > 1) regions.set(f[0], f[1]); }
const countries = new Map();
for (const line of read('countryInfo.txt').toString('utf8').split('\n')) { if (!line || line[0] === '#') continue; const f = line.split('\t'); countries.set(f[0], f[4]); }

let rows = [];
for (const line of read('cities500.txt').toString('utf8').split('\n')) {
  const f = line.split('\t');
  if (f.length < 19 || f[6] !== 'P' || !f[17] || !f[1]) continue;
  const lat = +f[4], lon = +f[5];
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
  rows.push({ name: f[1], ascii: f[2], alts: f[3], lat, lon, cc: f[8], a1: f[10], pop: +f[14] || 0, tz: f[17] });
}
rows.sort((a, b) => a.cc < b.cc ? -1 : a.cc > b.cc ? 1 : a.a1 < b.a1 ? -1 : a.a1 > b.a1 ? 1 : b.pop - a.pop || (a.name < b.name ? -1 : 1));

const tzs = [...new Set(rows.map(r => r.tz))].sort(), tzi = new Map(tzs.map((t, i) => [t, i]));
const ccList = [...new Set(rows.map(r => r.cc))], cci = new Map(ccList.map((c, i) => [c, i]));
const regionNames = [], regionIdx = new Map(), runs = [];
for (const r of rows) {
  const key = r.cc + '.' + r.a1;
  if (!regionIdx.has(key)) { regionIdx.set(key, regionNames.length); regionNames.push(regions.get(key) || ''); }
  const last = runs.at(-1), ri = regionIdx.get(key);
  if (last && last[0] === cci.get(r.cc) && last[1] === ri) last[2]++; else runs.push([cci.get(r.cc), ri, 1]);
}
const n = rows.length;
const planes16 = values => { const b = Buffer.alloc(n * 2); values.forEach((v, i) => { const u = v & 0xffff; b[i] = u & 255; b[n + i] = u >> 8; }); return b; };
const lat = planes16(rows.map(r => Math.round(r.lat * 100)));
const lon = planes16(rows.map(r => Math.round(r.lon * 100)));
const tz = planes16(rows.map(r => tzi.get(r.tz)));
const pop = Buffer.from(rows.map(r => Math.min(255, Math.round(8 * Math.log2(1 + r.pop)))));
const names = Buffer.from(rows.map(r => r.name.replace(/\n/g, ' ')).join('\n'), 'utf8');
const altRows = [], altText = [];
rows.forEach((r, i) => {
  if (r.pop < ALT_MIN_POP) return;
  const seen = new Set([fold(r.name), fold(r.ascii)]);
  for (const a of r.alts.split(',')) {
    const f = fold(a);
    if (!f || seen.has(f) || a.length > 40 || ![...a].every(c => c.codePointAt(0) < 0x250)) continue;   // Latin-script spellings
    seen.add(f); altRows.push(i); altText.push(a);
  }
});
const altIdx = Buffer.alloc(altRows.length * 4); { const m = altRows.length; altRows.forEach((v, i) => { for (let k = 0; k < 4; k++) altIdx[k * m + i] = (v >>> (8 * k)) & 255; }); }
const alts = Buffer.from(altText.join('\n'), 'utf8');

const header = Buffer.from(JSON.stringify({
  count: n, altCount: altRows.length, countries: ccList.map(c => [c, countries.get(c) || c]), regions: regionNames, tzs, runs,
  source: 'GeoNames cities500, admin1CodesASCII, countryInfo', license: 'CC BY 4.0, GeoNames (www.geonames.org)',
}), 'utf8');
const u32 = x => { const b = Buffer.alloc(4); b.writeUInt32LE(x); return b; };
const out = Buffer.concat([Buffer.from('WSHP'), u32(1), u32(header.length), header, lat, lon, tz, pop, u32(names.length), names, altIdx, u32(alts.length), alts]);
const dir = new URL('../../assets/places/', import.meta.url).pathname;
mkdirSync(dir, { recursive: true });
writeFileSync(dir + 'places.bin', out);
const meta = { file: 'places.bin', bytes: out.length, sha256: sha(out), places: n, otherSpellings: altRows.length, countries: ccList.length, timeZones: tzs.length,
  source: { url: 'https://download.geonames.org/export/dump/', files: sums, downloaded: process.env.GEONAMES_DATE || null },
  license: 'Creative Commons Attribution 4.0 (CC BY 4.0). Credit: GeoNames, www.geonames.org. Shown in the game beside the birthplace search.' };
writeFileSync(dir + 'places.json', JSON.stringify(meta, null, 1) + '\n');
console.log(meta);
