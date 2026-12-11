// Synthetic BOT-023 workflow fixture (G5): a disposable multipage botanical sheet from the approved BOT-023 plan
// with 28 distinct synthetic illustrations, drawn in the page. Some are imported the G5 way (named from their
// panel), some the M5 way (no name, opaque filenames, provider-only records), and a set is placed in panels on
// both pages. Nothing here is real artwork; every picture says SYNTHETIC on it.

// Runs inside the page (Playwright serializes it). Returns a summary of what was made.
export async function seedBot023({ count = 28, place = 14 } = {}) {
  const st = window.studio;
  const api = st.api;
  await api.newSheetForPlan('BOT-023-species-study-r01');
  api.showTool('generate');
  await api.generate.open();
  const gen = api.generate;
  const panels = st.template.slots.filter((s) => s.kind === 'image' && !s.contentFrom);
  const pages = st.template.pages.map((p) => p.id);
  // A small cream mushroom, each one different in cap, stem, colony size and tint, with its number written on it.
  async function picture(i) {
    const c = document.createElement('canvas');
    c.width = 480 + (i % 3) * 40; c.height = 360;
    const g = c.getContext('2d');
    g.fillStyle = `hsl(${34 + (i * 7) % 20}, 45%, ${86 - (i % 5)}%)`; g.fillRect(0, 0, c.width, c.height);
    const n = 1 + (i % 4);
    for (let k = 0; k < n; k++) {
      const x = c.width / 2 + (k - (n - 1) / 2) * 90, s = 1 - k * 0.12, y = 250;
      g.fillStyle = '#EFE6D2'; g.fillRect(x - 18 * s, y - 70 * s, 36 * s, 80 * s);
      g.fillStyle = `hsl(40, ${30 + (i * 3) % 30}%, ${88 - (i % 7)}%)`;
      g.beginPath(); g.ellipse(x, y - 70 * s, (70 + (i % 6) * 8) * s, (46 + (i % 4) * 6) * s, 0, Math.PI, 0); g.fill();
      g.strokeStyle = '#8A6A4A'; g.lineWidth = 2; g.stroke();
    }
    g.fillStyle = '#4F202B'; g.font = 'bold 22px Georgia'; g.fillText(`SYNTHETIC ${String(i + 1).padStart(2, '0')}`, 16, 34);
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
  }
  const made = [];
  for (let i = 0; i < count; i++) {
    const blob = await picture(i);
    const panel = panels[i % panels.length];
    const legacy = i >= count - 8;
    const file = new File([blob], legacy ? `IMG_${4100 + i}.png` : `chatgpt-${String(i + 1).padStart(2, '0')}.png`, { type: 'image/png' });
    if (legacy) {
      // The M5 way: no name, no panel, the provider label and date as the only identity.
      await gen.importFile(file, 'chatgpt', '', { name: '', panelId: '' });
    } else {
      await gen.importFile(file, i % 5 === 0 ? 'other' : 'chatgpt', i % 5 === 0 ? 'synthetic-model' : '', { panelId: panel.id, name: null });
    }
    made.push({ i, legacy, panel: panel.id });
  }
  const items = await api.store.listLibrary('generation');
  // Place some: the first on page 1, then page 2, crossing every section.
  let placedCount = 0;
  const legacyItems = items.filter((g) => /^IMG_/.test(g.record.importedFile ?? ''));
  const targets = panels.filter((p, k) => k % 2 === 0).slice(0, place);
  for (const [k, p] of targets.entries()) {
    const g = k < 3 ? legacyItems[k] : items[k];
    if (!g) continue;
    if (p.page && p.page !== st.page) api.setPage(p.page);
    api.select(p.id);
    await api.placeGenerated(g);
    placedCount++;
  }
  api.setPage(pages[0]);
  api.select(null);
  return { items: items.length, placed: placedCount, pages: pages.length, panels: panels.length };
}
