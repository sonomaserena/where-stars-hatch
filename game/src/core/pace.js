// Keeps the picture moving (D-135): if frames are coming slowly, the picture is drawn a little less finely, and only if that helps. Some slowness
// has nothing to do with how fine the picture is (Low Power Mode holds a phone to 30 a second), and then it goes straight back. Engine-free.
export const PACE = { fine: [1, 0.85, 0.7], slow: 1 / 42, quick: 1 / 56, watch: 80, rest: 1.2 };
export function createPace(P = PACE) {
  let k = 0, times = [], rest = 3, before = 0, stuck = false, worst = P.fine.length - 1, easy = 0;
  return {
    get fine() { return P.fine[k]; }, get stuck() { return stuck; },
    /** Somewhere new: what was true of the last place may not be true here */
    fresh() { times = []; rest = 1.5; before = 0; stuck = false; worst = P.fine.length - 1; easy = 0; },
    /** real: seconds the last frame took. Gives how finely to draw when that changes, otherwise null */
    tick(real) {
      if (!(real > 0) || real > 0.4) return null; if (rest > 0) { rest -= real; return null; }
      times.push(real); if (times.length < P.watch && (times.length < 20 || times.reduce((a, b) => a + b, 0) < 2.5)) return null;
      const mid = times.sort((a, b) => a - b)[times.length >> 1]; times = [];
      if (before && mid > before * 0.93) { stuck = true; before = 0; k--; rest = P.rest; return P.fine[k]; }      // it made no difference, so have the fine picture back
      before = 0;
      if (mid > P.slow) { easy = 0; if (stuck || k >= worst) return null; before = mid; k++; rest = P.rest; return P.fine[k]; }
      if (k && mid < P.quick && ++easy >= 6) { easy = 0; worst = k; k--; rest = P.rest; return P.fine[k]; }      // plenty to spare: try finer, once
      return null;
    },
  };
}
