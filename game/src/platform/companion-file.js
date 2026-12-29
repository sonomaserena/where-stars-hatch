// Unpack and check a companion model before painting its felt.

export async function readCompanion(id) {
  const { bytes: out, meta } = await window.__asset(id);   // waits for the page, or fetches the file
  let check = 'not checked';
  try {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out));
    const hex = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hex === meta.sha256 ? 'matches the recorded file' : 'DOES NOT MATCH (' + hex.slice(0, 12) + ')';
  } catch { check = 'could not be checked in this browser'; }
  return { bytes: out, check, total: out.length, name: meta.name };
}
