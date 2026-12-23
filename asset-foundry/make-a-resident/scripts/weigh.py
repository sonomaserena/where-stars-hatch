"""weigh.py FILE.glb ...: how many triangles someone draws, split into body, short wool, loose fibres and hats"""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../felt-yarn-character/scripts')); from strand_width import read; from collections import Counter
for p in sys.argv[1:]:
    G,b=read(p); c=Counter()
    for n in G['nodes']:
        if 'mesh' in n:
            for q in G['meshes'][n['mesh']]['primitives']: k=(G['accessors'][q['indices']]['count'] if 'indices' in q else G['accessors'][q['attributes']['POSITION']]['count'])//3; m=G['materials'][q['material']]['name']; c['fuzz' if 'Fuzz' in m else 'loose' if m=='Loose wool' else 'hats' if n.get('name','').startswith(('Hat','Pompom')) else 'body']+=k
    print(p.split('/')[-1],dict(c),sum(c.values()))
