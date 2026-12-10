// Shared by the browser and the Worker; no other imports.
// Founder holds come from holds.json through the published production index, never from code: a hold names
// asset codes, and a sheet whose code or assignment starts with one of them is held.
export function holdFor(holds, ...ids) {
  const esc = (c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const h of holds ?? []) for (const c of h.codes ?? []) {
    const re = new RegExp('^' + esc(String(c)) + '(?![A-Za-z0-9])');
    if (ids.some((v) => re.test(String(v ?? '')))) return h;
  }
  return null;
}
