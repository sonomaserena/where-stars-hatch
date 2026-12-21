import json,hashlib,copy
P='concept-art/engine/plans/'; ID='CH-06-hatchling-expressions-r01'; SRC='cd1beaedbdf4a60bdca6ab9989ce9e07bc22d914'
fox=json.load(open(P+'CH-04-hatchling-expressions-r02.guide.json'))
g=copy.deepcopy(fox)
md=open(P+ID+'.md','rb').read()
g['plan']=ID; g['planSha256']=hashlib.sha256(md).hexdigest()
g['author']="Claude Code, December 21, 2026, with the r01 plan. Organizes the plan per panel; adds no new content."
ID_TXT=("The same bunny Hatchling in every picture, matching the accepted game model's shape in the model views: tiny compact plump sitting plush bunny of pearl-white felt with stitched seams, the very round head nearly as wide as the body, very full rosy cheeks, tall upright pink-lined ears (left embroidered with tiny teardrops, right with tiny scallops), large dark oval eyes with one white highlight, tiny pink nose, small w mouth, tiny paws together, round back feet, small round pom-pom tail. Ears bend at the middle, never at the roots. No wing buds. "
 "Face panels: front-facing head and shoulders at one scale with eyes on one line and the ear tips in frame. Body panels: one figure scale on one ground line. Matte felt, parchment ground, soft even light.")
g['consistency']=ID_TXT
g['references']=[{"id":"model","path":"concept-art/companions/model-views/CH-06-hatchling-model-views.png","role":"shape: clay renders of the accepted game model hatchling-bunny.glb, four sides","required":True},
 {"id":"ch06","path":"concept-art/companions/CH-06-bunny-family.png","role":"the bunny's face, felt and colour; the sheet the model was made from","required":True},
 {"id":"ch08","path":"concept-art/companions/CH-08-hatchling-expressions.png","role":"the original eight hatchling states and sleepy stretch, bunny row","required":False}]
g['text']={"expressions.header.title":"CH-06 — Bunny Hatchling","expressions.header.kicker":"EXPRESSION SHEET · R01",
 "expressions.footer.status":"CH-06 hatchling-expressions · r01 · Plan approved · Concept target, not gameplay.",
 "expressions.sidebar.character-text":"The bunny Hatchling as the game's model shows it: tiny, round, all ears. Pearl felt, pink ears, rosy cheeks. No wing buds yet.",
 "expressions.sidebar.reading-text":"Fourteen canonical states. The original eight follow CH-08; happy, bashful, confused, proud and pouty are new. The ears carry much of it.",
 "expressions.sidebar.controls-text":"Game today: lids, head roll, ear lift and sway, mouth width, legs. Mouth shapes, wink, gaze and cheek puff are targets beyond the rig.",
 "expressions.sidebar.sources-text":"CH-06 hatchling-expressions r01 · source cd1beae · model views, CH-06, CH-08 and game code inspected.",
 "expressions.expressions.note":"Original states from CH-08 · happy new","strip.strip.note":"Delighted → neutral","strip.strip-b.title":"STARTLED TO NEUTRAL",
 "strip.production-notes.text":"Shared semantic controls with bunny-specific deformation: eyelids, mouth, blush and ears move independently; the ears bend at the middle, never at the roots. Neutral is the return pose for every state. Hatchling anatomy only: no wing buds. Coat, cheeks, ear ornaments and pom-pom never change with expression. Muted and reduced-motion reads require no sound or motion."}
g['open']=["No runtime study of the bunny exists; colour comes from the game's code values, shape from the clay model views.","Open mouth, wink, arc eyes, blush strength, gaze, cheek puff, chest and pom-pom puff go beyond the current rig; extending the model is separate work."]
F="Front-facing head and shoulders, front paws just visible, ear tips in frame, same head size and eye line as NEUTRAL. "
B="Full body, feet on the ground line, same figure scale in every body panel. "
S={'expressions.neutral.neutral':"Front-facing head and shoulders, front paws just visible, ear tips in frame: eyes open and round, small closed mouth, both ears upright. Matches the model views' front.",
'expressions.expressions.expression-1':F+"Bright round open eyes, small open smile, ears up with the tips tilting out.",
'expressions.expressions.expression-2':F+"Eyes closed in upward arcs, wide open smile, ears up.",
'expressions.expressions.expression-3':F+"Eyes wide, small smile, ears pricked tall and turned forward, head slightly tilted.",
'expressions.expressions.expression-4':F+"Eyes closed in downward arcs, head lowered, both ears bent at the middle and folding back over the head, mouth small.",
'expressions.expressions.expression-5':F+"Eyes wide, small round open mouth, ears straight up and stiff; the milder intensity.",
'expressions.expressions.expression-6':F+"Eyes closed in soft upward arcs, small closed smile, ears relaxed with the tips leaning back.",
'expressions.more.more-1':F+"Soft round eyes, gentle smile, deeper blush, head leaning in, one ear tipping toward the viewer.",
'expressions.more.more-2':F+"One eye winking, sly half-smile, one ear up and one bent at the middle.",
'expressions.more.more-3':F+"Upper lids angled down toward the nose, eyes round, small firm mouth, ears tall and still.",
'expressions.more.more-4':F+"Eyes glancing down and aside, deeper blush, both ears folding down in front of the cheeks, one paw near the cheek.",
'expressions.more.more-5':F+"Head tilted, one ear up and one bent sideways at the middle, eyes round, small wavering mouth.",
'expressions.more.more-6':F+"Chin up, eyes half-lidded and pleased, chest out, small smile, ears tall.",
'expressions.more.more-7':F+"Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, ears folded flat back; a gentle sulk, never distress.",
'expressions.body.body-1':B+"Sleepy stretch: front paws raised high, eyes closed, mouth open in a yawn-smile, ears bent back.",
'expressions.body.body-2':B+"Sitting, one ear flicking mid-twitch, the other upright, eyes wide.",
'expressions.body.body-3':B+"A small soft hop, all four feet just off the ground line, paws tucked, ears swept back, delighted face.",
'expressions.body.body-4':B+"Tucked into a round loaf, paws hidden, ears lying along its back, eyes open and content.",
'expressions.mute.muted':B+"One still happy pose: bright eyes, ears up with tips tilting out, chest open. No sound marks or motion lines.",
'expressions.mute.reduced':B+"The sleepy stretch held as a single key pose, paws raised, eyes closed. No motion lines.",
'strip.strip.step-1':F+"Delighted at its peak: eyes squeezed shut, mouth wide open, ears fully up.",
'strip.strip-b.step-b-1':F+"Startled at its strongest: eyes widest, ears straight up and stiff, mouth a small round O, pom-pom puffed.",
'strip.strip-b.step-b-2':F+"Startle easing: ears softening, mouth smaller.",
'strip.strip-b.step-b-4':F+"Nearly neutral: ears upright and relaxed, face soft."}
L={'expressions.body.body-2':("EAR TWITCH","The bunny's ear twitch.","Plan §5 page 1: BODY (2); game design bunny movements"),
 'expressions.body.body-3':("GENTLE HOP","The bunny's gentle hop.","Plan §5 page 1: BODY (3); game design bunny movements"),
 'expressions.body.body-4':("LOAF","The bunny's compact shape, tucked.","Plan §5 page 1: BODY (4); game design bunny compact shape")}
for k,p in g['panels'].items():
  if k in S: p['subject']=S[k]
  else: p['subject']=p['subject'].replace("Front-facing head and shoulders, front paws just visible, same head size and eye line as NEUTRAL. ",F)
  if k in L: p['label'],p['purpose'],p['from']=L[k]
  p['from']=p['from'].replace('Plan §3','Plan §4').replace('§4 page','§5 page') if k not in L else p['from']
  p['references']=['model' if r=='runtime' else 'ch06' if r=='ch04' else r for r in p['references']]
  if 'exclude' in p: p['exclude']="Wing buds, a bushy tail, floppy hatchling ears, text."
  if k=='expressions.mute.muted': p['purpose']="Happy reads with sound off: ears, eyes and posture carry it."
  if k=='expressions.body.body-1': p['from']="Plan §5 page 1: BODY (1); game design: family-specific sleepy stretch"
json.dump(g,open(P+ID+'.guide.json','w'),ensure_ascii=False,indent=2); open(P+ID+'.guide.json','a').write('\n')
b=json.load(open(P+'CH-04-hatchling-expressions-r02.json'))
refs=["AGENTS.md","design/visual-spec.md","design/game-design.md","design/asset-register.json","concept-art/engine/brief.mjs","concept-art/studio/templates/expression-sheet.layout.json",
 "concept-art/companions/model-views/CH-06-hatchling-model-views.png","assets/hatchlings/hatchling-bunny.glb","concept-art/companions/CH-06-bunny-family.png","concept-art/companions/CH-08-hatchling-expressions.png",
 "concept-art/engine/plans/CH-06-hatchling-turnaround-r01.md","concept-art/engine/plans/CH-04-hatchling-expressions-r02.md","game/src/core/creatures.js","game/src/core/expressions.mjs"]
b.update({"code":"CH-06","revision":1,"title":"Bunny Hatchling — expression sheet","references":[{"path":r,"commit":SRC} for r in refs],
 "identity":"The bunny Hatchling as the accepted game model assets/hatchlings/hatchling-bunny.glb (SHA-256 808dada7…) is shaped, per its clay model views, with CH-06 and CH-08 behind it, wearing the CH-28 couple: "+ID_TXT.split(': ',1)[1]+" Fourteen canonical states: neutral, happy, delighted, curious, sleepy, startled/surprised, content, affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.",
 "materials":"Matte pearl felt, no fur shine; glossy dark eyes only. Game reference colours: base #F2E7D5, belly #FFF5E7, inner ear #E9AAA9, tip #FFF8EE, nose #C77F85, blush #ED9BA2, eyes #3b2f4a. Coat, cheeks, pom-pom and ear ornaments are chart-driven and never change with expression.",
 "scale":"Front-facing head-and-shoulders framing for every face panel at one scale and camera, eyes on one line, ear tips in frame; full-body panels at one figure scale on one ground line. Head about 50% of body height excluding ears.",
 "states":"Neutral reference; 6 + 7 expression panels; four body poses (sleepy stretch, ear twitch, gentle hop, loaf); a muted happy still and a reduced-motion held sleepy-stretch pose; two five-step strips, delighted to neutral and startled to neutral.",
 "clearances":"Character reference, not a physical asset. The model exists with four leg chains and ears that sway at the middle joints, never the roots; the game drives lid, head roll, ear lift and mouth width, plus breathing, tail, ear sway and a reduced-motion hold. Mouth shapes, wink, gaze, cheek puff and pom-pom puff are targets beyond the rig.",
 "variation":"Lid and mouth curves, smile size, ear bend and blush strength may be refined, keeping states distinct, CH-08's face language and the model's identity. Changing the state list, framing, anatomy or colours needs a new revision.",
 "sourceStatus":"Model views, CH-06, CH-08 and game code inspected firsthand by Claude Code at cd1beae. Pattern from the founder-approved CH-04-hatchling-expressions r02. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."})
json.dump(b,open(P+ID+'.json','w'),ensure_ascii=False,indent=2); open(P+ID+'.json','a').write('\n')
