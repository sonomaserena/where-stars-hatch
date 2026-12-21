ID='CH-04-hatchling-turnaround-r01'; SRC='ee8949c'; TITLE='CH-04 — Fox Hatchling'; FROM='CH-04 hatchling turnaround plan §4'; DETAILS=4
IDENTITY=("The accepted fox Hatchling, shaped exactly as the founder-accepted in-game model (see the model views) and coloured as the CH-04 family sheet: a tiny, compact sitting fox, the big round head wider than the body, full cheeks, large upright pointed ears with tufted inner fur, short front legs together, small round feet, a big soft brush tail; warm apricot nubbly felt with ember shading and stitched seams down the face, crown and back; a cream face mask, cream ear tufts, a small cream chest bib, cocoa socks and a cream tail tip; large dark eyes, a small dark nose, a gentle smile, soft blush. No wing buds. "
 "Inherited traits for the CH-34 couple: left ear tuft embroidered with tiny tapered teardrops, right with tiny flowing waves; a small gold crescent on the forehead (air Moon); the brush tail curled up behind it. Celestial Folkcraft felt, parchment ground, soft neutral light. No text.")
REFS=["concept-art/companions/model-views/CH-04-hatchling-model-views.png","assets/hatchlings/hatchling-fox.glb","concept-art/companions/CH-04-fox-family.png",
 "concept-art/companions/CH-34-fox-budling.png","concept-art/engine/plans/CH-34-turnaround-r01.md","design/game-design.md","design/playable-slice-decisions.md","game/src/core/hatching.js","concept-art/studio/templates/character-turnaround.layout.json"]
BRIEF={"code":"CH-04","revision":1,"category":"companion","title":"Fox Hatchling — turnaround",
 "materials":"Apricot nubbly wool felt with ember shading and hand stitching; cream mask, ear tufts, bib and tail tip; cocoa socks; tiny embroidered thread ornaments; a small gold felt crescent. Matte, visible fibre.",
 "scale":"The Hatchling is the 100% base for the fox line (game design §5). Shape from the accepted model; real height an estimate until measured in game; a player doll's shoe and the opened felt egg for size.",
 "states":"Sitting turnaround; curious head tilt; tiny pounce; curled asleep in its tail; beside its opened egg.",
 "clearances":"Ears separate at the roots; front legs off the bib; tail root clear of the haunch; a tiny sweater with the tail free and the ears outside.",
 "variation":"Four Venus ear ornaments by element and side; four Moon marks; three Mars tail forms; felt leaning a third toward any two element colours.",
 "sourceStatus":"Shape from the founder-accepted hatchling-fox.glb (D-016); look from the CH-04 family sheet; genetics per D-025 and game design §4. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."}
EX_ART="Text, letters, numbers, astrological glyphs, wing buds or wings, the same ornament in both ears, a shape that departs from the model views apart from the curled tail, claws, a pointed adult muzzle. Labels come from Studio."
DEFREF=['model','family']
PREF={'identity.scale.lineup':['family','model','player'],'identity.clearance.clothing':['model','birdsong'],'identity.details.detail-4':['family']}
GREFS=[("model","concept-art/companions/model-views/CH-04-hatchling-model-views.png","Clay renders of the founder-accepted in-game fox Hatchling model, front, three-quarter, side and back. Match this shape exactly; only the tail is curled up, per the couple's Mars.",True),
 ("family","concept-art/companions/CH-04-fox-family.png","Founder-supplied fox family sheet; the top row is the Hatchling. Use for face, felt and colour.",True),
 ("budling","concept-art/companions/CH-34-fox-budling.png","Accepted fox Budling, for lineage continuity only.",False),
 ("player","concept-art/wardrobe/CH-10-player-base-and-skin-tones.png","Player base, for the shoe at the edge of the scale panel.",False),
 ("birdsong","concept-art/characters/CH-02-mrs-birdsong.png","Mrs. Birdsong's knitting, for the sweater fit diagram.",False)]
SW=[('Apricot felt','#D99156','Sampled from the accepted CH-34 sheet; not final.'),('Ember shade','#B86B39','Sampled from the accepted CH-34 sheet; not final.'),
 ('Cream','#F4DFC0','Sampled from the accepted CH-34 mask and tufts; not final.'),('Cocoa','#79513C','Sampled from the accepted CH-34 socks; not final.'),
 ('Fire peach','#FF9F86','STAR_COLOURS.fire, game/src/core/hatching.js.'),('Earth sage','#98CC86','STAR_COLOURS.earth, game/src/core/hatching.js.'),
 ('Air butter','#FFD866','STAR_COLOURS.air, game/src/core/hatching.js.'),('Water lavender','#AD94EA','STAR_COLOURS.water, game/src/core/hatching.js.')]
OPEN=["The model views are untextured clay renders for shape only.","The model's tail sweeps down beside it; the curled-up tail is this couple's Mars, so the model's tail stands for one of the three forms."]
