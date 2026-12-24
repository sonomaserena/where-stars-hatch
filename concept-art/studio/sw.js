// Offline support for the Studio. Network first, so a reachable server always wins and nothing
// goes stale; every successful same-origin GET is kept so the Studio, its templates, the library
// index, the artwork you have opened and the built-in Help can reopen offline. Nothing under api/ is cached. The shell is cached on install.
const CACHE = 'wsh-studio-v20';
// Built-in Help (G4): the guide's words are part of the shell, so they are always offline. Its screenshots and
// PDFs are kept once opened, or all at once from Help → Downloads and offline.
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'fonts/fonts.css', 'fonts/cormorant-garamond-latin-700-normal.woff2', 'fonts/eb-garamond-latin-500-normal.woff2', 'fonts/eb-garamond-latin-400-italic.woff2',
  'src/app.js', 'src/studio.css', 'src/catalog.js', 'src/compose.js', 'src/fonts.js', 'src/layout.js', 'src/model.js', 'src/placeholders.js', 'src/store.js',
  'src/production.js', 'src/approvals.js', 'src/pdf.js', 'src/zip.js', 'src/register.js', 'src/assets-view.js', 'src/batch.js', 'src/batch-ui.js', 'src/library-view.js', 'src/generation.js', 'src/generate-view.js', 'src/artwork-names.js', 'src/plan-link.js', 'src/sunburst-cost.js', 'src/holds.js', 'src/help.js', 'src/help.css', 'src/guide-parse.js', 'src/workspace.js', 'src/workspace-client.js', 'src/workspace-core.js', 'src/panel-guide.js', 'src/guide-ui.js', 'src/clipboard.js', 'src/text-viewer.js', 'src/planner-core.js', 'src/planner-view.js', 'fonts/eb-garamond-latin-700-normal.woff2', 'fonts/pdf/metrics.json', 'fonts/pdf/cormorant-garamond-latin-700-normal.ttf',
  'fonts/pdf/eb-garamond-latin-500-normal.ttf', 'fonts/pdf/eb-garamond-latin-400-italic.ttf',
  'design-system/tokens.json', 'library/index.json', 'library/production.json',
  'templates/environment-tree.layout.json', 'templates/ground-cover.layout.json', 'templates/botanical-study.layout.json',
  'templates/wildlife-study.layout.json', 'templates/character-turnaround.layout.json', 'templates/expression-sheet.layout.json',
  'templates/wardrobe-fitting.layout.json', 'templates/object-turnaround.layout.json', 'templates/architecture-documentation.layout.json',
  'templates/overlay-comparison.layout.json', 'templates/surface-study.layout.json', 'templates/atmosphere-phases.layout.json',
  'templates/effect-sequence.layout.json', 'templates/wordmark-identity.layout.json', 'templates/layered-graphic.layout.json',
  'templates/interface-states.layout.json', 'templates/collection-lineup.layout.json', 'templates/system-study.layout.json',
  'templates/brand-identity.layout.json', 'templates/illustration-master.layout.json', 'templates/component-library.layout.json',
  'templates/responsive-screens.layout.json', 'templates/motion-storyboard.layout.json',
  'templates/tree-species-v1.json',
  'guide/founders-guide.md', 'guide/quick-reference.md', 'guide/contextual-help.md', 'guide/technical-reference.md', 'guide/workflow-reference.md',
  'guide/troubleshooting-reference.md', 'guide/screenshot-index.md', 'guide/edition.json', 'guide/screenshots/annotations.json',
];
self.SHELL = SHELL;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Sunburst (M5) and the shared workspace (M6) always go to the network and are never cached here.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit ?? Response.error())));
});
