import json, re, hashlib, subprocess, sys, importlib.util
cfgp=sys.argv[1]; spec=importlib.util.spec_from_file_location('cfg',cfgp); C=importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
P='concept-art/engine/plans/'+C.ID
md=open(P+'.md').read()
SRC=subprocess.check_output(['git','rev-parse',C.SRC]).decode().strip()
brief=dict(C.BRIEF); brief['references']=[{"path":p,"commit":SRC} for p in C.REFS]; brief['identity']=C.IDENTITY
order=["code","revision","category","title","references","identity","materials","scale","states","clearances","variation","sourceStatus"]
brief={k:brief[k] for k in order}
json.dump(brief,open(P+'.json','w'),indent=2,ensure_ascii=False); open(P+'.json','a').write('\n')
EX_DIAG="Shading, illustration inside the drawing. Labels come from Studio."
panels={}
sec=md.split('### 4. Exact Studio arrangement')[1].split('### 5.')[0]
for m in re.finditer(r'^- \*\*(.+?)\*\* \((supplied|generate)(?:, wide)?; `([^`]+)`\): (.+)$',sec,re.M):
    label,mode,pid,subj=m.groups()
    panels[pid]={"mode":mode,"label":label,"required":True,"subject":subj,"purpose":label,"from":C.FROM,"references":list(C.DEFREF) if mode=='generate' else [C.DEFREF[0]],"exclude":C.EX_ART if mode=='generate' else EX_DIAG}
anchor='identity.turnaround.front'
for pid,p in panels.items():
    if p['mode']=='generate' and pid!=anchor: p['match']=[anchor]
for k,v in C.PREF.items(): panels[k]['references']=v
print(len(panels))
guide={"format":"wsh-studio-panel-guide","version":1,"plan":C.ID,"planSha256":hashlib.sha256(open(P+'.md','rb').read()).hexdigest(),
 "family":"character-turnaround@1","author":"Claude Code",
 "layout":{"counts":{"details":C.DETAILS,"materials":len(C.SW)},"hiddenPages":["growth"]},
 "consistency":C.IDENTITY,
 "swatches":{f"identity.materials.swatch-{i+1}":{"name":n,"hex":h,"valueSource":v} for i,(n,h,v) in enumerate(C.SW)},
 "references":[{"id":i,"path":p,"role":r,"required":q} for i,p,r,q in C.GREFS],
 "text":{"identity.header.title":C.TITLE,"identity.header.kicker":"CELESTIAL FOLKCRAFT · CHARACTERS"},
 "groups":{},"panels":panels,"open":C.OPEN}
json.dump(guide,open(P+'.guide.json','w'),indent=2,ensure_ascii=False); open(P+'.guide.json','a').write('\n')
