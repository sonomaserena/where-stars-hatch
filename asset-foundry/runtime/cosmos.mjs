// V1 remains frozen for saved profiles. Only these public cosmetic categories enter the seed.
const palette = new Set(['#ff9f86','#98cc86','#ffd866','#ad94ea']);
const motifs = ['conjunction','sextile','square','trine','opposition'];
const DAY = 86400000;
export function cosmosV1(profile) {
  const colors = [0,1].map((i) => palette.has(profile?.coat?.[i]) ? profile.coat[i] : ['#e8bd77','#a99bc9'][i]);
  const motif = motifs.includes(profile?.motif?.aspect) ? profile.motif.aspect : 'symbolic';
  let seed = 2166136261;
  for (const c of ['v1',...colors,motif].join('|')) seed = Math.imul(seed ^ c.charCodeAt(0),16777619) >>> 0;
  let state = seed;
  const next = () => ((state = (Math.imul(1664525,state) + 1013904223) >>> 0) / 4294967296);
  const clouds = Array.from({length:3}, () => ({x:next(),y:0.06+next()*0.61,r:0.13+next()*0.14}));
  const stars = Array.from({length:48}, (_,i) => {
    const cloud = clouds[i%3];
    return {x:(1+cloud.x+(next()-0.5)*cloud.r*2)%1,y:cloud.y+(next()-0.5)*cloud.r,r:0.45+next()*0.85};
  });
  return {version:1, seed, colors, motif, clouds, stars};
}
// Cosmetic, repeatable UTC nights. No chart strength or gameplay state changes the frequency.
export function skyEvent(seed, time) {
  if (!Number.isFinite(time)) throw RangeError('Invalid event date');
  const night = ((Math.floor(time/DAY) + (seed>>>0)) % 18 + 18) % 18;
  return ({2:'shooting star',8:'comet',14:'aurora'})[night] || null;
}
