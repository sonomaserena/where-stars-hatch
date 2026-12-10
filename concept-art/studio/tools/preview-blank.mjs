// Render each blank layout template, page by page, to previews/<layout>-<page>.jpg (needs Playwright):
// half-size JPEG thumbnails, light enough for the home screen on a phone. With no names, renders every
// layout family in the catalog. Usage: node concept-art/studio/tools/preview-blank.mjs [environment-tree ...]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const S = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const { compileLayout } = await import(S + '/src/layout.js');
const { renderSheet } = await import(S + '/src/compose.js');
const { FONT_FILES, fontFaceCss } = await import(S + '/src/fonts.js');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const tokens = JSON.parse(readFileSync(S + '/design-system/tokens.json'));
const urls = Object.fromEntries(FONT_FILES.map(({file: f}) => [f, 'data:font/woff2;base64,' + readFileSync(S + '/fonts/' + f).toString('base64')]));
const fontCss = fontFaceCss(urls);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 768, height: 512 } });
const { layoutEntries } = await import(S + '/src/catalog.js');
const names = process.argv.length > 2 ? process.argv.slice(2) : layoutEntries().map((e) => e.key.split('@')[0]);
for (const n of names) {
  const [name, optsJson] = n.split('@');
  const L = JSON.parse(readFileSync(`${S}/templates/${name}.layout.json`));
  const t = compileLayout(L, tokens, optsJson ? JSON.parse(optsJson) : {});
  for (const pg of t.pages) {
    const svg = renderSheet(t, { slots: {} }, {}, { fontCss, page: pg.id });
    await page.setContent(`<html><head><style>svg{width:768px;height:512px;display:block}</style></head><body style="margin:0">${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const out = `${S}/previews/${name}-${pg.id}${optsJson ? '-opt' : ''}.jpg`;
    await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
    console.log(out);
  }
}
await browser.close();
