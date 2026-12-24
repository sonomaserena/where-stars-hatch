// The textile library: which maps each cloth uses, and its numbers. The maps are in assets/textures/pbr/, untouched,
// with their sources and licences in manifest.json. Every normal map is OpenGL.
//
//   roughness   the average the cloth should have. A map's own average (`mean`, measured) is divided out first, so 0.92
//               means 0.92 whichever map it came with, and the map only adds the variation
//   aoFlip      this map arrived inside out, with raised strands dark and grooves light. The shader turns it over, starting
//               from the given value (the map's own darkest point), so the tops of the strands stay fully lit
//   snow, season, wet   how much of each the cloth takes, 0 to 1
export const TEXTILES = {
  MAT_FELT_BODY:    { map: 'mat_felt_body',    roughness: 0.92, mean: 0.818, bump: 0.35, sheen: 0.75, tile: 4 },
  MAT_KNIT_CHUNK:   { map: 'mat_knit_chunk',   roughness: 0.88, mean: 0.862, bump: 0.85, sheen: 0.65, tile: 6, ao: 1 },
  MAT_YARN_BRAID:   { map: 'mat_yarn_braid',   roughness: 0.90, mean: 0.650, bump: 1.00, sheen: 0.70, tile: 3, ao: 0.65, aoFlip: 0.545, snow: 1 },
  MAT_FABRIC_WOVEN: { map: 'mat_fabric_woven', roughness: 0.85, mean: 0.663, bump: 0.45, sheen: 0.35, tile: 8 },
  MAT_LEATHER_MATTE:{ map: 'mat_leather_matte',roughness: 0.72, mean: 0.593, bump: 0.40, sheen: 0.20, tile: 4, wet: 1 },
  MAT_WOOD_PAINTED: { map: 'mat_wood_painted', roughness: 0.78, mean: 0.482, bump: 0.50, sheen: 0.10, tile: 2, wet: 1 },
  MAT_WICKER_REED:  { map: 'mat_wicker_reed',  roughness: 0.86, mean: 0.603, bump: 0.90, sheen: 0.25, tile: 5, ao: 0.65, aoFlip: 0.373, snow: 1 },
  MAT_MOSS_TERRAIN: { map: 'mat_moss_terrain', roughness: 0.95, mean: 0.609, bump: 0.65, sheen: 0.80, tile: 10, snow: 1, season: 1 },
  MAT_METAL_MUTED:  { map: 'mat_metal_muted',  roughness: 0.45, mean: 0.469, bump: 0.30, sheen: 0, tile: 4, metalness: 0.65 },       // no bump or tile was given for this one
};
export const TEX_SNOW_OVERLAY = { normal: 'tex_snow_overlay_normal.jpg', roughness: 'tex_snow_overlay_roughness.jpg' };
export const filesOf = t => [t.map + '_normal.jpg', t.map + '_roughness.jpg', ...(t.ao ? [t.map + '_ao.jpg'] : [])];
export const ALL_FILES = [...Object.values(TEXTILES).flatMap(filesOf), ...Object.values(TEX_SNOW_OVERLAY)];

// the eight approved skin tones, read off the swatches on CH-10-player-base-and-skin-tones.png
export const SKIN_TONES = [['Very light', '#fcd7b0'], ['Light', '#f4c493'], ['Light medium', '#ecb27a'], ['Medium', '#e2a367'], ['Warm tan', '#df9652'], ['Brown', '#bf7844'], ['Dark brown', '#a7673a'], ['Deep', '#895537']];
