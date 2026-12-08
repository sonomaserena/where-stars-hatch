// The chart engine against an independent reference, the time zone handling, and the birthplace list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { natal, synastry, houseOf, overlays, degText, orbText, signOf, PLANETS, CHART_VERSION } from '../src/core/chart.js';
import { candidates, resolve, afterGap, birthProblems, dateProblem, offsetLabel } from '../src/core/birth.js';
import { readPlaces, searchPlaces, placeLabel } from '../src/core/places.js';

const ref = JSON.parse(readFileSync(new URL('./fixtures/chart-reference.json', import.meta.url)));
const birthOf = b => ({ name: 'Test', date: b.date, time: b.time, place: { lat: b.lat, lon: b.lon, tz: b.tz } });
const arcsec = (a, b) => Math.abs(((a - b + 540) % 360) - 180) * 3600;

test('planets, rising sign and Midheaven agree with JPL DE440s (Skyfield) to within 30 arcseconds', () => {
  assert.equal(ref.births.length, 8);
  for (const b of ref.births) {
    const c = natal(birthOf(b));
    assert.equal(c.utc.slice(0, 16), b.utc.slice(0, 16), b.label + ': local time to UTC');
    for (const [k, v] of Object.entries(b.lonDeg)) assert.ok(arcsec(c.lon[k], v) < 30, `${b.label} ${k}: ${c.lon[k]} vs ${v}`);
    assert.equal(c.version, CHART_VERSION);
  }
});

test('local birth times go through the birthplace’s own zone history', () => {
  // British Summer Time, and Britain's year-round BST of 1968–71
  assert.equal(resolve({ date: '1987-07-01', time: '12:00', place: { tz: 'Europe/London' } }).utc, '1987-07-01T11:00:00.000Z');
  assert.equal(resolve({ date: '1970-01-15', time: '12:00', place: { tz: 'Europe/London' } }).utc, '1970-01-15T11:00:00.000Z');
  // India's half hour, Nepal's quarter hour
  assert.equal(resolve({ date: '2001-08-30', time: '14:05', place: { tz: 'Asia/Kolkata' } }).utc, '2001-08-30T08:35:00.000Z');
  assert.equal(offsetLabel(resolve({ date: '2001-08-30', time: '14:05', place: { tz: 'Asia/Kathmandu' } }).offset), 'UTC+05:45');
  // Samoa skipped 30 December 2011 entirely
  assert.equal(candidates('2011-12-30', '12:00', 'Pacific/Apia').length, 0);
});

test('a clock time that happened twice, or never, is put to the player', () => {
  const twice = candidates('2021-11-07', '01:30', 'America/New_York');
  assert.equal(twice.length, 2);
  assert.deepEqual(twice.map(c => offsetLabel(c.offset)), ['UTC−04:00', 'UTC−05:00']);
  assert.equal(resolve({ date: '2021-11-07', time: '01:30', place: { tz: 'America/New_York' } }, 1).utc, '2021-11-07T06:30:00.000Z');
  assert.equal(candidates('2021-03-14', '02:30', 'America/New_York').length, 0);
  assert.equal(afterGap('2021-03-14', '02:30', 'America/New_York'), '03:30');
  assert.equal(candidates('2021-03-14', '03:30', 'America/New_York').length, 1);
});

test('the form’s checks speak plainly', () => {
  assert.equal(dateProblem('1899-12-31'), 'The game’s sky goes back to 1900.');
  assert.equal(dateProblem('2021-02-30'), 'That date doesn’t exist.');
  assert.equal(dateProblem('2099-01-01', new Date('2026-12-08')), 'That date hasn’t happened yet.');
  assert.deepEqual(birthProblems({ name: ' ', date: '1990-01-01', time: null, place: null }), ['Add a name (a nickname is fine).', 'Choose a birthplace from the list.']);
  assert.deepEqual(birthProblems({ name: 'A', date: '1990-01-01', time: null, place: { lat: 1, lon: 1, tz: 'Europe/Paris' } }), []);
});

test('without a birth time: no angles or houses, a noon chart, and the Moon marked where the day leaves it open', () => {
  const place = { lat: 43.71, lon: -79.42, tz: 'America/Toronto' };
  const c = natal({ name: 'R', date: '1990-10-09', time: null, place });
  assert.equal(c.timeKnown, false);
  assert.equal(c.lon.asc, undefined);
  assert.equal(houseOf(c, c.lon.sun), null);
  assert.equal(c.utc, '1990-10-09T16:00:00.000Z');
  // find a day when the Moon changes sign, and check it is marked uncertain
  let marked = 0;
  for (let d = 1; d <= 28; d++) {
    const x = natal({ name: 'R', date: '2000-02-' + String(d).padStart(2, '0'), time: null, place });
    if (x.uncertain.moon) { marked++; assert.notEqual(x.uncertain.moon[0], x.uncertain.moon[1]); }
  }
  assert.ok(marked >= 9 && marked <= 14, 'the Moon changes sign on roughly every other or third day: ' + marked);
  const known = natal({ name: 'W', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } });
  const asp = synastry(known, c);
  assert.ok(asp.length > 3);
  assert.ok(asp.filter(x => x.b === 'moon').every(x => x.timeDependent));
  assert.ok(asp.filter(x => x.b !== 'moon').every(x => !x.timeDependent));
  assert.ok(!asp.some(x => x.a === 'asc' && x.b === 'asc'));
});

test('synastry finds the aspects, strongest first, and whole-sign houses work', () => {
  const A = natal(birthOf(ref.births[0])), B = natal(birthOf(ref.births[1]));
  const asp = synastry(A, B);
  for (let i = 1; i < asp.length; i++) assert.ok(asp[i - 1].strength >= asp[i].strength);
  for (const x of asp) {
    const sep = Math.abs(((A.lon[x.a] - B.lon[x.b] + 540) % 360) - 180);
    assert.ok(Math.abs(Math.abs(sep - x.angle) - x.orb) < 1e-3);
    assert.ok(!(['uranus', 'neptune', 'pluto'].includes(x.a) && ['uranus', 'neptune', 'pluto'].includes(x.b)));
  }
  assert.equal(houseOf(A, A.lon.asc), 1);
  assert.equal(houseOf(A, A.lon.asc + 30), 2);
  assert.equal(overlays(A, B).length, PLANETS.length);
  assert.equal(degText(29.9999), '0°00′ Taurus');
  assert.equal(degText(45.5), '15°30′ Taurus');
  assert.equal(orbText(1.2), '1°12′');
  assert.equal(signOf(-1), 11);
});

const placesFile = new URL('../../assets/places/places.bin', import.meta.url);
test('the birthplace list finds places by name, other spelling and region, offline', () => {
  const P = readPlaces(readFileSync(placesFile));
  assert.ok(P.n > 200000);
  const top = q => { const r = searchPlaces(P, q, 3)[0]; return r && placeLabel(r) + ' ' + r.tz; };
  assert.equal(top('chicago'), 'Chicago, Illinois, United States America/Chicago');
  assert.equal(top('springfield, illinois'), 'Springfield, Illinois, United States America/Chicago');
  assert.equal(top('springfield illinois'), 'Springfield, Illinois, United States America/Chicago');
  assert.equal(top('paris, texas'), 'Paris, Texas, United States America/Chicago');
  assert.equal(top('sao paulo'), 'São Paulo, Brazil America/Sao_Paulo');
  assert.equal(searchPlaces(P, 'bombay', 1)[0].name, 'Mumbai');
  assert.equal(searchPlaces(P, 'cologne', 1)[0].name, 'Köln');
  assert.equal(searchPlaces(P, 'xyzzyq', 3).length, 0);
  const p = searchPlaces(P, 'reykjavik', 1)[0];
  assert.ok(Math.abs(p.lat - 64.14) < 0.02 && Math.abs(p.lon + 21.9) < 0.05);
});
