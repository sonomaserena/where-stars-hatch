// Local to one founder page. Never keep file names, URLs, errors, responses or player choices.
const groups = ['cottage-inside', 'cottage', 'starpost', 'grove', 'nest', 'player-hair',
  'player-outfit', 'player-scalp', 'resident-player', 'resident', 'draco', 'felt-grain',
  'hatchling', 'budling', 'places', 'cloth'];
const group = id => groups.find(k => id === k || id.startsWith(k + '-')) || 'other';
const ms = n => Number.isFinite(n) ? Math.round(n) : '?';

function resource(row, url, clock, base) {
  try {
    const matches = clock.getEntriesByName(new URL(url, base).href, 'resource')
      .filter(e => e.initiatorType === 'fetch' && e.startTime >= row.start &&
        e.startTime <= row.headers && e.responseEnd >= e.startTime && e.responseEnd > 0 &&
        e.responseEnd <= row.inflate);
    if (matches.length !== 1) return;
    const e = matches[0];
    row.end = e.responseEnd;
    row.tail = row.inflate - row.end; // Inflation overlaps download. This includes scheduling.
    if (!(e.encodedBodySize > 0) || e.workerStart > 0 || e.responseStatus === 304) return;
    if (e.transferSize === 0 && (!e.deliveryType || e.deliveryType === 'cache')) row.cache = 'hit';
    else if (e.transferSize >= e.encodedBodySize && !e.deliveryType && e.transferSize > 300) row.cache = 'network';
  } catch {} // Missing or restricted Resource Timing must never affect the loader.
}

export function loadingLog(clock = performance, base = globalThis.document?.baseURI) {
  const rows = [];
  let omitted = false;
  function trace(id, reuse = false) {
    if (rows.length >= 160) { omitted = true; return; }
    const row = { group: group(id), start: clock.now(), cache: 'unknown', state: reuse ? 'reuse' : 'pending' };
    rows.push(row);
    if (reuse) return;
    return (stage, url) => {
      row[stage] = clock.now();
      if (stage === 'inflate') resource(row, url, clock, base);
      if (stage === 'done' || stage === 'failed') row.state = stage;
    };
  }
  function report() {
    return [
      'Assets (ms from reload) · group state start headers responseEnd cache inflateEnd tail(ms) unshuffleStart unshuffleEnd finish',
      'Reuse = shared promise. ? = unavailable. Streamed inflate overlaps transfer. Tail includes scheduling.',
      ...rows.map(r => r.state === 'reuse' ? r.group + ' reuse ' + ms(r.start) :
        [r.group, r.state, ms(r.start), ms(r.headers), ms(r.end), r.cache, ms(r.inflate),
          ms(r.tail), ms(r.shuffle), ms(r.unshuffled), ms(r.done ?? r.failed)].join(' ')),
      ...(omitted ? ['Further asset calls omitted'] : [])
    ];
  }
  return { trace, report };
}

// Measure the first manual outdoor step and first two ordinary entries, including return.
export function ordinaryWaits(clock = performance) {
  let input, moved, tap, firstTap, active;
  const visits = [];
  return {
    steer(x, y) {
      if (moved == null && input == null && Math.hypot(x, y) > 0.15) input = clock.now();
    },
    watching: () => input != null && moved == null,
    step(before, player) {
      if (before && !player.auto && player.speed > 0 && before.some((x, i) => x !== player.w.n[i])) moved = clock.now();
    },
    tap() {
      if (active || visits.length >= 2) return;
      tap = clock.now();
      firstTap ??= tap;
    },
    enter() {
      active = visits.length < 2 ? { tap, entry: clock.now() } : null;
      if (active) visits.push(active);
      tap = undefined;
    },
    furnished() { if (active) active.furnished = clock.now(); },
    control(ok) {
      if (active) active[ok ? 'control' : 'failed'] = clock.now();
      if (!ok) active = null;
    },
    leave() { if (active) active.exit = clock.now(); },
    outside() { if (active) active.outside = clock.now(); active = null; },
    report() {
      return [
        'Ordinary play (ms from reload) · first steering ' + ms(input) + ' · first moved frame ' + ms(moved) + ' · elapsed ' + ms(moved - input) + ' ms',
        'First door tap ' + ms(firstTap) + ' · latest tap without entry ' + ms(tap),
        ...visits.map((v, i) => 'Door ' + (i + 1) + ' · tap ' + ms(v.tap) + ' · entry ' + ms(v.entry) +
          ' · furnished ' + ms(v.furnished) + ' · control ' + ms(v.control) + ' · failed ' + ms(v.failed) +
          ' · exit ' + ms(v.exit) + ' · outside ' + ms(v.outside) + ' · tap to control ' + ms(v.control - v.tap) + ' ms')
      ];
    }
  };
}
