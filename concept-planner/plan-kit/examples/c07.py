ID='CH-07-hatchling-turnaround-r01'; SRC='669dfff'; TITLE='CH-07 — Axolotl Hatchling'; FROM='CH-07 hatchling turnaround plan §4'; DETAILS=4
IDENTITY=("The accepted axolotl Hatchling, shaped exactly as the founder-accepted in-game model (see the model views) and coloured as the CH-07 family sheet: a tiny sitting plush axolotl, the big round head wider than the body, a broad low smiling face, three feathery gill frills fanned on each side of the head, a small round body sitting upright, short stubby legs with rounded mitten feet, a soft tail fin trailing behind along the ground; soft rose velvety short-pile felt with stitched seams down the face, crown and back; a pale pearl-cream underside; frills in deeper rose with embroidered veins; large dark oval eyes, soft blush. No scales, nothing wet or rubbery. No wing buds. "
 "Inherited traits for the CH-32 couple: lavender freckles across the top of each cheek (water Moon); frills on its left edged in tiny flowing waves, on its right in tiny soft scallops; the tail fin a long low sweep. Celestial Folkcraft plush, parchment ground, soft neutral light. No text.")
REFS=["concept-art/companions/model-views/CH-07-hatchling-model-views.png","assets/hatchlings/hatchling-axolotl.glb","concept-art/companions/CH-07-axolotl-family.png",
 "concept-art/companions/CH-32-axolotl-budling.png","concept-art/engine/plans/CH-32-turnaround-r01.md","design/game-design.md","design/playable-slice-decisions.md","game/src/core/hatching.js","concept-art/studio/templates/character-turnaround.layout.json"]
BRIEF={"code":"CH-07","revision":1,"category":"companion","title":"Axolotl Hatchling — turnaround",
 "materials":"Soft rose velvety short-pile felt with hand stitching; pearl-cream underside; deeper rose gill frills with embroidered veins; tiny embroidered thread ornaments and freckles. Matte, visible fibre; never wet, glossy or scaled.",
 "scale":"The Hatchling is the 100% base for the axolotl line, measured nose to rump (game design §5). Shape from the accepted model; real size an estimate until measured in game; a player doll's shoe and the opened felt egg for size.",
 "states":"Sitting turnaround; happy wiggle; little splash hop; curled asleep around its tail; beside its opened egg.",
 "clearances":"Frills separate from each other and from the cheeks; legs off the belly; tail root clear; a tiny sweater with the frills and tail free.",
 "variation":"Four Venus frill ornaments by element and side; four Moon marks; three Mars tail-fin forms; felt leaning a third toward any two element colours.",
 "sourceStatus":"Shape from the founder-accepted hatchling-axolotl.glb (D-016); look from the CH-07 family sheet; genetics per D-025 and game design §4. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."}
EX_ART="Text, letters, numbers, astrological glyphs, wing buds or wings, a forehead star, scales, claws, a wet, glossy or rubbery look, the same ornament on both sides' frills, a shape that departs from the model views. Labels come from Studio."
DEFREF=['model','family']
PREF={'identity.scale.lineup':['family','model','player'],'identity.clearance.clothing':['model','birdsong'],'identity.details.detail-4':['family']}
GREFS=[("model","concept-art/companions/model-views/CH-07-hatchling-model-views.png","Clay renders of the founder-accepted in-game axolotl Hatchling model, front, three-quarter, side and back. Match this shape exactly.",True),
 ("family","concept-art/companions/CH-07-axolotl-family.png","Founder-supplied axolotl family sheet; the top row is the Hatchling. Use for face, felt and colour.",True),
 ("budling","concept-art/companions/CH-32-axolotl-budling.png","Accepted axolotl Budling, for lineage continuity only.",False),
 ("player","concept-art/wardrobe/CH-10-player-base-and-skin-tones.png","Player base, for the shoe at the edge of the scale panel.",False),
 ("birdsong","concept-art/characters/CH-02-mrs-birdsong.png","Mrs. Birdsong's knitting, for the sweater fit diagram.",False)]
SW=[('Marshmallow pink','#F5D7DF','The accepted CH-32 sheet\'s own; not final.'),('Lotus rose','#E7ABC7','The accepted CH-32 sheet\'s own; not final.'),
 ('Pearl cream','#FFF2EB','The accepted CH-32 sheet\'s own; not final.'),('Petal blush','#E99AB4','The accepted CH-32 sheet\'s own; not final.'),
 ('Fire peach','#FF9F86','STAR_COLOURS.fire, game/src/core/hatching.js.'),('Earth sage','#98CC86','STAR_COLOURS.earth, game/src/core/hatching.js.'),
 ('Air butter','#FFD866','STAR_COLOURS.air, game/src/core/hatching.js.'),('Water lavender','#AD94EA','STAR_COLOURS.water, game/src/core/hatching.js.')]
OPEN=["The model views are untextured clay renders for shape only."]
