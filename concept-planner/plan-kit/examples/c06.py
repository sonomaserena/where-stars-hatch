ID='CH-06-hatchling-turnaround-r01'; SRC='8ef4054'; TITLE='CH-06 — Bunny Hatchling'; FROM='CH-06 hatchling turnaround plan §4'; DETAILS=4
IDENTITY=("The accepted bunny Hatchling, shaped exactly as the founder-accepted in-game model (see the model views) and coloured as the CH-06 family sheet: a tiny, compact, plump sitting bunny, the very round head nearly as wide as the body, very full cheeks, tiny front paws held together, round back feet, tall upright ears set close, a small round pom-pom tail; pearl-white felt with stitched seams down the face, crown, back and ear rims; pink ear linings and blush; large dark oval eyes, tiny pink nose, small w-shaped mouth. No wing buds. "
 "Inherited traits for the CH-28 couple: left ear lined with tiny embroidered tapered teardrops, right ear with tiny soft scallops; deeper rosy cheeks (both Moons fire); short round pom-pom tail. Celestial Folkcraft felt, parchment ground, soft neutral light. No text.")
REFS=["concept-art/companions/model-views/CH-06-hatchling-model-views.png","assets/hatchlings/hatchling-bunny.glb","concept-art/companions/CH-06-bunny-family.png",
 "concept-art/companions/CH-28-bunny-budling.png","concept-art/engine/plans/CH-28-turnaround-r01.md","design/game-design.md","design/playable-slice-decisions.md","game/src/core/hatching.js","concept-art/studio/templates/character-turnaround.layout.json"]
BRIEF={"code":"CH-06","revision":1,"category":"companion","title":"Bunny Hatchling — turnaround",
 "materials":"Pearl-white wool felt with hand stitching; pink felt ear linings; tiny embroidered thread ornaments; a soft fluffy pom-pom. Matte, visible fibre.",
 "scale":"The Hatchling is the 100% base for the bunny line (game design §5). Shape from the accepted model; real height an estimate until measured in game; a player doll's shoe and the opened felt egg for size.",
 "states":"Sitting turnaround; ear twitch; tiny hop; curled up asleep; beside its opened egg.",
 "clearances":"Ears separate at the roots; paws off the belly; tail root clear; a tiny sweater with the tail free and the ears outside.",
 "variation":"Four Venus ear ornaments by element and side; four Moon marks; three Mars tail forms; felt leaning a third toward any two element colours.",
 "sourceStatus":"Shape from the founder-accepted hatchling-bunny.glb (D-016, accepted on iPhone November 28); look from the CH-06 family sheet; genetics per D-025 and game design §4. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."}
EX_ART="Text, letters, numbers, astrological glyphs, floppy ears, wing buds or wings, the same ornament in both ears, a shape that departs from the model views, claws. Labels come from Studio."
DEFREF=['model','family']
PREF={'identity.scale.lineup':['family','model','player'],'identity.clearance.clothing':['model','birdsong'],'identity.details.detail-4':['family']}
GREFS=[("model","concept-art/companions/model-views/CH-06-hatchling-model-views.png","Clay renders of the founder-accepted in-game bunny Hatchling model, front, three-quarter, side and back. Match this shape exactly.",True),
 ("family","concept-art/companions/CH-06-bunny-family.png","Founder-supplied bunny family sheet; the top row is the Hatchling. Use for face, felt and colour.",True),
 ("budling","concept-art/companions/CH-28-bunny-budling.png","Accepted bunny Budling, for lineage continuity only.",False),
 ("player","concept-art/wardrobe/CH-10-player-base-and-skin-tones.png","Player base, for the shoe at the edge of the scale panel.",False),
 ("birdsong","concept-art/characters/CH-02-mrs-birdsong.png","Mrs. Birdsong's knitting, for the sweater fit diagram.",False)]
SW=[('Pearl felt','#F8DCC2','Sampled from the accepted CH-28 sheet; not final.'),('Ear pink','#EEB39F','Sampled from the accepted CH-28 inner ear; not final.'),
 ('Eye brown','#583D29','Sampled from the accepted CH-28 eye; not final.'),('Fire peach','#FF9F86','STAR_COLOURS.fire, game/src/core/hatching.js.'),
 ('Earth sage','#98CC86','STAR_COLOURS.earth, game/src/core/hatching.js.'),('Air butter','#FFD866','STAR_COLOURS.air, game/src/core/hatching.js.'),
 ('Water lavender','#AD94EA','STAR_COLOURS.water, game/src/core/hatching.js.')]
OPEN=["The model views are untextured clay renders for shape only."]
