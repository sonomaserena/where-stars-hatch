// Birthplace search over the list built by tools/build-places.mjs (GeoNames, CC BY 4.0). It runs on the
// device: what the player types is never sent anywhere. The player always picks a result themselves,
// shown with its region and country; the game never swaps in a nearby place on its own.

export const PLACES_CREDIT = 'Places from GeoNames (geonames.org), CC BY 4.0';
export const fold = s => {
  s = String(s);
  // most names are plain ASCII, which only needs lower case and spaces tidied (fast for 240,000 names)
  if (!/[^\x20-\x7e]/.test(s)) return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
};

export function readPlaces(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), td = new TextDecoder();
  if (td.decode(u8.subarray(0, 4)) !== 'WSHP' || dv.getUint32(4, true) !== 1) throw new Error('not a place list');
  const hl = dv.getUint32(8, true), head = JSON.parse(td.decode(u8.subarray(12, 12 + hl)));
  const n = head.count;
  let o = 12 + hl;
  const col16 = signed => { const a = signed ? new Int16Array(n) : new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = u8[o + i] | (u8[o + n + i] << 8); o += 2 * n; return a; };
  const lat = col16(true), lon = col16(true), tz = col16(false);
  const pop = u8.slice(o, o + n); o += n;
  const nl = dv.getUint32(o, true); o += 4;
  const names = td.decode(u8.subarray(o, o + nl)).split('\n'); o += nl;
  const m = head.altCount, altRow = new Uint32Array(m);
  for (let i = 0; i < m; i++) altRow[i] = u8[o + i] | (u8[o + m + i] << 8) | (u8[o + 2 * m + i] << 16) | (u8[o + 3 * m + i] << 24);
  o += 4 * m;
  const al = dv.getUint32(o, true); o += 4;
  const altNames = m ? td.decode(u8.subarray(o, o + al)).split('\n') : [];
  // which country and region each row is in, from the runs
  const country = new Uint16Array(n), region = new Uint16Array(n);
  let r = 0;
  for (const [c, g, k] of head.runs) { country.fill(c, r, r + k); region.fill(g, r, r + k); r += k; }
  const folded = names.map(fold), altFolded = altNames.map(fold);
  const countryFold = head.countries.map(([code, name]) => [code.toLowerCase(), fold(name)]), regionFold = head.regions.map(fold);
  return { n, names, folded, lat, lon, tz, pop, country, region, altRow, altNames, altFolded, countryFold, regionFold, head };
}

// one place as the game keeps it in a birth record
export function placeAt(P, i, via) {
  const [code, cname] = P.head.countries[P.country[i]], region = P.head.regions[P.region[i]] || '';
  return { id: i, name: P.names[i], region, country: cname, countryCode: code, lat: P.lat[i] / 100, lon: P.lon[i] / 100, tz: P.head.tzs[P.tz[i]], ...(via ? { via } : {}) };
}
export const placeLabel = p => [p.name, p.region && p.region !== p.name ? p.region : '', p.country].filter(Boolean).join(', ');

// Search: names that start with what was typed, then names with a word that does; other spellings of
// larger places count too. Words after a comma narrow it by region or country ("Springfield, Illinois";
// "Paris, Texas"). Bigger places come first within each kind of match.
export function searchPlaces(P, query, limit = 12) {
  const parts = String(query).split(',').map(fold).filter(Boolean);
  if (!parts.length) return [];
  let [q, ...filters] = parts;
  let res = run(P, q, filters, limit);
  // "springfield illinois", without the comma: try the last words as a region or country
  if (!res.length && !filters.length && q.includes(' ')) {
    const w = q.split(' ');
    for (let k = w.length - 1; k >= 1 && !res.length; k--) res = run(P, w.slice(0, k).join(' '), [w.slice(k).join(' ')], limit);
  }
  return res;
}
function run(P, q, filters, limit) {
  const fits = i => filters.every(f => {
    const [code, cname] = P.countryFold[P.country[i]], rname = P.regionFold[P.region[i]];
    return cname.startsWith(f) || rname.startsWith(f) || code === f || (` ${cname}`).includes(' ' + f) || (` ${rname}`).includes(' ' + f);
  });
  const score = new Map();   // row -> [kind, via]
  const consider = (i, kind, via) => { const s = score.get(i); if ((!s || kind < s[0]) && fits(i)) score.set(i, [kind, via]); };
  const wq = ' ' + q;
  for (let i = 0; i < P.n; i++) {
    const f = P.folded[i];
    if (f.length < q.length) continue;
    if (f === q) consider(i, 0); else if (f.startsWith(q)) consider(i, 1); else if (q.length > 2 && (' ' + f).includes(wq)) consider(i, 3);
  }
  for (let j = 0; j < P.altFolded.length; j++) {
    const f = P.altFolded[j], i = P.altRow[j];
    if (f === q) consider(i, 0, P.altNames[j]); else if (f.startsWith(q)) consider(i, 2, P.altNames[j]);
  }
  return [...score].sort((a, b) => a[1][0] - b[1][0] || P.pop[b[0]] - P.pop[a[0]] || a[0] - b[0]).slice(0, limit)
    .map(([i, [, via]]) => placeAt(P, i, via));
}
