import { rates } from '../core/hearthspeech.js';
// Sound, made in the browser with Web Audio: an ambient pad with scattered plucked notes, and small
// sounds for taps, discoveries, the frog and the Hearthspeech voices. Original work for this game (D-009).
// Engine-independent. Working principles from design 10: a slow pulse, nothing sudden, warm low and
// middle registers, room between phrases, no words. Music, sounds and voices each switch off alone.
// Recorded ambience (D-058): real field recordings, looped seamlessly; the first is the hearth, a real fire
// (SRC-036, CC0, from the Sound Conservatory), heard once you go in for the night. It counts as a sound.
import { soundedRange, loopSpan, fadeCurves } from '../core/loop.js';

const PENT = [0, 2, 4, 7, 9];                       // major pentatonic steps
const CHORDS = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]; // D, Bm, G, A (MIDI)
const hz = m => 440 * 2 ** ((m - 69) / 12);
// the lullaby for the title, the births and the egg (D-021): an original music-box tune in D major, in
// three, over a slow bass. [MIDI note, beats]; one bar of three beats per chord.
const LULLABY = [[[66, 1], [69, 1], [74, 1]], [[73, 2], [71, 1]], [[71, 1], [67, 1], [74, 1]], [[73, 3]],
  [[66, 1], [69, 1], [78, 1]], [[76, 1.5], [74, 0.5], [71, 1]], [[71, 1], [73, 1], [76, 1]], [[74, 3]]];
const LULLABY_BASS = [38, 35, 43, 45, 38, 35, 43, 38], BEAT = 0.72;
// each recorded ambience: its playback gain (the file is mastered at -35 LUFS) and its fades in seconds
// hearth: measured in Chromium (Dec 17, 2026) about 9 dB under the night garden music at gain 1; 1.6 puts it about 5 dB under
// clock: first set 8 dB under the hearth by file RMS (the Round 5A balance, gain 1.1); Serena found that "pretty loud,
// could be softer and more ambient" on her phone (Dec 20, 2026), so it steps back about 7 dB, to 0.5.
// Its file is 58 of the clock's own beats plus the 0.4 s overlap, cut in the quiet between ticks, so `length`
// fixes the loop to exactly that and the beat stays even across the seam whatever padding the decoder adds.
const AMBIENCE = { hearth: { level: 1.6, fadeIn: 3, fadeOut: 2.5 }, clock: { level: 0.5, fadeIn: 3, fadeOut: 2.5, length: 58.3976 },
  // Planet's own music (D-141). It doesn't end where it begins, so its end melts into its beginning, and it's let go when you come down
  'far-music': { level: 1, fadeIn: 6, fadeOut: 3, overlap: 8, music: true } };
// The tap where you've chosen to walk (D-197) is Astral Bloom's own: sfx.tap() in its prototype/world/world.js, with that world's mix (.55 effects, .75 overall)
// and its soft room (.32). level is the only thing that isn't the original's: this garden's music is louder than that one's,
// and at 3 the tap sits just under it, 6 dB below the recorded one Serena found too loud (January 2, 2027)
const TAP = { low: 560, spread: 90, mix: 0.55 * 0.75, room: 0.32, level: 3 };
// What comes through the Nest's wall while you're in there (2.9, D-191): the kettle, then a spoon going round a cup, once each. The wall and the room are
// already in the files (experiments/nest-sounds). These are their levels, set against the garden's music and her muffled voice in this engine's own mix
const CUES = { 'nest-kettle': 0.13, 'nest-spoon': 0.1 };
const HUSH = 1.45;       // the hush of space, set to sit where it did in the film Serena approved (D-141)
const LOUD = 1.3;      // the music's own level. At 0.9 most of the garden's sat under what a phone's speaker can carry (December 24, 2026)
const OVERLAP = 0.4;   // seconds each copy of a loop blends into the next

export function createAudio() {
  let ctx = null, master, nextSnore = 0, musicBus, sfxBus, voiceBus, ambBus, delay, spaceBus, farMusic, mumbleBus, space = null, farShot = 0, started = false;
  const amb = {}, curves = fadeCurves(64);
  const on = { music: true, sounds: true, voices: true, farMusic: null };      // farMusic: Planet's own switch. null: it follows Music
  const hasFar = () => on.farMusic ?? on.music, wants = name => AMBIENCE[name].music ? hasFar() : on.sounds;
  let night = 0, chord = 0, nextChord = 0, nextPluck = 0, timer = null, mode = 'garden', bar = 0, nextBar = 0, wanted = false, seen = [-1, 0];

  // Safari can silence ambient audio with the ring switch. Voices need playback
  // even with Music off. Planet also keeps its environmental sounds audible.
  function announce() {
    const playback = on.voices || (mode === 'faraway' ? hasFar() || on.sounds : on.music);
    try {
      const session = navigator.audioSession, type = playback ? 'playback' : 'ambient';
      if (session && session.type !== type) session.type = type;
    } catch {}
  }
  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    announce(); ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(master);
    musicBus = ctx.createGain(); sfxBus = ctx.createGain(); voiceBus = ctx.createGain(); ambBus = ctx.createGain();
    for (const b of [musicBus, sfxBus, voiceBus, ambBus]) b.connect(comp);
    musicBus.gain.value = 0;
    // out in space (D-141): the hush and what's in it, the astronaut, and the music, each with a way of its own
    spaceBus = ctx.createGain(); mumbleBus = ctx.createGain(); farMusic = ctx.createGain(); for (const b of [spaceBus, mumbleBus]) { b.gain.value = 0; b.connect(comp); }
    // the music's one voice is given some width: a moment later, thinner, and leaning opposite ways
    farMusic.connect(comp); const late = ctx.createDelay(0.1), airy = ctx.createBiquadFilter(), left = ctx.createGain(), right = ctx.createGain(), sides = ctx.createChannelMerger(2); late.delayTime.value = 0.019; airy.type = 'highpass'; airy.frequency.value = 260; left.gain.value = 0.42; right.gain.value = -0.42; farMusic.connect(late); late.connect(airy); airy.connect(left); airy.connect(right); left.connect(sides, 0, 0); right.connect(sides, 0, 1); sides.connect(comp);
    // a soft echo for the plucked notes
    delay = ctx.createDelay(2); delay.delayTime.value = 0.62;
    const fb = ctx.createGain(); fb.gain.value = 0.32; const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 1800;
    delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(musicBus);
    return true;
  }
  const t0 = () => ctx.currentTime;

  function voice(freq, { type = 'sine', attack = 0.02, hold = 0, release = 1, gain = 0.2, bus, cutoff = 2400, when = 0, glide = null, toDelay = 0 }) {
    const at = t0() + when, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, at + attack + hold + release * 0.6);
    f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + attack);
    g.gain.setValueAtTime(gain, at + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release);
    o.connect(f); f.connect(g); g.connect(bus);
    if (toDelay) { const s = ctx.createGain(); s.gain.value = toDelay; g.connect(s); s.connect(delay); }
    o.start(at); o.stop(at + attack + hold + release + 0.05);
  }

  // a soft breath of filtered noise: leaves, a scuff in the grass
  let noiseBuf = null;
  const whiteNoise = () => { if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; };
  function hush(dur, { gain = 0.05, centre = 2800, q = 0.8, when = 0 } = {}) {
    const at = t0() + when, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = whiteNoise(); f.type = 'bandpass'; f.frequency.value = centre; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus); src.start(at, Math.random() * 0.5); src.stop(at + dur + 0.05);
  }

  // ---------- music: long pad chords and sparse plucks, sparser and darker toward night ----------
  // a music-box note: a bright sine with a quieter octave above, a quick fall, into the echo
  function box(m, when, gain = 0.055) {
    voice(hz(m), { type: 'sine', attack: 0.004, release: 1.9, gain, bus: musicBus, cutoff: 3400, when, toDelay: 0.35 });
    voice(hz(m + 12), { type: 'sine', attack: 0.003, release: 0.5, gain: gain * 0.28, bus: musicBus, cutoff: 5000, when });
  }
  function lullaby(now) {
    while (nextBar < now + 0.8) {
      const i = bar % LULLABY.length, start = Math.max(nextBar, now);
      let b = 0;
      for (const [m, len] of LULLABY[i]) { box(m, start - now + b * BEAT); b += len; }
      voice(hz(LULLABY_BASS[i]), { type: 'triangle', attack: 0.05, hold: BEAT * 1.5, release: BEAT * 2, gain: 0.05, bus: musicBus, cutoff: 500, when: start - now });
      // a pause of one bar after every eight, so the tune breathes
      nextBar = start + BEAT * 3 * (i === LULLABY.length - 1 ? 2 : 1); bar++;
    }
  }
  // ---------- recorded ambience: decoded once, trimmed of codec padding, played as overlapping copies ----------
  function load(name) {
    const a = amb[name];
    return a.loading || (a.loading = (async () => {
      const { bytes } = await window.__asset(name);
      const buf = await ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      const range = soundedRange([...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)));
      Object.assign(a, { buf, ...loopSpan(range, buf.sampleRate, AMBIENCE[name].length) });
    })().catch(err => { a.failed = String(err?.message || err); }));
  }
  function copyAt(a, when) {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = a.buf; g.gain.value = 0;
    const lap = a.lap; g.gain.setValueCurveAtTime(curves.up, when, lap);
    g.gain.setValueCurveAtTime(curves.down, when + a.len - lap, lap);
    src.connect(g); g.connect(a.gain); src.start(when, a.from, a.len);
    a.copies.push(src); src.onended = () => { a.copies = a.copies.filter(c => c !== src); };
  }
  function ambTick(now) {
    for (const a of Object.values(amb)) {
      if (a.stopAt && now >= a.stopAt) { for (const c of a.copies) try { c.stop(); } catch {} a.copies = []; a.stopAt = 0; a.next = 0; if (a.lent) a.buf = a.loading = null; }
      if (a.next && a.next < now) a.next = now + 0.05;   // the timer stalled: start a fresh copy rather than one in the past
      if (a.next) while (a.next < now + 1.5) { copyAt(a, a.next); a.next += a.len - a.lap; }
    }
  }
  function wake(name) {   // the first tap makes the context; an ambience asked for before then starts with it
    if (!ctx) return;
    if (!amb[name].gain) { amb[name].gain = ctx.createGain(); amb[name].gain.gain.value = 0; amb[name].gain.connect(AMBIENCE[name].music ? farMusic : ambBus); }
    applyAmb(name);
  }
  async function applyAmb(name) {
    const a = amb[name], spec = AMBIENCE[name];
    if (!ctx) return;
    const now = t0(), g = a.gain.gain;
    if (a.want && wants(name)) {
      await load(name);
      if (!a.buf) return; if (!a.want || !wants(name)) { if (a.lent && !a.next) a.buf = a.loading = null; return; }
      const t = t0();
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(spec.level, t + spec.fadeIn);
      a.stopAt = 0; if (!a.next) { a.next = t + 0.05; ambTick(t); }
    } else if (a.next) {
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + spec.fadeOut);
      a.stopAt = now + spec.fadeOut + 0.1;
    }
  }

  function tick() {
    if (ctx) ambTick(t0());
    if (!ctx) return;
    const now = t0(); if (mode === 'faraway') return faraway(now);
    if (!on.music || mode === 'dressing') return;
    if (mode === 'lullaby') return lullaby(now);
    if (now >= nextChord) {
      const c = CHORDS[chord % CHORDS.length]; chord++;
      const len = 9;
      for (const m of c) for (const det of [-4, 4]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = 'triangle'; o.frequency.value = hz(m - 12 * (m > 60 ? 1 : 0)); o.detune.value = det;
        f.type = 'lowpass'; f.frequency.value = 700 - night * 260;
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.022, now + 3.5);
        g.gain.setValueAtTime(0.022, now + len - 1); g.gain.exponentialRampToValueAtTime(0.0001, now + len + 3);
        o.connect(f); f.connect(g); g.connect(musicBus); o.start(now); o.stop(now + len + 3.2);
      }
      // the same chord's upper notes, an octave up and very soft: the part a small speaker can carry
      for (const m of c.slice(1)) voice(hz(m + 12), { type: 'sine', attack: 3.5, hold: len - 4.5, release: 4, gain: 0.014 - night * 0.003, bus: musicBus, cutoff: 1800 });
      nextChord = now + len;
    }
    if (now >= nextPluck) {
      const root = CHORDS[(chord + 3) % CHORDS.length][0] + 12, step = PENT[(Math.random() * PENT.length) | 0];
      voice(hz(root + step + (Math.random() < 0.3 ? 12 : 0)), { type: 'sine', attack: 0.008, release: 2.4, gain: 0.07, bus: musicBus, cutoff: 2600 - night * 900, toDelay: 0.6 });
      nextPluck = now + 1.8 + Math.random() * (3 + night * 3);
    }
  }

  // ---------- out in space (D-141): it has to be soothing with no music at all ----------
  // soft brown noise that swells and settles about every twelve seconds, on two slow tides that never quite line up. An iPhone's speaker
  // loses the deepest part, so there's a second, warmer band it can carry
  function hushOfSpace() {
    const len = ctx.sampleRate * 6, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const out = ctx.createGain(), both = ctx.createChannelMerger(2), nodes = []; out.gain.value = 1; both.connect(out); out.connect(spaceBus);
    for (const side of [0, 1]) for (const [type, freq, q, gain] of [['lowpass', 170, 0.5, 0.34], ['bandpass', 370, 0.75, 0.115]]) { const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; src.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain * HUSH; src.connect(f); f.connect(g); g.connect(both, 0, side); src.start(0, 1.3 + side * 2.9 + freq / 500); nodes.push(src); }
    for (const [hz, by] of [[1 / 12.3, 0.22], [1 / 7.7, 0.10]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = by; o.connect(g); g.connect(out.gain); o.start(); nodes.push(o); }
    return { stop(at) { for (const n of nodes) try { n.stop(at); } catch {} } };
  }
  // how loud space is: a little more of it when there's no music over it
  function settle(quick = 1.2) { if (!ctx) return; const t = t0(), out = mode === 'faraway', to = (bus, v) => { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(v, t, quick); }; to(spaceBus, out && on.sounds ? (hasFar() ? 1 : 1.5) : 0); to(mumbleBus, out && on.voices ? 1 : 0); to(musicBus, !out && on.music ? LOUD : 0); }
  const shots = {};
  /** 'star' or 'mumble': one recording, once. True if it's going to be heard. Only one small thing sounds at a time. */
  function once(kind) {
    if (!ctx || ctx.state !== 'running' || mode !== 'faraway' || t0() < farShot || !(kind === 'star' ? on.sounds : on.voices)) return false;
    const n = kind === 'star' ? 2 : 3, k = shots[kind] = ((shots[kind] ?? -1) + 1) % n; farShot = t0() + 9;
    window.__asset('far-' + kind + '-' + k).then(({ bytes }) => ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))).then(buf => { if (mode !== 'faraway') return; const src = ctx.createBufferSource(); src.buffer = buf; src.connect(kind === 'star' ? spaceBus : mumbleBus); src.start(); }).catch(() => {});
    return true;
  }
  function faraway(now) {
    // somebody out there is snoring: in, a little wait, and out again with the ghost of a whistle. No microphone could catch a planet, so it's built here
    if (on.sounds && now >= nextSnore) { if (now < farShot) { nextSnore = farShot + 1; return; }
      const f = 150 + Math.random() * 25;
      voice(f, { type: 'triangle', attack: 1.1, hold: 0.2, release: 0.5, gain: 0.030, bus: spaceBus, cutoff: 520, glide: f * 1.35 });
      voice(f * 1.3, { type: 'triangle', attack: 0.5, hold: 0.3, release: 1.6, gain: 0.025, bus: spaceBus, cutoff: 460, when: 2.3, glide: f * 0.8 });
      voice(740, { type: 'sine', attack: 0.7, release: 1.1, gain: 0.005, bus: spaceBus, when: 2.7, glide: 560 });
      nextSnore = now + 16 + Math.random() * 12;
    }
  }

  const SFX = {
    path: k => pathTap(k),
    tap: () => { voice(330, { type: 'sine', attack: 0.004, release: 0.16, gain: 0.12, bus: sfxBus, cutoff: 1200 }); voice(660, { type: 'triangle', attack: 0.002, release: 0.05, gain: 0.04, bus: sfxBus }); },
    chime: () => [0, 4, 7, 12].forEach((s, i) => voice(hz(74 + s), { type: 'sine', attack: 0.01, release: 2.2, gain: 0.07, bus: sfxBus, when: i * 0.13, toDelay: 0.3 })),
    croak: (k = 1) => { for (let i = 0; i < 3; i++) voice(150 + i * 6, { type: 'sawtooth', attack: 0.015, hold: 0.04, release: 0.09, gain: 0.05 * k, bus: sfxBus, cutoff: 520, when: i * 0.09, glide: 120 }); },
    hop: () => voice(520, { type: 'sine', attack: 0.01, release: 0.18, gain: 0.05, bus: sfxBus, glide: 760 }),
    // the opening: two stars falling, a soft landing, knocks on felt, a warm swell, a sparkle as it opens
    starfall: () => { voice(1500, { type: 'sine', attack: 0.4, hold: 1.6, release: 1.6, gain: 0.025, bus: sfxBus, cutoff: 3000, glide: 520, toDelay: 0.2 });
      [0, 4, 7, 9, 12, 7, 4].forEach((s, i) => voice(hz(86 - s), { type: 'sine', attack: 0.005, release: 0.6, gain: 0.03, bus: sfxBus, when: 0.3 + i * 0.45, toDelay: 0.4 })); },
    land: () => { voice(90, { type: 'sine', attack: 0.01, release: 0.4, gain: 0.16, bus: sfxBus, cutoff: 300, glide: 60 });
      [0, 7, 12].forEach((s, i) => voice(hz(74 + s), { type: 'sine', attack: 0.01, release: 1.6, gain: 0.05, bus: sfxBus, when: 0.05 + i * 0.09, toDelay: 0.4 })); },
    knock: () => { for (let i = 0; i < 2; i++) voice(190 - i * 20, { type: 'sine', attack: 0.004, release: 0.12, gain: 0.13, bus: sfxBus, cutoff: 600, when: i * 0.12, glide: 140 }); },
    warm: () => [0, 4, 7, 11].forEach((s, i) => voice(hz(62 + s), { type: 'triangle', attack: 0.5, hold: 0.4, release: 1.4, gain: 0.035, bus: sfxBus, cutoff: 1500, when: i * 0.08 })),
    sparkle: () => { for (let i = 0; i < 9; i++) voice(hz(81 + PENT[(Math.random() * 5) | 0] + (i > 4 ? 12 : 0)), { type: 'sine', attack: 0.003, release: 0.7, gain: 0.04, bus: sfxBus, when: 0.9 + i * 0.11, toDelay: 0.5 }); },
    // the orchard (D-023): a shaken tree, an apple landing, small bites, birds in the branches
    brush: () => hush(0.34, { gain: 0.03, centre: 3300 }),      // bristles through wool
    rustle: () => { for (let i = 0; i < 3; i++) hush(0.45, { gain: 0.045, centre: 2600 + i * 700, when: i * 0.12 }); },
    thump: () => { voice(85, { type: 'sine', attack: 0.005, release: 0.25, gain: 0.16, bus: sfxBus, cutoff: 260, glide: 55 }); hush(0.12, { gain: 0.03, centre: 700, when: 0.01 }); },
    nibble: () => { for (let i = 0; i < 3; i++) voice(1250 + Math.random() * 300, { type: 'triangle', attack: 0.002, release: 0.035, gain: 0.03, bus: sfxBus, cutoff: 3000, when: i * 0.08 }); },
    chirp: () => { const n = 2 + (Math.random() * 2 | 0), f0 = 2300 + Math.random() * 500; for (let i = 0; i < n; i++) voice(f0, { type: 'sine', attack: 0.006, release: 0.07, gain: 0.018, bus: sfxBus, cutoff: 5000, when: i * 0.11, glide: f0 * 1.25, toDelay: 0.2 }); },
    shuffle: () => { for (let i = 0; i < 2; i++) voice(110, { type: 'triangle', attack: 0.03, release: 0.2, gain: 0.04, bus: sfxBus, cutoff: 400, when: i * 0.25 }); },
  };
  // Astral Bloom's tap: a small sine with one faint partial above it, a breath of noise as it lands, and the room. Every one is a little higher or lower
  let tapOut = null, tapBus;
  function tapRoom() {
    if (tapOut) return; tapOut = ctx.createGain(); tapOut.gain.value = on.sounds ? 1 : 0; tapOut.connect(sfxBus); tapBus = ctx.createGain(); tapBus.gain.value = TAP.mix * TAP.level; tapBus.connect(tapOut);
    const len = Math.floor(ctx.sampleRate * 3), buf = ctx.createBuffer(2, len, ctx.sampleRate), verb = ctx.createConvolver(), wet = ctx.createGain();
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.4; }
    verb.buffer = buf; wet.gain.value = TAP.room; tapBus.connect(verb); verb.connect(wet); wet.connect(tapOut);
  }
  function tapEnv(at, peak, attack, dur) { const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); g.connect(tapBus); return g; }
  function pathTap(k = 1) {
    tapRoom(); const at = t0(), f = TAP.low + Math.random() * TAP.spread, g = tapEnv(at, 0.09 * k, 0.005, 0.14);
    for (const [m, a] of [[1, 1], [2.6, 0.22]]) { const o = ctx.createOscillator(), part = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; part.gain.value = a; o.connect(part); part.connect(g); o.start(at); o.stop(at + 0.19); }
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(); src.buffer = whiteNoise(); band.type = 'bandpass'; band.frequency.value = 1600; band.Q.value = 1.2; src.connect(band); band.connect(tapEnv(at, 0.03 * k, 0.004, 0.025)); src.start(at); src.stop(at + 0.075);
  }
  // ---------- the kettle and the spoon: fetched as you go in, let go as you come out ----------
  const cues = {}; let cueOut = null;
  const cue = name => cues[name] ||= { turn: 0, buf: null, playing: null };
  function fetchCue(name) {
    const c = cue(name);
    return c.buf ||= window.__asset(name).then(({ bytes }) => ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))).catch(() => { c.buf = null; return null; });      // a build without them is quiet
  }
  async function playCue(name, k = 1) {
    hushCue(name, true); const c = cue(name), turn = c.turn, buf = await fetchCue(name);
    if (!buf || turn !== c.turn || !on.sounds || ctx.state !== 'running') return;      // you may have said goodnight while it was being fetched
    if (!cueOut) { cueOut = ctx.createGain(); cueOut.connect(sfxBus); } cueOut.gain.cancelScheduledValues(t0()); cueOut.gain.value = 1;
    const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = buf; gain.gain.value = CUES[name] * k; src.connect(gain); gain.connect(cueOut);
    const playing = c.playing = { src, gain }; src.onended = () => { gain.disconnect(); if (c.playing === playing) c.playing = null; }; src.start(t0());
  }
  /** Stops it over about half a second, or stops it from starting. keep: hold on to the recording */
  function hushCue(name, keep = false) {
    const c = cue(name); c.turn++; if (!keep) c.buf = null; if (!c.playing) return;
    const { src, gain } = c.playing; c.playing = null; gain.gain.setTargetAtTime(0, t0(), 0.12); src.stop(t0() + 0.7);
  }
  const calls = typeof HEARTHSPEECH === 'undefined' ? {} : HEARTHSPEECH;
  const decoded = new Map();
  let utterance = 0, lastCall, turn = 1;
  async function say(key, opts) {
    const id = ++utterance;
    if (!decoded.has(key)) {
      const bytes = Uint8Array.from(atob(calls[key].data), c => c.charCodeAt(0));
      decoded.set(key, ctx.decodeAudioData(bytes.buffer));
    }
    const buffer = await decoded.get(key);
    if (id !== utterance || !on.voices || ctx.state !== 'running') return;
    const src = ctx.createBufferSource(), gain = ctx.createGain(), t = t0();
    if (lastCall) lastCall.gain.setTargetAtTime(0, t, 0.012);
    lastCall = gain;
    src.buffer = buffer;
    src.connect(gain);
    // through a wall: the same voice, with only the low half of it left (nestVisit.js)
    if (opts.muffled) { const wall = ctx.createBiquadFilter(); wall.type = 'lowpass'; wall.frequency.value = 480; wall.Q.value = 0.4; gain.connect(wall); wall.connect(voiceBus); } else gain.connect(voiceBus);
    // Per-clip loudness measured after encoding by assets/hearthspeech/render.py.
    // Halfway back from the 6 dB reduction, with extra lift for the Angler.
    const liftDB = key === 'angler' ? 5 : 3;
    gain.gain.value = calls[key].gain * 10 ** (liftDB / 20) * (opts.gain ?? 1);
    turn *= -1;
    const [a, b, c] = rates(key, opts.mood, opts.stage, turn * (0.12 + Math.random() * 0.38));
    src.playbackRate.setValueAtTime(a, t);
    src.playbackRate.linearRampToValueAtTime(b, t + buffer.duration * 0.32);
    src.playbackRate.linearRampToValueAtTime(c, t + buffer.duration * 0.72);
    src.onended = () => { gain.disconnect(); if (lastCall === gain) lastCall = null; };
    src.start(t, Math.random() * 0.012);
  }

  // An iPhone lets sound begin only as a finger lifts, not as it lands, and a call, Siri or another app can take it away for good.
  // So once sound is wanted, every touch checks that it's really going, and starts it again if it isn't
  function rouse() {
    if (!wanted || document.hidden || !init()) return;
    const now = performance.now(), stuck = ctx.state === 'running' && ctx.currentTime === seen[0] && now - seen[1] > 700;   // says it's playing, but its clock has stopped
    if (ctx.currentTime !== seen[0]) seen = [ctx.currentTime, now];
    if (stuck) ctx.suspend().then(() => ctx.resume()).catch(() => {}); else if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  const touches = ['touchend', 'pointerup', 'click', 'keydown'], heard = { capture: true, passive: true };
  for (const t of touches) document.addEventListener(t, rouse, heard);

  return {
    filmMix: typeof HOST !== 'undefined' && HOST === 'web' ? () => master : null,
    // from now on the garden has sound, from this touch or the next one that lifts
    start() {
      wanted = true;
      if (!init()) return false;
      rouse();
      if (!started) { started = true; timer = setInterval(tick, 250); tapRoom(); for (const n of Object.keys(amb)) wake(n); }
      musicBus.gain.cancelScheduledValues(t0()); musicBus.gain.setTargetAtTime(on.music && mode !== 'faraway' ? LOUD : 0, t0(), 2.5); if (mode === 'faraway' && !space) { space = hushOfSpace(); settle(); }
      return true;
    },
    set(kind, value) {
      on[kind] = value;
      if (kind === 'voices' && !value) { utterance++; lastCall?.gain.setTargetAtTime(0, t0(), 0.01); }
      if (!ctx) return;
      if (kind === 'sounds') { tapOut?.gain.setTargetAtTime(value ? 1 : 0, t0(), 0.01); cueOut?.gain.setTargetAtTime(value ? 1 : 0, t0(), 0.05); }
      if (kind === 'music' || kind === 'voices' || mode === 'faraway') announce();
      if (mode === 'faraway') { settle(0.9); for (const n of Object.keys(amb)) applyAmb(n); return; }
      if (kind === 'sounds') for (const n of Object.keys(amb)) applyAmb(n);
      if (kind === 'music') { musicBus.gain.cancelScheduledValues(t0()); musicBus.gain.setTargetAtTime(value ? LOUD : 0, t0(), value ? 2.5 : 0.4); nextChord = t0(); }
    },
    night(k) { night = Math.max(0, Math.min(1, k)); },
    // 'lullaby' (title, births, egg), 'garden' (the evening's pads and plucks) or 'faraway' (Planet: music of its own, over the hush of space).
    // 'dressing' is quiet: Little Portraits (AUD-003) belongs there, and nothing stands in for it until the approved recording is here
    mode(m) {
      if (m === mode) return; const was = mode; mode = m; for (const name of Object.keys(cues)) hushCue(name); this.ambience('far-music', m === 'faraway'); if (!ctx) return; announce();
      if (m === 'faraway' || was === 'faraway') { settle(m === 'faraway' ? 1.2 : 0.5); if (m === 'faraway') { space?.stop(t0()); space = hushOfSpace(); } else { space?.stop(t0() + 4); space = null; } }
      if (m !== 'faraway' && was !== 'faraway' && (m === 'dressing' || was === 'dressing')) musicBus.gain.setTargetAtTime(on.music && m !== 'dressing' ? LOUD : 0, t0(), 0.6);
      nextBar = t0() + 0.3; nextChord = nextPluck = t0() + (m === 'garden' ? 2.5 : 0); nextSnore = t0() + 14; farShot = t0() + 8;
    },
    once, get farMusic() { return hasFar(); },
    async listen(key, opts) {
      if (!on.voices || !init()) return false;
      if (ctx.state !== 'running') await ctx.resume();
      await say(key, opts);
      return true;
    },
    /** stop and ready are for the kettle and the spoon: let it go, or fetch it now so that it's in time */
    play(name, opts = {}) {
      if (opts.stop) { if (cues[name]) hushCue(name); return; }
      if (!ctx || ctx.state !== 'running') return;
      const go = () => {
        if (Object.hasOwn(CUES, name)) { if (on.sounds) opts.ready ? fetchCue(name) : playCue(name, opts.gain); }
        else if (Object.hasOwn(calls, name)) { if (on.voices) say(name, opts).catch(() => decoded.delete(name)); }
        else if (SFX[name] && on.sounds) SFX[name](opts.gain);
      };
      opts.delay ? setTimeout(go, opts.delay * 1000) : go();
    },
    // a recorded ambience on or off ('hearth', 'clock'); it fades, loops without a seam and follows the Sounds switch.
    // A build without the recording (the single-page test build) simply stays quiet.
    ambience(name, want) {
      if (!AMBIENCE[name]) return;
      if (!amb[name]) amb[name] = { want: false, copies: [], next: 0, stopAt: 0, gain: null, lap: AMBIENCE[name].overlap || OVERLAP, lent: !!AMBIENCE[name].music };
      amb[name].want = want;
      wake(name);
    },
    ambienceInfo(name) { const a = amb[name]; return a && { want: a.want, playing: !!a.next, copies: a.copies.length, seconds: a.len, failed: a.failed || null, gain: a.gain?.gain.value }; },
    suspend() { ctx?.suspend(); },
    resume() { if (started) ctx?.resume()?.catch(() => {}); },   // if the phone won't allow it here, the next touch will
    info: () => ({ state: ctx?.state || 'not started', playing: started && on.music }),
    close() { clearInterval(timer); for (const t of touches) document.removeEventListener(t, rouse, heard); },
  };
}
