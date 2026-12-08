// Sound, made in the browser with Web Audio: an ambient pad with scattered plucked notes, and small
// sounds for taps, discoveries, the frog and two invented voices. Original work for this game (D-009).
// Engine-independent. Working principles from design 10: a slow pulse, nothing sudden, warm low and
// middle registers, room between phrases, no words. Music, sounds and voices each switch off alone.

const PENT = [0, 2, 4, 7, 9];                       // major pentatonic steps
const CHORDS = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]; // D, Bm, G, A (MIDI)
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function createAudio() {
  let ctx = null, master, musicBus, sfxBus, voiceBus, delay, started = false;
  const on = { music: true, sounds: true, voices: true };
  let night = 0, chord = 0, nextChord = 0, nextPluck = 0, timer = null;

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

  // ---------- music: long pad chords and sparse plucks, sparser and darker toward night ----------
  function tick() {
    if (!ctx || !on.music) return;
    const now = t0();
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
