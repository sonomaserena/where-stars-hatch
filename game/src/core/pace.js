// D-135. Keep a softer picture only if the median frame gets at least 7% faster.
// Don't chase a 30 Hz cap. A badly struggling phone can try both existing steps.
export const PACE = { fine: [1, 0.85, 0.7], slow: 1 / 42, quick: 1 / 56, watch: 80, rest: 1.2 };
export function createPace(P = PACE) {
  let k = 0, times = [], elapsed = 0, rest = 3, trial = null, stuck = false, worst = P.fine.length - 1;
  let easy = 0, severe = 0, retried = false;
  function change(index) {
    k = index;
    rest = P.rest;
    easy = severe = 0;
    return P.fine[k];
  }
  return {
    get fine() { return P.fine[k]; }, get stuck() { return stuck; },
    fresh() {
      times = []; elapsed = 0; rest = 1.5; trial = null; stuck = retried = false;
      worst = P.fine.length - 1; easy = severe = 0;
    },
    tick(real) {
      if (!(real > 0) || real > 0.4) return null;
      if (rest > 0) { rest -= real; return null; }
      times.push(real);
      elapsed += real;
      if (times.length < P.watch && (times.length < 20 || elapsed < 2.5)) return null;
      const mid = times.sort((a, b) => a - b)[times.length >> 1];
      times = []; elapsed = 0;

      if (trial && mid > trial.before * 0.93) {
        // 85% alone can be lost in frame noise. Compare 70% against the
        // original baseline too, never against a temporarily worse sample.
        if (trial.before > 0.04 && mid > 0.04 && k < worst) return change(k + 1);
        const restore = trial.from;
        trial = null; stuck = true;
        return change(restore);
      }
      trial = null;
      if (stuck) {
        // One second chance after two persistently slow windows. A busy
        // launch shouldn't lock out scaling for the rest of the walk.
        severe = mid > 0.04 ? severe + 1 : 0;
        if (!retried && severe >= 2) { retried = true; stuck = false; }
      }
      if (mid > P.slow) {
        easy = 0;
        if (stuck || k >= worst) return null;
        trial = { before: mid, from: k };
        return change(k + 1);
      }
      if (k && mid < P.quick && ++easy >= 6) {
        worst = k;
        return change(k - 1);
      }
      return null;
    },
  };
}
