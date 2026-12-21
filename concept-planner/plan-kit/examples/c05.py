ID='CH-05-hatchling-turnaround-r01'; SRC='5fc3260'; TITLE='CH-05 — Bear Hatchling'; FROM='CH-05 hatchling turnaround plan §4'; DETAILS=4
IDENTITY=("The accepted bear Hatchling, shaped as the founder-accepted in-game model (see the model views) and coloured as the CH-05 family sheet: a tiny, compact, very round sitting bear cub, the big round head about as wide as the body, full cheeks, round ears set high with stitched rims, short thick front legs with broad soft paws, round back feet; honey-tan nubbly felt with stitched seams down the face, crown and back; rose ear linings, a cream oval muzzle, a small cream belly patch, cream pads; large dark oval eyes, a small dark nose, a gentle smile, soft blush. No wing buds. "
 "Inherited traits for the CH-30 couple: the ear on its right lined with tiny rounded botanical leaves, the ear on its left with tiny soft scallops; a small gold crescent embroidered on the forehead (air Moon); a short round cream pom-pom tail, not the model's bushy tail. Celestial Folkcraft felt, parchment ground, soft neutral light. No text.")
REFS=["concept-art/companions/model-views/CH-05-hatchling-model-views.png","assets/hatchlings/hatchling-bear.glb","concept-art/companions/CH-05-bear-family.png",
 "concept-art/companions/CH-30-bear-budling.png","concept-art/engine/plans/CH-30-turnaround-r01.md","design/game-design.md","design/playable-slice-decisions.md","game/src/core/hatching.js","concept-art/studio/templates/character-turnaround.layout.json"]
BRIEF={"code":"CH-05","revision":1,"category":"companion","title":"Bear Hatchling — turnaround",
 "materials":"Honey-tan nubbly wool felt with hand stitching; cream muzzle, belly patch, pads and pom-pom; rose ear linings; tiny embroidered thread ornaments; a gold embroidered crescent. Matte, visible fibre.",
 "scale":"The Hatchling is the 100% base for the bear line (game design §5). Shape from the accepted model; real height an estimate until measured in game; a player doll's shoe and the opened felt egg for size.",
 "states":"Sitting turnaround; broad-paw pat; slow wobbly step; curled asleep; beside its opened egg.",
 "clearances":"Ears separate from the crown; front paws off the belly; tail root clear; a tiny sweater with the tail free and the ears outside.",
 "variation":"Four Venus ear ornaments by element and side; four Moon marks; three Mars tail forms; felt leaning a third toward any two element colours.",
 "sourceStatus":"Shape from the founder-accepted hatchling-bear.glb (D-016), except its bushy tail; look from the CH-05 family sheet; genetics per D-025 and game design §4. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."}
EX_ART="Text, letters, numbers, astrological glyphs, wing buds or wings, the same ornament in both ears, a bushy or brush tail, a shape that departs from the model views apart from the tail, claws. Labels come from Studio."
DEFREF=['model','family']
PREF={'identity.scale.lineup':['family','model','player'],'identity.clearance.clothing':['model','birdsong'],'identity.details.detail-4':['family'],'identity.details.detail-3':['budling','model']}
GREFS=[("model","concept-art/companions/model-views/CH-05-hatchling-model-views.png","Clay renders of the founder-accepted in-game bear Hatchling model, front, three-quarter, side and back. Match this shape, but replace its bushy tail with a short round pom-pom.",True),
 ("family","concept-art/companions/CH-05-bear-family.png","Founder-supplied bear family sheet; the top row is the Hatchling. Use for face, felt and colour.",True),
 ("budling","concept-art/companions/CH-30-bear-budling.png","Accepted bear Budling: its round cream pom-pom is the bear's tail.",False),
 ("player","concept-art/wardrobe/CH-10-player-base-and-skin-tones.png","Player base, for the shoe at the edge of the scale panel.",False),
 ("birdsong","concept-art/characters/CH-02-mrs-birdsong.png","Mrs. Birdsong's knitting, for the sweater fit diagram.",False)]
SW=[('Honey wool','#C99B68','The accepted CH-30 sheet\'s own Honey Wool; not final.'),('Oatmeal cream','#F1DFC4','The accepted CH-30 sheet\'s own Oatmeal Cream; not final.'),
 ('Moon gold','#EBD6A4','Starlight Gold from the accepted CH-29 sheet; the air-Moon crescent; not final.'),('Eye brown','#231309','Sampled from the accepted CH-30 eye; not final.'),
 ('Fire peach','#FF9F86','STAR_COLOURS.fire, game/src/core/hatching.js.'),('Earth sage','#98CC86','STAR_COLOURS.earth, game/src/core/hatching.js.'),
 ('Air butter','#FFD866','STAR_COLOURS.air, game/src/core/hatching.js.'),('Water lavender','#AD94EA','STAR_COLOURS.water, game/src/core/hatching.js.')]
OPEN=["The model views are untextured clay renders for shape only.","The in-game model and the family sheet's top row give the Hatchling a bushy tail; the sheet draws the bear's round pom-pom. The model's tail is a separate fix."]
