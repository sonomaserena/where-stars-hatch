// Seamless looping for recorded ambience (D-058). Pure helpers, so they can be tested without a browser.
// Compressed audio can arrive with a few silent samples of codec padding at either end. A loop that
// played them would tick once a minute, so the sound is first trimmed to the samples that carry it.

// [first, end) sample range that carries sound: anything quieter than `floor` at the very start or end is padding
export function soundedRange(channels, floor = 1e-5) {
  const n = channels[0].length, loud = i => channels.some(c => Math.abs(c[i]) > floor);
  let a = 0, b = n;
  while (a < n && !loud(a)) a++;
  while (b > a && !loud(b - 1)) b--;
  return [a, b];
}

// the stretch of a decoded buffer to loop, in seconds: from its first sounded sample, for `length` seconds
// when the recording sets its own exact length (a clock, whose beat must stay even across the seam,
// so padding a decoder leaves at the end is never counted), otherwise to its last sounded sample
export function loopSpan([first, end], rate, length = 0) {
  const have = (end - first) / rate;
  return { from: first / rate, len: length > 0 ? Math.min(length, have) : have };
}

// when each copy of a loop of `length` seconds starts, so that neighbours overlap by `overlap` seconds
// (each fades in and out across that overlap): starts from `from` up to `until`
export function loopStarts(from, until, length, overlap) {
  const period = length - overlap, out = [];
  if (period <= 0) throw new Error('overlap must be shorter than the loop');
  for (let t = from; t < until; t += period) out.push(t);
  return out;
}

// equal-power fade curves of `steps` points, for a constant level through each overlap
export function fadeCurves(steps = 64) {
  const up = new Float32Array(steps), down = new Float32Array(steps);
  for (let i = 0; i < steps; i++) { const x = (i / (steps - 1)) * Math.PI / 2; up[i] = Math.sin(x); down[i] = Math.cos(x); }
  return { up, down };
}
