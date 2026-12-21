import json,sys
eid,plan,img=sys.argv[1:4]
p='design/asset-register.json'; s=open(p).read()
i=s.index(f'"id": "{eid}"'); a=f'"{img}"'
j=s.index(a,i); assert 'planPaths' not in s[i:j] and j-i<600
k=s.index(']',j)+1
r=s.rfind('"referencePaths"',i,j); ind=s[s.rfind('\n',0,r)+1:r]
ins=',\n'+ind+'"planPaths": [\n'+''.join(f'{ind}  "concept-art/engine/plans/{plan}{x}"{"," if x!=".guide.json" else ""}\n' for x in ['.md','.json','.guide.json'])+ind+']'
s=s[:k]+ins+s[k:]; json.loads(s); open(p,'w').write(s); print('ok')
