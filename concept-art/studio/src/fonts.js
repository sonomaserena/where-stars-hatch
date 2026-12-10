// Bundled OFL fonts (see fonts/OFL-*.txt). Exports embed them so SVG-as-image and PNG rendering
// never depend on fonts installed on the viewing device.
export const FONT_FILES = [
  { family: 'WSH Display', file: 'cormorant-garamond-latin-700-normal.woff2', weight: 700, style: 'normal' },
  { family: 'WSH Text', file: 'eb-garamond-latin-500-normal.woff2', weight: 500, style: 'normal' },
  { family: 'WSH Italic', file: 'eb-garamond-latin-400-italic.woff2', weight: 400, style: 'italic' },
];

// urls: { file: url-or-data-uri }
export function fontFaceCss(urls) {
  return FONT_FILES.map((f) => `@font-face{font-family:'${f.family}';src:url(${urls[f.file]}) format('woff2');font-weight:${f.weight};font-style:${f.style};}`).join('');
}
