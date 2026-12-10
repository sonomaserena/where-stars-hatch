// Sunburst (optional image provider, M5): settings, sizes and the conservative cost estimate. Shared by
// the browser and the Worker so the amount the founder confirms is the amount the server reserves.
// The estimate is an upper bound built from published per-token prices and assumed token counts; once
// real generations settle, the ledger's measured usage replaces the assumptions (calibrate()).
// None of this is an OpenAI account limit: the Studio budget only governs requests sent by the Studio.

export const MODEL = 'gpt-image-2.6-sunburst';
// USD per million tokens, from the model's pricing page (December 2026).
export const PRICES = { textIn: 5, imageIn: 8, imageOut: 30 };

// Labels shown to the founder and the API value behind each.
export const QUALITY = [
  { label: 'Low', value: 'low', hint: 'Fast rough draft. Loose detail; good for checking a composition.' },
  { label: 'Medium', value: 'medium', hint: 'Clear draft with readable shapes and labels.' },
  { label: 'High', value: 'high', hint: 'Finished concept sheet quality. The default.' },
  { label: 'Extra High', value: 'xhigh', hint: 'Finer surface and label detail. Costs more; the price is estimated, not published.' },
  { label: 'Maximum', value: 'max', hint: 'The most detail the model offers. The slowest and dearest setting; the price is estimated.' },
];
export const COMPLEXITY = [
  { label: 'Low', value: 'low', hint: 'The model plans the picture simply. Quicker; best for single objects.' },
  { label: 'Medium', value: 'medium', hint: 'More planning for several parts and labels.' },
  { label: 'High', value: 'high', hint: 'The most planning, for full sheets with many labelled panels. The default; slower, no separate fee.' },
];
export const DEFAULTS = { quality: 'high', complexity: 'high', size: '2048x1152', output_format: 'png', n: 1 };

// Assumed tokens before any real usage is measured. Output: the published High rate for the previous
// image model (4,160 tokens per 1024 × 1024) scaled by area, with multipliers per quality; Extra High and
// Maximum are not published, so they are assumed at 2× and 3× High. Inputs: 6,500 tokens per reference
// image (the high-fidelity range of the earlier models), text at one token per three characters.
export const ASSUMED = {
  outPerMpx: { low: 272 / 1.048576, medium: 1056 / 1.048576, high: 4160 / 1.048576, xhigh: 8320 / 1.048576, max: 12480 / 1.048576 },
  imageInPerImage: 6500,
  charsPerToken: 3,
  textOverhead: 200,
};
export const MARGIN = 1.25; // headroom on assumed figures
export const MEASURED_MARGIN = 1.15; // headroom on measured figures

const SIZE = /^(\d{3,4})x(\d{3,4})$/;
// Valid custom sizes: both edges multiples of 16, long edge at most 3840, aspect between 1:3 and 3:1,
// 655,360 to 8,294,400 pixels. Above 2560 × 1440 the model page calls the output experimental.
export function checkSize(size) {
  const m = SIZE.exec(String(size));
  if (!m) return 'Size must look like 2048x1152';
  const w = Number(m[1]), h = Number(m[2]);
  if (w % 16 || h % 16) return 'Both edges must be multiples of 16';
  if (Math.max(w, h) > 3840) return 'The long edge can be at most 3840';
  if (Math.max(w, h) / Math.min(w, h) > 3) return 'The shape must be between 1:3 and 3:1';
  if (w * h < 655360 || w * h > 8294400) return 'The picture must have between 655,360 and 8,294,400 pixels';
  return null;
}
export const parseSize = (size) => { const m = SIZE.exec(String(size)); return m ? { w: Number(m[1]), h: Number(m[2]) } : null; };
export const experimental = (size) => { const s = parseSize(size); return !!s && s.w * s.h > 2560 * 1440; };

// A size with the given shape: long edge 2048 like the default, edges rounded to 16, kept at or under
// 2560 × 1440 pixels (the experimental threshold) and inside the valid range.
export function sizeForAspect(aspect) {
  const a = Math.min(3, Math.max(1 / 3, aspect));
  let w = a >= 1 ? 2048 : Math.round((2048 * a) / 16) * 16, h = a >= 1 ? Math.round(2048 / a / 16) * 16 : 2048;
  while (w * h > 2560 * 1440) { w -= 16; h = Math.round(w / a / 16) * 16; }
  while (w * h < 655360) { w += 16; h = Math.round(w / a / 16) * 16; }
  return `${w}x${h}`;
}
// The size choices for a target shape: 2048 × 1152 when the target is near 16:9, otherwise a size of the
// target's own shape first (template-specific), then the fixed sizes.
export function sizeOptions(aspect) {
  const fixed = [['2048x1152', 'Wide 16:9 · 2048 × 1152'], ['1536x1024', '3:2 · 1536 × 1024 (cheaper)'], ['1024x1536', 'Tall 2:3 · 1024 × 1536 (cheaper)'], ['1024x1024', 'Square · 1024 × 1024 (cheapest)'], ['2560x1440', 'Wide 16:9 · 2560 × 1440 (dearer)']];
  const near169 = aspect && Math.abs(aspect / (16 / 9) - 1) < 0.05;
  const own = aspect && !near169 ? sizeForAspect(aspect) : null;
  const out = own && !fixed.some(([v]) => v === own) ? [[own, `Matches the target · ${own.replace('x', ' × ')}`]] : [];
  return [...out, ...fixed];
}
export const defaultSize = (aspect) => sizeOptions(aspect)[0][0];

const usd = (tokens, perMillion) => (tokens * perMillion) / 1e6;
const round4 = (x) => Math.ceil(x * 10000) / 10000;

// calibration: { outPerMpx: { quality: n }, imageInPerImage: n, textPerChar: n } from measured usage.
export function estimate({ quality = DEFAULTS.quality, size = DEFAULTS.size, promptChars = 0, images = 0 } = {}, calibration = {}) {
  const s = parseSize(size);
  if (!s || !ASSUMED.outPerMpx[quality]) throw Error('Unknown quality or size');
  const mpx = (s.w * s.h) / 1e6;
  const measuredOut = calibration.outPerMpx?.[quality];
  const outTokens = Math.ceil((measuredOut ? measuredOut * MEASURED_MARGIN : ASSUMED.outPerMpx[quality] * MARGIN) * mpx);
  const perImage = calibration.imageInPerImage ? calibration.imageInPerImage * MEASURED_MARGIN : ASSUMED.imageInPerImage * MARGIN;
  const imageTokens = Math.ceil(perImage * images);
  const textTokens = Math.ceil((calibration.textPerChar ? calibration.textPerChar * MEASURED_MARGIN * promptChars : (promptChars / ASSUMED.charsPerToken) * MARGIN) + ASSUMED.textOverhead);
  const parts = { text: usd(textTokens, PRICES.textIn), references: usd(imageTokens, PRICES.imageIn), output: usd(outTokens, PRICES.imageOut) };
  return { usd: round4(parts.text + parts.references + parts.output), parts, tokens: { text: textTokens, images: imageTokens, output: outTokens },
    basis: measuredOut ? 'measured' : 'assumed' };
}

// The actual cost of a completed request from the usage the API returns.
export function costOfUsage(usage) {
  if (!usage || typeof usage !== 'object') return null;
  const inD = usage.input_tokens_details ?? {}, outD = usage.output_tokens_details ?? {};
  const inImg = Number(inD.image_tokens ?? 0), inText = Number(inD.text_tokens ?? Math.max(0, Number(usage.input_tokens ?? 0) - inImg));
  const outImg = Number(outD.image_tokens ?? usage.output_tokens ?? 0), outText = Number(outD.text_tokens ?? 0);
  if (![inImg, inText, outImg, outText].every(Number.isFinite)) return null;
  // Output text tokens (if any) are priced as image output: the conservative reading.
  return round4(usd(inText, PRICES.textIn) + usd(inImg, PRICES.imageIn) + usd(outImg + outText, PRICES.imageOut));
}

// Measured rates from settled ledger entries: the largest seen, so later estimates stay upper bounds.
export function calibrate(entries) {
  const cal = { outPerMpx: {}, imageInPerImage: 0, textPerChar: 0, samples: 0 };
  for (const e of entries ?? []) {
    const u = e.usage, s = parseSize(e.size);
    if (e.status !== 'charged' || !u || !s) continue;
    cal.samples++;
    const out = Number(u.output_tokens_details?.image_tokens ?? u.output_tokens ?? 0) / ((s.w * s.h) / 1e6);
    if (out > 0) cal.outPerMpx[e.quality] = Math.max(cal.outPerMpx[e.quality] ?? 0, out);
    const img = Number(u.input_tokens_details?.image_tokens ?? 0);
    if (e.images > 0 && img > 0) cal.imageInPerImage = Math.max(cal.imageInPerImage, img / e.images);
    const text = Number(u.input_tokens_details?.text_tokens ?? 0);
    if (e.promptChars > 0 && text > 0) cal.textPerChar = Math.max(cal.textPerChar, text / e.promptChars);
  }
  if (!cal.imageInPerImage) delete cal.imageInPerImage;
  if (!cal.textPerChar) delete cal.textPerChar;
  return cal;
}

// What a budget leaves at the given estimate. Never negative; whole generations only.
export function remaining(budget, spent, reserved, each) {
  const left = Math.max(0, budget - spent - reserved);
  return { usd: Math.floor(left * 10000) / 10000, generations: each > 0 ? Math.floor(left / each + 1e-9) : 0 };
}
// Costs round up and amounts left round down, so the Studio never shows more room than it has.
export const money = (x) => `$${(Math.ceil(x * 100 - 1e-9) / 100).toFixed(2)}`;
export const moneyLeft = (x) => `$${(Math.floor(Math.max(0, x) * 100 + 1e-9) / 100).toFixed(2)}`;
