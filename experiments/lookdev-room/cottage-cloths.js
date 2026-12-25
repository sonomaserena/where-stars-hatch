// Four jars for the cottage (ARC-001) and its stove (FUR-015), from crosswalk task x9tmvf, December 25, 2026. They're on trial here:
// the game doesn't know them. Once Serena has said yes, these lines move into game/src/look/textileRegistry.js, their eleven
// checksums into game/build.mjs, and the count in game/test/look.test.js goes from 40 to 51.
// Same numbers as the registry, explained there. The colours are the sheets' own swatches. All three depth maps arrived the
// right way up, so none is turned over
export const COTTAGE = {
  MAT_FIELDSTONE_ROUND: { map: 'mat_fieldstone_round', roughness: 0.90, mean: 0.529, bump: 0.90, sheen: 0.45, tile: 2.4, ao: 0.60, direct: true, fleck: 0.60, wet: 1, color: '#a07d77' },
  MAT_CAST_IRON:        { map: 'mat_cast_iron',        roughness: 0.72, mean: 0.564, bump: 0.12, sheen: 0, tile: 1.2, metalness: 0.30, color: '#4a3f3c' },       // sheet iron, with seams and rivets the stove doesn't have, so it's pressed nearly flat
  MAT_SHINGLE_ROUND:    { map: 'mat_shingle_round',    roughness: 0.90, mean: 0.619, bump: 0.60, sheen: 0.50, tile: 1.2, ao: 0.65, direct: true, fleck: 0.70, snow: 1, color: '#c96872' },
  MAT_WOOD_PLANKS:      { map: 'mat_wood_planks',      roughness: 0.76, mean: 0.284, bump: 1.00, sheen: 0.10, tile: 1.6, ao: 1.60, direct: true, crevice: 0.5, wet: 1, color: '#eca140' },
};
