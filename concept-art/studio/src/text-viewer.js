// A full-screen, phone-friendly view of a long text: every word visible and selectable, Copy all, and Save or share
// as a plain-text file. Opened by View guide request, and automatically whenever a copy is refused, so the text is
// always reachable. Every button acts directly inside its own tap, as Safari requires.
import { copyToClipboard } from './clipboard.js';

export function createTextViewer({ esc, toast }) {
  let current = null;

  function el() {
    let d = document.getElementById('text-viewer');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'text-viewer'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    return d;
  }

  // title: what the text is; note: why it is shown (e.g. copying was blocked); filename for Save or share.
  function show(title, text, { note = '', filename = 'studio-text.txt' } = {}) {
    current = { title, text, filename };
    const d = el();
    d.setAttribute('aria-label', title);
    d.innerHTML = `<div class="tv-card">
      <header><b>${esc(title)}</b><button id="tv-close" class="ghost">Close</button></header>
      ${note ? `<p class="tv-note" role="status">${esc(note)}</p>` : ''}
      <textarea id="tv-text" readonly spellcheck="false" aria-label="${esc(title)}, full text">${esc(text)}</textarea>
      <p class="muted tv-meta">${text.length.toLocaleString()} characters · touch and hold to select part of it</p>
      <footer><button id="tv-copy" class="primary">Copy all</button><button id="tv-select">Select all</button><button id="tv-save">Save or share as a file</button></footer></div>`;
    d.hidden = false;
    document.getElementById('tv-text').scrollTop = 0;
  }

  function selectAll() {
    const t = document.getElementById('tv-text');
    t.focus({ preventScroll: true });
    t.setSelectionRange(0, t.value.length);
  }

  function save() {
    const { text, filename, title } = current;
    const blob = new Blob([text], { type: 'text/plain' });
    let file = null;
    try { file = new File([blob], filename, { type: 'text/plain' }); } catch { /* older browsers: download below */ }
    if (file && navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file], title }).catch((e) => { if (e?.name !== 'AbortError') download(blob, filename); });
      return;
    }
    download(blob, filename);
  }
  function download(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    toast(`Saved ${filename}`);
  }

  function onClick(e) {
    const b = e.target.closest('button');
    if (!b || !current) return;
    if (b.id === 'tv-close') { el().hidden = true; current = null; }
    else if (b.id === 'tv-select') selectAll();
    else if (b.id === 'tv-save') save();
    else if (b.id === 'tv-copy') {
      // The text is already here, so the copy happens inside this tap.
      copyToClipboard(current.text).then((r) => {
        if (r.ok) toast(`${current?.title ?? 'Text'} copied`);
        else { selectAll(); toast('This browser refused to copy. The whole text is now selected: tap Copy, or use Save or share.'); }
      });
    }
  }

  return { show, get open() { return !!current; } };
}
