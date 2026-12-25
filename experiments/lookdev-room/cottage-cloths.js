// The cottage's one new jar (ARC-001): honey planks, for its floors and its lavender door. It's still on trial, so the game doesn't
// know it. Once Serena has passed the cottage on her phone, this line moves into game/src/look/textileRegistry.js, its three
// checksums into game/build.mjs, and the count in game/test/look.test.js goes from 40 to 43.
// Three others came with it (crosswalk x9tmvf) and she turned them down on December 25, 2026: round fieldstone, cast iron and a round
// shingle. The stones and shingles are modelled now, in plain felt. The Mars stove (FUR-015) will be MAT_METAL_MUTED, dyed
// #4a3f3c, at a roughness near 0.72 and a metalness near 0.25.
// Same numbers as the registry, explained there. The depth map arrived the right way up, so it isn't turned over.
export const COTTAGE = {
  MAT_WOOD_PLANKS: { map: 'mat_wood_planks', roughness: 0.76, mean: 0.284, bump: 1.00, sheen: 0.10, tile: 1.6, ao: 1.60, direct: true, crevice: 0.5, wet: 1, color: '#eca140' },
};
