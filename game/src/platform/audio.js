// Sound, made in the browser with Web Audio: an ambient pad with scattered plucked notes, and small
// sounds for taps, discoveries, the frog and two invented voices. Original work for this game (D-009).
// Engine-independent. Working principles from design 10: a slow pulse, nothing sudden, warm low and
// middle registers, room between phrases, no words. Music, sounds and voices each switch off alone.

const PENT = [0, 2, 4, 7, 9];                       // major pentatonic steps
const CHORDS = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]; // D, Bm, G, A (MIDI)
const hz = m => 440 * 2 ** ((m - 69) / 12);
// the lullaby for the title, the births and the egg (D-021): an original music-box tune in D major, in
// three, over a slow bass. [MIDI note, beats]; one bar of three beats per chord.
const LULLABY = [[[66, 1], [69, 1], [74, 1]], [[73, 2], [71, 1]], [[71, 1], [67, 1], [74, 1]], [[73, 3]],
  [[66, 1], [69, 1], [78, 1]], [[76, 1.5], [74, 0.5], [71, 1]], [[71, 1], [73, 1], [76, 1]], [[74, 3]]];
const LULLABY_BASS = [38, 35, 43, 45, 38, 35, 43, 38], BEAT = 0.72;

export function createAudio() {
  let ctx = null, master, musicBus, sfxBus, voiceBus, delay, started = false;
  const on = { music: true, sounds: true, voices: true };
  let night = 0, chord = 0, nextChord = 0, nextPluck = 0, timer = null, mode = 'garden', bar = 0, nextBar = 0;

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(master);
    musicBus = ctx.createGain(); sfxBus = ctx.createGain(); voiceBus = ctx.createGain();
    for (const b of [musicBus, sfxBus, voiceBus]) b.connect(comp);
    musicBus.gain.value = 0;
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
  function hush(dur, { gain = 0.05, centre = 2800, q = 0.8, when = 0 } = {}) {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const at = t0() + when, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = centre; f.Q.value = q;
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
  function tick() {
    if (!ctx || !on.music) return;
    const now = t0();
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
      nextChord = now + len;
    }
    if (now >= nextPluck) {
      const root = CHORDS[(chord + 3) % CHORDS.length][0] + 12, step = PENT[(Math.random() * PENT.length) | 0];
      voice(hz(root + step + (Math.random() < 0.3 ? 12 : 0)), { type: 'sine', attack: 0.008, release: 2.4, gain: 0.05, bus: musicBus, cutoff: 2600 - night * 900, toDelay: 0.6 });
      nextPluck = now + 1.8 + Math.random() * (3 + night * 3);
    }
  }

  const SFX = {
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
    rustle: () => { for (let i = 0; i < 3; i++) hush(0.45, { gain: 0.045, centre: 2600 + i * 700, when: i * 0.12 }); },
    thump: () => { voice(85, { type: 'sine', attack: 0.005, release: 0.25, gain: 0.16, bus: sfxBus, cutoff: 260, glide: 55 }); hush(0.12, { gain: 0.03, centre: 700, when: 0.01 }); },
    nibble: () => { for (let i = 0; i < 3; i++) voice(1250 + Math.random() * 300, { type: 'triangle', attack: 0.002, release: 0.035, gain: 0.03, bus: sfxBus, cutoff: 3000, when: i * 0.08 }); },
    chirp: () => { const n = 2 + (Math.random() * 2 | 0), f0 = 2300 + Math.random() * 500; for (let i = 0; i < n; i++) voice(f0, { type: 'sine', attack: 0.006, release: 0.07, gain: 0.018, bus: sfxBus, cutoff: 5000, when: i * 0.11, glide: f0 * 1.25, toDelay: 0.2 }); },
    shuffle: () => { for (let i = 0; i < 2; i++) voice(110, { type: 'triangle', attack: 0.03, release: 0.2, gain: 0.04, bus: sfxBus, cutoff: 400, when: i * 0.25 }); },
  };
  const VOICES = {
    // low bubbly notes for the Angler, a soft trill for the hatchling (design 10, "Original voices")
    angler: () => { const n = 4 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) voice(140 + Math.random() * 70, { type: 'sine', attack: 0.02, hold: 0.03, release: 0.12, gain: 0.11, bus: voiceBus, cutoff: 900, when: i * 0.13, glide: 120 + Math.random() * 80 }); },
    // brief rising whistles for Mrs. Birdsong: two or three soft notes, each gliding up
    birdsong: () => { const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) { const f = 620 + Math.random() * 120 + i * 40; voice(f, { type: 'sine', attack: 0.03, hold: 0.05, release: 0.16, gain: 0.05, bus: voiceBus, cutoff: 2600, when: i * 0.2, glide: f * 1.32 }); } },
    trill: () => { for (let i = 0; i < 5; i++) voice(980 + (i % 2) * 160, { type: 'sine', attack: 0.01, release: 0.07, gain: 0.035, bus: voiceBus, when: i * 0.055 }); },
  };

  return {
    // call from a tap: browsers only allow sound after the player touches the page
    async start() {
      if (!init()) return false;
      try { await ctx.resume(); } catch { return false; }
      if (!started) { started = true; timer = setInterval(tick, 250); }
      musicBus.gain.cancelScheduledValues(t0()); musicBus.gain.setTargetAtTime(on.music ? 0.9 : 0, t0(), 2.5);
      return true;
    },
    set(kind, value) {
      on[kind] = value;
      if (!ctx) return;
      if (kind === 'music') { musicBus.gain.cancelScheduledValues(t0()); musicBus.gain.setTargetAtTime(value ? 0.9 : 0, t0(), value ? 2.5 : 0.4); nextChord = t0(); }
    },
    night(k) { night = Math.max(0, Math.min(1, k)); },
    // 'lullaby' (title, births, egg) or 'garden' (the evening's pads and plucks)
    mode(m) { if (m === mode) return; mode = m; if (ctx) { nextBar = t0() + 0.3; nextChord = nextPluck = t0() + (m === 'garden' ? 2.5 : 0); } },
    play(name, opts = {}) {
      if (!ctx || ctx.state !== 'running') return;
      const go = () => {
        if (VOICES[name]) { if (on.voices) VOICES[name](); }
        else if (SFX[name] && on.sounds) SFX[name](opts.gain);
      };
      opts.delay ? setTimeout(go, opts.delay * 1000) : go();
    },
    suspend() { ctx?.suspend(); },
    resume() { if (started) ctx?.resume(); },
  };
}
