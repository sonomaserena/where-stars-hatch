import json, re, hashlib, subprocess
P='concept-art/engine/plans/ARC-001-synastry-r01'
md=open(P+'.md').read()
SRC=subprocess.check_output(['git','rev-parse','f3ad2a7']).decode().strip()
identity=("The Hearth Between Two Stars as the pair's chart made into a home, drawn by the same hand as the accepted cottage sheets on parchment: the round cottage furnished exactly as ARC-001-furnished, honey wood, cream plaster and wool, lavender, dusty rose, moss sage and muted brass. "
 "Twelve ordinary anchors stand for the twelve houses (stair-cupboard mirror, bed chests, writing desk, hearth, craft basket, kitchen counter, round table, keepsake chest, bookcase, keepsake shelf, armchairs and poufs, loft nightlights). Ten accepted planetary objects live among them (lamp, nightlights, quill and letters, painted vase, stove, armchair with book and mug, carved clock, radio, fishbowl, round hatch). "
 "Aspects show only as soft muted-brass threads in the overhead Inhabitable Chart view. The accepted bear Budling and Mrs. Birdsong appear unchanged. Every chart is invented; no glyphs, text or real data.")
refs=["concept-art/places/ARC-001-interior-r01.png","concept-art/places/COL-033-overview-r01.png","concept-art/places/COL-033-overview-r01-page-2.png",
 "concept-art/places/COL-014-overview-r01.png","concept-art/places/FUR-001-sleeping-arrangements-r01.png","concept-art/places/FUR-018-dressing-nook-r01.png",
 "concept-art/characters/CH-02-mrs-birdsong.png","concept-art/companions/CH-30-bear-budling.png","design/cottage-spec.md",
 "concept-art/engine/plans/ARC-001-furnished-r01.md","concept-art/engine/plans/PRP-010-working-orrery-r01.md","concept-art/engine/plans/PRP-013-clock-motion-r01.md",
 "concept-art/engine/plans/PRP-014-aquatic-bowl-r01.md","concept-art/studio/templates/system-study.layout.json"]
brief={"code":"ARC-001","revision":1,"category":"architecture","title":"The Hearth Between Two Stars — synastry",
 "references":[{"path":p,"commit":SRC} for p in refs],"identity":identity,
 "materials":"As the accepted interior and furniture. Threads in softened muted brass that glow faintly and cast no light. Dusk for the overhead; neutral daylight for the cases; moonlight for the night case.",
 "scale":"Common metre scale with the furnished cottage; positions from ARC-001-furnished §2.",
 "states":"Everyday room with no threads; Inhabitable Chart with selected threads; either person's perspective; known and unknown birth time.",
 "clearances":"Threads never appear in everyday play and never block a target or route. Placements are bounded details at existing anchors, never duplicate furniture.",
 "variation":"Two invented pairs produce different derived accents and details on the same twelve anchors.",
 "sourceStatus":"Cottage spec §4–§6 approved direction; interior, COL-014, COL-033, FUR-001, FUR-018, CH-02 and CH-30 accepted; furnished, Orrery, clock and bowl plans approved. Plan approved under D-066 (founder pre-approval). No game change."}
json.dump(brief,open(P+'.json','w'),indent=2,ensure_ascii=False); open(P+'.json','a').write('\n')
EX_ART="Text, letters, numbers, astrological glyphs or symbols, chart wheels or lines (except the soft threads where asked), real names, dates or places, sparkle or quest glows, furniture not in the furnished plan, redesign of any accepted piece. Labels come from Studio."
EX_DIAG="Shading, illustration inside the drawing, real chart data, names, dates or places. Labels come from Studio."
panels={}
sec=md.split('### 6. Exact Studio arrangement')[1].split('### 7.')[0]
for m in re.finditer(r'^- \*\*(.+?)\*\* \((supplied|generate)(?:, wide)?; `([^`]+)`\): (.+)$',sec,re.M):
    label,mode,pid,subj=m.groups()
    panels[pid]={"mode":mode,"label":label,"required":True,"subject":subj,"purpose":label,"from":"ARC-001 synastry plan §6","references":['interior','planets'] if mode=='generate' else ['interior'],"exclude":EX_ART if mode=='generate' else EX_DIAG}
hero='system.overview.overview'
for pid,p in panels.items():
    if p['mode']=='generate' and pid!=hero: p['match']=[hero]
R={hero:['interior','sleep','planets','budling'],'system.cases.case-1':['planets','planets2'],'system.cases.case-2':['interior','budling'],
 'system.cases.case-3':['interior','planets','budling'],'system.cases.case-4':['interior','budling','birdsong','sleep'],
 'system.cases.case-5':['interior','planets'],'system.cases.case-6':['sleep','budling','planets2']}
for k,v in R.items(): panels[k]['references']=v
print(len(panels))
sw=[('Honey wood','#ECA140','ARC-001 approved concept value; not final.'),('Cream wool','#F3E3C8','COL-014 accepted swatch; not final.'),
 ('Lavender','#A99BC9','ARC-001 door lavender; not final.'),('Dusty rose','#D49A9C','COL-014 accepted swatch; not final.'),
 ('Moss sage','#918A59','LM-04 swatch as used in COL-013 and COL-014; not final.'),('Muted brass','#C98D36','ARC-001 approved concept value; threads and Orrery; not final.'),
 ('Sea glass','#A9C9C2','COL-033 accepted; bowl and moonlight; not final.')]
def ref(i,p,role,req=True): return {"id":i,"path":p,"role":role,"required":req}
guide={"format":"wsh-studio-panel-guide","version":1,"plan":"ARC-001-synastry-r01","planSha256":hashlib.sha256(open(P+'.md','rb').read()).hexdigest(),
 "family":"system-study@1","author":"Claude Code",
 "layout":{"counts":{"cases":6,"comparison":4,"materials":7,"conditions":7},"hiddenPages":[]},
 "consistency":identity,
 "swatches":{f"system.materials.swatch-{i+1}":{"name":n,"hex":h,"valueSource":v} for i,(n,h,v) in enumerate(sw)},
 "references":[
  ref("interior","concept-art/places/ARC-001-interior-r01.png","Accepted interior: shell, stained glass, rug and ceiling medallion. Furnish as ARC-001-furnished."),
  ref("planets","concept-art/places/COL-033-overview-r01.png","Accepted planetary furnishings: lamp, nightlights, writing set, vase, clock, radio, fishbowl, hatch."),
  ref("planets2","concept-art/places/COL-033-overview-r01-page-2.png","Accepted planetary furnishings, page 2."),
  ref("sleep","concept-art/places/COL-014-overview-r01.png","Accepted nest, blankets and armchairs."),
  ref("budling","concept-art/companions/CH-30-bear-budling.png","Accepted bear Budling. Shown unchanged."),
  ref("birdsong","concept-art/characters/CH-02-mrs-birdsong.png","Accepted Mrs. Birdsong, for her knitted scarf's style.",False)],
 "text":{"system.header.title":"ARC-001 — Synastry",
  "system.header.kicker":"CELESTIAL FOLKCRAFT · SYSTEMS",
  "system.sidebar.system-text":"Twelve houses, twelve ordinary places. The chart lives in the home and shows itself only when asked.",
  "system.sidebar.rules-text":"Same anchors for both people. Many placements, one anchor. Threads only in the Inhabitable Chart. No invented houses.",
  "system.sidebar.read-text":"Inspect an anchor to see what lands there. Small moments reveal pieces; See the connection opens the real chart entry.",
  "system.sidebar.sources-text":"ARC-001 synastry r01 · source f3ad2a7 · cottage spec §4–§6, ARC-001-furnished, COL-033 · invented charts only · approved under D-066.",
  "conditions.production-notes.text":"Every chart here is invented. Positions follow ARC-001-furnished. Saturn and Neptune moments are on PRP-013 and PRP-014. The trigger table is written at implementation against real saved data."},
 "groups":{},"panels":panels,
 "open":["The encounter trigger table is written at implementation.","Placement icons on the diagrams are placeholders.","Inhabitable Chart camera height and fade timing are tuned in the greybox."]}
json.dump(guide,open(P+'.guide.json','w'),indent=2,ensure_ascii=False); open(P+'.guide.json','a').write('\n')
