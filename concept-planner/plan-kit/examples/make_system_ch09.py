import json, re, hashlib, subprocess
P='concept-art/engine/plans/CH-09-genetics-r01'
md=open(P+'.md').read()
SRC=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip()
identity=("A tiny plush bear of honey-tan nubbly felt, the accepted bear line (CH-05 Hatchling, CH-30 Budling, CH-31 Bloom) drawn as the accepted sheets do: very round, round rose-lined ears, cream muzzle and belly, large dark oval eyes, broad soft paws, a small round cream pom-pom tail, never bushy. "
 "It shows how two people's charts set its look: felt leaning a third toward each person's element colour (fire peach, earth sage, air butter, water lavender); each person's Venus shape in the ear on their side (tapered teardrops, rounded leaves, soft scallops, flowing waves); a Moon mark (rosier cheeks, cheek freckles, crown spots, a gold forehead crescent); a Mars tail (short, curled up, long sweep); one wing bud and one wing per person; and the strongest contact's wing pattern (half spots, threaded paired stars, interlocking rounded diamonds, three-point triangle, facing crescents). Every chart invented; no glyphs, text or real data.")
refs=["design/playable-slice-decisions.md","design/game-design.md","game/src/core/hatching.js","concept-art/companions/CH-05-bear-family.png","concept-art/companions/CH-30-bear-budling.png","concept-art/companions/CH-31-bear-bloom.png",
 "concept-art/companions/model-views/CH-05-hatchling-model-views.png","concept-art/companions/CH-09-what-the-charts-change.png","concept-art/engine/plans/CH-05-hatchling-turnaround-r01.md",
 "concept-art/engine/plans/CH-30-turnaround-r01.md","concept-art/engine/plans/CH-31-turnaround-r01.md","concept-art/studio/templates/system-study.layout.json"]
brief={"code":"CH-09","revision":1,"category":"companion","title":"What the Charts Change — genetics",
 "references":[{"path":p,"commit":SRC} for p in refs],"identity":identity,
 "materials":"Honey-tan nubbly wool felt with hand stitching; cream felt muzzle, belly and pom-pom; rose ear linings; embroidered thread ornaments and marks; gold crescent; leaf-shaped felt buds and wings with embroidered patterns. Matte, visible fibre.",
 "scale":"Hatchling 100%, Budling 125%, Bloom 150% on one ground line (D-026); cases at one scale each.",
 "states":"Three stages of one couple's bear; felt, Venus, Moon, Mars, bud and wing-pattern cases; conditions for shared elements, matching Moons, unknown birth time, planet motifs and growth without rerolling.",
 "clearances":"Ornaments ride on the ears; marks never move with expression; motifs never cover the aspect pattern.",
 "variation":"Every combination of the four elements, five aspect patterns and three tails; the bear stands in for all four families.",
 "sourceStatus":"Rules from D-025 (founder-accepted on iPhone, December 9) and D-026 with game design §4 and §6; CH-05, CH-30 and CH-31 accepted. The old CH-09 sheet preserved as history. Plan approved under D-066 and the founder's direction of 2026-12-21. No game change."}
json.dump(brief,open(P+'.json','w'),indent=2,ensure_ascii=False); open(P+'.json','a').write('\n')
EX_ART="Text, letters, numbers, astrological glyphs or symbols, chart wheels, real names, dates or places, a bushy tail, a belly star, grey or moss coats, claws. Labels come from Studio."
EX_DIAG="Shading, illustration inside the drawing, glyphs, real chart data, names or dates. Labels come from Studio."
panels={}
sec=md.split('### 4. Exact Studio arrangement')[1].split('### 5.')[0]
for m in re.finditer(r'^- \*\*(.+?)\*\* \((supplied|generate)(?:, wide)?; `([^`]+)`\): (.+)$',sec,re.M):
    label,mode,pid,subj=m.groups()
    panels[pid]={"mode":mode,"label":label.upper(),"required":True,"subject":subj,"purpose":label,"from":"CH-09 genetics plan §4","references":['hatchling','budling','bloom'] if mode=='generate' else ['old'],"exclude":EX_ART if mode=='generate' else EX_DIAG}
hero='system.overview.overview'
for pid,p in panels.items():
    if p['mode']=='generate' and pid!=hero: p['match']=[hero]
R={'system.cases.case-1':['hatchling','model'],'system.cases.case-2':['hatchling','budling'],'system.cases.case-3':['hatchling'],'system.cases.case-4':['hatchling','model'],
 'system.cases.case-5':['budling'],'system.cases.case-6':['bloom']}
for k,v in R.items(): panels[k]['references']=v
print(len(panels))
sw=[('Fire peach','#FF9F86','STAR_COLOURS.fire, game/src/core/hatching.js.'),('Earth sage','#98CC86','STAR_COLOURS.earth.'),('Air butter','#FFD866','STAR_COLOURS.air.'),('Water lavender','#AD94EA','STAR_COLOURS.water.'),
 ('Honey wool','#C99B68','The accepted CH-30 sheet\'s own; not final.'),('Oatmeal cream','#F1DFC4','The accepted CH-30 sheet\'s own; not final.'),
 ('Moon gold','#EBD6A4','Starlight Gold, accepted CH-29 sheet; the air-Moon crescent; not final.'),('Thread','#8A6A4A','Embroidery and stitching thread; not final.')]
def ref(i,p,role,req=True): return {"id":i,"path":p,"role":role,"required":req}
guide={"format":"wsh-studio-panel-guide","version":1,"plan":"CH-09-genetics-r01","planSha256":hashlib.sha256(open(P+'.md','rb').read()).hexdigest(),
 "family":"system-study@1","author":"Claude Code",
 "layout":{"counts":{"cases":6,"comparison":4,"materials":8,"conditions":5},"hiddenPages":[]},
 "consistency":identity,
 "swatches":{f"system.materials.swatch-{i+1}":{"name":n,"hex":h,"valueSource":v} for i,(n,h,v) in enumerate(sw)},
 "references":[
  ref("hatchling","concept-art/companions/CH-05-bear-family.png","Bear family sheet; the top row is the Hatchling. Use for face, felt and colour, with a round pom-pom tail, not the bushy one."),
  ref("model","concept-art/companions/model-views/CH-05-hatchling-model-views.png","Clay views of the accepted bear Hatchling model, for shape.",False),
  ref("budling","concept-art/companions/CH-30-bear-budling.png","Accepted bear Budling."),
  ref("bloom","concept-art/companions/CH-31-bear-bloom.png","Accepted bear Bloom; its leaf wings carry the patterns."),
  ref("old","concept-art/companions/CH-09-what-the-charts-change.png","The old CH-09 sheet, history only: for layout ideas, not for its traits.",False)],
 "text":{"system.header.title":"CH-09 — What the Charts Change",
  "system.header.kicker":"CELESTIAL FOLKCRAFT · SYSTEMS",
  "system.sidebar.system-text":"Two charts, one creature. Each trait comes from one placement or contact, and each can be traced back to it.",
  "system.sidebar.rules-text":"Set once at hatching, grown, never rerolled. Felt leans a third. Each Venus on its own side. All aspects equally desirable.",
  "system.sidebar.read-text":"Look Closer names where each trait came from; See the connection opens Our chart on that Moon, Mars contact or aspect.",
  "system.sidebar.sources-text":"CH-09 genetics r01 · D-025, D-026, game design §4 and §6 · CH-05, CH-30, CH-31 · invented charts only · approved under D-066.",
  "conditions.production-notes.text":"Every chart is invented. The bear stands in for all four families; the fox, bunny and axolotl turnarounds show the same rules on their own anatomy. Felt, Moon marks and tails are in the game (D-025); Venus ornaments, buds and wing patterns are designed, not all built."},
 "groups":{},"panels":panels,
 "open":["Planet motifs are named in game design §6 but not yet designed.","Venus ornaments, buds and wing patterns are not all in the game yet."]}
json.dump(guide,open(P+'.guide.json','w'),indent=2,ensure_ascii=False); open(P+'.guide.json','a').write('\n')
