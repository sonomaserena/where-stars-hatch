// Matched look settings, shared by both engines. Light intensities are the one place
// each engine needs its own number, because their light units differ; they are tuned so
// the two renders match in side-by-side captures (see the README).
export const LIGHTS = {
  sky: '#c9d3ef',
  fovDeg: 50,
  exposure: 1.0,
  ambientColor: '#dfe3f5',
  sunColor: '#fff1dc',
  ambient: 0.55,       // Babylon hemispheric intensity
  sun: 4.3,            // Babylon directional intensity
  pcAmbient: 0.45,     // PlayCanvas ambient multiplier
  pcSun: 1.1,          // PlayCanvas directional intensity
};
// Local calibration only: ?ambient=..&sun=..&pcAmbient=..&pcSun=.. override the numbers above.
try { for (const [k, val] of new URLSearchParams(location.search)) if (k in LIGHTS && !isNaN(+val)) LIGHTS[k] = +val; } catch { /* no query in the hosted page */ }
