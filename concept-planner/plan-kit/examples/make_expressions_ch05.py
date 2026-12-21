import json,hashlib,copy
P='concept-art/engine/plans/'; ID='CH-05-hatchling-expressions-r01'; SRC='5840c8fa7fdc79739a6bc6adfbec274003274b56'
fox=json.load(open(P+'CH-04-hatchling-expressions-r02.guide.json'))
g=copy.deepcopy(fox)
md=open(P+ID+'.md','rb').read()
g['plan']=ID; g['planSha256']=hashlib.sha256(md).hexdigest()
g['author']="Claude Code, December 21, 2026, with the r01 plan. Organizes the plan per panel; adds no new content."
ID_TXT=("The same bear Hatchling in every picture, matching the accepted game model's shape in the model views: tiny, compact, very round sitting plush bear cub of honey-tan nubbly felt with stitched seams, the big round head about as wide as the body, full cheeks, round rose-lined ears set high (the one on its right embroidered with tiny rounded leaves, the one on its left with tiny scallops), a small gold crescent embroidered on the forehead, cream oval muzzle and belly patch, large dark oval eyes with one white highlight, small dark nose, gentle smile, soft blush, broad soft paws, a small round cream pom-pom tail, never bushy. The round ears barely move. No wing buds. "
 "Face panels: front-facing head and shoulders at one scale with eyes on one line. Body panels: one figure scale on one ground line. Matte felt, parchment ground, soft even light.")
g['consistency']=ID_TXT
g['references']=[{"id":"model","path":"concept-art/companions/model-views/CH-05-hatchling-model-views.png","role":"shape: clay renders of the accepted game model hatchling-bear.glb, four sides; replace its bushy tail with the round pom-pom","required":True},
 {"id":"ch05","path":"concept-art/companions/CH-05-bear-family.png","role":"the bear's face, felt, colour and movements; the sheet the model was made from","required":True},
 {"id":"ch08","path":"concept-art/companions/CH-08-hatchling-expressions.png","role":"the original eight hatchling states and sleepy stretch, bear row","required":False}]
g['text']={"expressions.header.title":"CH-05 — Bear Hatchling","expressions.header.kicker":"EXPRESSION SHEET · R01",
 "expressions.footer.status":"CH-05 hatchling-expressions · r01 · Plan approved · Concept target, not gameplay.",
 "expressions.sidebar.character-text":"The bear Hatchling as the game's model shows it: the roundest, slowest and steadiest. Honey felt, cream muzzle, gold crescent. No wing buds yet.",
 "expressions.sidebar.reading-text":"Fourteen canonical states. The original eight follow CH-08; happy, bashful, confused, proud and pouty are new. The face and big head carry it; the ears barely move.",
 "expressions.sidebar.controls-text":"Game today: lids, head roll, ear lift, mouth width, hind-foot step. Mouth shapes, wink, gaze, cheek puff and front-paw poses are targets beyond the rig.",
 "expressions.sidebar.sources-text":"CH-05 hatchling-expressions r01 · source 5840c8f · model views, CH-05, CH-08 and game code inspected.",
 "expressions.expressions.note":"Original states from CH-08 · happy new","strip.strip.note":"Delighted → neutral","strip.strip-b.title":"STARTLED TO NEUTRAL",
 "strip.production-notes.text":"Shared semantic controls with bear-specific deformation: eyelids, mouth, blush, cheeks and head carry the feeling; the round ears barely move. Neutral is the return pose for every state. Hatchling anatomy only: no wing buds. Coat, ear ornaments, forehead crescent and pom-pom never change with expression. Muted and reduced-motion reads require no sound or motion."}
g['open']=["No runtime study of the bear exists; colour comes from the game's code values, shape from the clay model views.","Open mouth, wink, arc eyes, blush strength, gaze, cheek puff, chest and front-paw poses go beyond the current rig; extending the model is separate work."]
F="Front-facing head and shoulders, front paws just visible, same head size and eye line as NEUTRAL. "
B="Full body, feet on the ground line, same figure scale in every body panel. "
S={'expressions.neutral.neutral':"Front-facing head and shoulders, front paws just visible: eyes open and round, small closed smile, ears round and upright, gold crescent on the forehead. Matches the model views' front.",
'expressions.expressions.expression-1':F+"Bright round open eyes, small open smile, cheeks lifted.",
'expressions.expressions.expression-2':F+"Eyes closed in upward arcs, wide open smile, cheeks round.",
'expressions.expressions.expression-3':F+"Eyes wide, small smile, the big head tilted, ears turned a little forward.",
'expressions.expressions.expression-4':F+"Eyes closed in downward arcs, the heavy head lowered and nodding, mouth small.",
'expressions.expressions.expression-5':F+"Eyes wide, small round open mouth, head drawn back, ears pricked; the milder intensity.",
'expressions.expressions.expression-6':F+"Eyes closed in soft upward arcs, small closed smile, head settled.",
'expressions.more.more-1':F+"Soft round eyes, gentle smile, deeper blush, head leaning in.",
'expressions.more.more-2':F+"One eye winking, sly half-smile.",
'expressions.more.more-3':F+"Upper lids angled down toward the nose, eyes round, small firm mouth, chin down, both paws planted.",
'expressions.more.more-4':F+"Eyes glancing down and aside, deeper blush, one broad paw near the cheek.",
'expressions.more.more-5':F+"Head tilted the other way, one ear turned out, eyes round, small wavering mouth.",
'expressions.more.more-6':F+"Chin up, eyes half-lidded and pleased, round belly out, small smile.",
'expressions.more.more-7':F+"Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, head low; a gentle sulk, never distress.",
'expressions.body.body-1':B+"Big sleepy stretch: both front paws raised high, eyes closed, mouth open in a wide yawn-smile.",
'expressions.body.body-2':B+"Patting the ground with one broad paw, head down to look, curious eyes.",
'expressions.body.body-3':B+"A slow deliberate step, one back foot forward, head up, calm face.",
'expressions.body.body-4':B+"Sitting back on its rump, both paws resting on its round belly, eyes softly closed, content.",
'expressions.mute.muted':B+"One still happy pose: bright eyes, lifted cheeks, chest open, paws relaxed. No sound marks or motion lines.",
'expressions.mute.reduced':B+"The big stretch held as a single key pose, paws raised, eyes closed. No motion lines.",
'strip.strip.step-1':F+"Delighted at its peak: eyes squeezed shut, mouth wide open, cheeks round.",
'strip.strip-b.step-b-1':F+"Startled at its strongest: eyes widest, head drawn back, ears pricked, mouth a small round O, pom-pom puffed.",
'strip.strip-b.step-b-2':F+"Startle easing: head settling forward, mouth smaller.",
'strip.strip-b.step-b-4':F+"Nearly neutral: head settled, face soft."}
L={'expressions.body.body-1':("BIG STRETCH","The bear's big sleepy stretch, kept from CH-08.","Plan §5 page 1: BODY (1); game design bear big stretches"),
 'expressions.body.body-2':("PAW PAT","The bear's broad soft paws.","Plan §5 page 1: BODY (2); game design bear movements"),
 'expressions.body.body-3':("DELIBERATE STEP","The bear's slow deliberate step.","Plan §5 page 1: BODY (3); game design bear movements"),
 'expressions.body.body-4':("BELLY SIT","The bear's roundness, sitting back.","Plan §5 page 1: BODY (4); the roundest family")}
for k,p in g['panels'].items():
  if k in S: p['subject']=S[k]
  else: p['subject']=p['subject'].replace("Front-facing head and shoulders, front paws just visible, same head size and eye line as NEUTRAL. ",F)
  if k in L: p['label'],p['purpose'],p['from']=L[k]
  p['from']=p['from'].replace('Plan §3','Plan §4').replace('§4 page','§5 page') if k not in L else p['from']
  p['references']=['model' if r=='runtime' else 'ch05' if r=='ch04' else r for r in p['references']]
  if 'exclude' in p: p['exclude']="Wing buds, a bushy tail, text."
  if k=='expressions.mute.muted': p['purpose']="Happy reads with sound off: ears, eyes and posture carry it."
  if k=='expressions.body.body-1': p['from']="Plan §5 page 1: BODY (1); game design: family-specific sleepy stretch"
json.dump(g,open(P+ID+'.guide.json','w'),ensure_ascii=False,indent=2); open(P+ID+'.guide.json','a').write('\n')
b=json.load(open(P+'CH-04-hatchling-expressions-r02.json'))
refs=["AGENTS.md","design/visual-spec.md","design/game-design.md","design/asset-register.json","concept-art/engine/brief.mjs","concept-art/studio/templates/expression-sheet.layout.json",
 "concept-art/companions/model-views/CH-05-hatchling-model-views.png","assets/hatchlings/hatchling-bear.glb","concept-art/companions/CH-05-bear-family.png","concept-art/companions/CH-08-hatchling-expressions.png",
 "concept-art/engine/plans/CH-05-hatchling-turnaround-r01.md","concept-art/engine/plans/CH-04-hatchling-expressions-r02.md","game/src/core/creatures.js","game/src/core/expressions.mjs"]
b.update({"code":"CH-05","revision":1,"title":"Bear Hatchling — expression sheet","references":[{"path":r,"commit":SRC} for r in refs],
 "identity":"The bear Hatchling as the accepted game model assets/hatchlings/hatchling-bear.glb (SHA-256 d8904835…) is shaped, per its clay model views, except its bushy tail, with CH-05 and CH-08 behind it, wearing the CH-30 couple: "+ID_TXT.split(': ',1)[1]+" Fourteen canonical states: neutral, happy, delighted, curious, sleepy, startled/surprised, content, affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.",
 "materials":"Matte honey nubbly felt, no fur shine; glossy dark eyes only. Game reference colours: base #C6955B, belly #F3DFBB, muzzle #F4DBB7, inner ear #96623E, nose #604038, blush #E58D8D, eyes #3b2f4a. Coat, ear ornaments, forehead crescent and pom-pom are chart-driven and never change with expression.",
 "scale":"Front-facing head-and-shoulders framing for every face panel at one scale and camera, eyes on one line; full-body panels at one figure scale on one ground line. Head about 50% of body height excluding ears.",
 "states":"Neutral reference; 6 + 7 expression panels; four body poses (big stretch, paw pat, deliberate step, belly sit); a muted happy still and a reduced-motion held stretch pose; two five-step strips, delighted to neutral and startled to neutral.",
 "clearances":"Character reference, not a physical asset. The model exists with hind-foot steps and still ears; the game drives lid, head roll, ear lift and mouth width, plus breathing, tail, a step and a reduced-motion hold. Mouth shapes, wink, gaze, cheek puff and front-paw poses are targets beyond the rig.",
 "variation":"Lid and mouth curves, smile size, head tilt and blush strength may be refined, keeping states distinct, CH-08's face language and the model's identity. Changing the state list, framing, anatomy or colours needs a new revision.",
 "sourceStatus":"Model views, CH-05, CH-08 and game code inspected firsthand by Claude Code at 5840c8f. Pattern from the founder-approved CH-04-hatchling-expressions r02. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."})
json.dump(b,open(P+ID+'.json','w'),ensure_ascii=False,indent=2); open(P+ID+'.json','a').write('\n')
