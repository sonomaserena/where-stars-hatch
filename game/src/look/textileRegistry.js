// The textile library: which maps each cloth uses, and its numbers. The game and the look-dev room both read this one file,
// so a cloth has one set of numbers wherever it's drawn. The maps are in assets/textures/pbr/, untouched,
// with their sources and licences in manifest.json. Every normal map is OpenGL.
//
//   roughness   the average the cloth should have. A map's own average (`mean`, measured) is divided out first, so 0.92
//               means 0.92 whichever map it came with, and the map only adds the variation
//   aoFlip      this map arrived inside out, with raised strands dark and grooves light. The shader turns it over, starting
//               from the given value (the map's own darkest point), so the tops of the strands stay fully lit
//   direct      the sun respects the depth map too. Without it grooves only darken in the shade
//   crevice, mottle     wood: how far the grain sinks toward warm brown. moss: how far it wanders between warm and cool
//   hair        one of the hair wools. Fetched only when somebody asks to see them, and named for the drawer
//   snow, season, wet   how much of each the cloth takes, 0 to 1
export const TEXTILES = {
  MAT_FELT_BODY:    { map: 'mat_felt_body',    roughness: 0.92, mean: 0.818, bump: 0.35, sheen: 0.75, tile: 4, fleck: 0.75 },
  MAT_KNIT_CHUNK:   { map: 'mat_knit_chunk',   roughness: 0.88, mean: 0.862, bump: 1.50, sheen: 0.65, tile: 3, ao: 1.35, direct: true },
  MAT_YARN_BRAID:   { map: 'mat_yarn_braid',   roughness: 0.90, mean: 0.650, bump: 1.00, sheen: 0.70, tile: 3, ao: 0.65, aoFlip: 0.545, snow: 1 },
  MAT_FABRIC_WOVEN: { map: 'mat_fabric_woven', roughness: 0.85, mean: 0.663, bump: 0.45, sheen: 0.35, tile: 8 },
  MAT_LEATHER_MATTE:{ map: 'mat_leather_matte',roughness: 0.72, mean: 0.593, bump: 0.40, sheen: 0.20, tile: 4, wet: 1 },
  MAT_WOOD_PAINTED: { map: 'mat_wood_painted', roughness: 0.78, mean: 0.482, bump: 0.80, sheen: 0.10, tile: 2, wet: 1, crevice: 0.5 },
  MAT_WICKER_REED:  { map: 'mat_wicker_reed',  roughness: 0.86, mean: 0.603, bump: 0.90, sheen: 0.25, tile: 5, ao: 0.65, aoFlip: 0.373, snow: 1 },
  MAT_MOSS_TERRAIN: { map: 'mat_moss_terrain', roughness: 0.95, mean: 0.609, bump: 0.95, sheen: 0.80, tile: 10, snow: 1, season: 1, mottle: 0.5 },
  MAT_METAL_MUTED:  { map: 'mat_metal_muted',  roughness: 0.60, mean: 0.469, bump: 0.30, sheen: 0, tile: 4, metalness: 0.65 },       // no bump or tile was given for this one
  // Hard things, so no sheen, which also means no fuzz and no felt grain. The task gave no numbers for these two: they're set by eye.
  // The stone is straight-jointed paving (PavingStones128), not rounded cobbles. Its depth map arrived the right way up
  MAT_STONE_COBBLE: { map: 'mat_stone_cobble', roughness: 0.90, mean: 0.527, bump: 1.20, sheen: 0, tile: 2, ao: 0.65, wet: 1, color: '#a89c8b' },
  MAT_PLASTER_CLAY: { map: 'mat_plaster_clay', roughness: 0.92, mean: 0.790, bump: 0.80, sheen: 0, tile: 2, wet: 1, color: '#bd7b58' },
  // The wool of the hair. Shape comes from the model: on CH-11 a braid or a loc is a thick rope, and this is only the fibre on it
  MAT_HAIR_COILS_TIGHT:  { map: 'mat_hair_coils_tight',  roughness: 0.93, mean: 0.657, bump: 1.40, sheen: 0.50, tile: 0.9, ao: 1.2, direct: true, hair: 'Tight coils', color: '#76523f' },
  MAT_HAIR_CURLS_DEFINED:{ map: 'mat_hair_curls_defined',roughness: 0.91, mean: 0.702, bump: 1.40, sheen: 0.50, tile: 1.3, ao: 0.9, direct: true, hair: 'Defined curls', color: '#76523f' },
  MAT_HAIR_BRAIDS:       { map: 'mat_hair_braids',       roughness: 0.91, mean: 0.623, bump: 1.40, sheen: 0.50, tile: 0.5, ao: 1.2, direct: true, hair: 'Braids', color: '#76523f' },
  MAT_HAIR_LOCS_TWISTS:  { map: 'mat_hair_locs_twists',  roughness: 0.93, mean: 0.651, bump: 1.00, sheen: 0.50, tile: 2.4, ao: 1, aoFlip: 0.455, direct: true, hair: 'Locs and twists', color: '#76523f' },
  // Honey planks, for the cottage's floors and its lavender door (ARC-001, D-134). The depth map arrived the right way up
  MAT_WOOD_PLANKS:  { map: 'mat_wood_planks',  roughness: 0.76, mean: 0.284, bump: 1.00, sheen: 0.10, tile: 1.6, ao: 1.60, direct: true, crevice: 0.5, wet: 1, color: '#eca140' },
};
export const TEX_SNOW_OVERLAY = { normal: 'tex_snow_overlay_normal.jpg', roughness: 'tex_snow_overlay_roughness.jpg' };
export const filesOf = t => [t.map + '_normal.jpg', t.map + '_roughness.jpg', ...(t.ao ? [t.map + '_ao.jpg'] : [])];
// what the hosted game calls a map (build.mjs ships them all, and the phone only fetches the ones a cloth asks for)
export const assetOf = file => 'cloth-' + file.replace(/\.\w+$/, '');
export const HAIR = Object.keys(TEXTILES).filter(id => TEXTILES[id].hair), HAIR_FILES = HAIR.flatMap(id => filesOf(TEXTILES[id]));
export const ALL_FILES = [...Object.values(TEXTILES).flatMap(filesOf), ...Object.values(TEX_SNOW_OVERLAY)];

// the eight approved skin tones, read off the swatches on CH-10-player-base-and-skin-tones.png
export const SKIN_TONES = [['Very light', '#fcd7b0'], ['Light', '#f4c493'], ['Light medium', '#ecb27a'], ['Medium', '#e2a367'], ['Warm tan', '#df9652'], ['Brown', '#bf7844'], ['Dark brown', '#a7673a'], ['Deep', '#895537']];
// two of the seven yarn colours on CH-11-collection-r01-page-2.png, mixed so that in this light the hair comes out the colour of the ball
export const HAIR_DYES = [['Black', '#574a45'], ['Dark brown', '#76523f']];
