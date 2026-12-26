"""Extract only the approved across-garden cottage meshes. Run from this directory."""
import json
from pathlib import Path
from subprocess import check_output

SOURCE = "2158bdce33a8167f4b9e4f32d50d756523f932fa"
def read(path):
    return check_output(["git", "show", SOURCE + ":" + path])

def pack(name):
    header, data = read("assets/cottage/garden/" + name + ".bin").split(b"\n", 1)
    return json.loads(header), data

head, data = pack("cottage")
out = bytearray()
result = dict(shapes=[], parts={}, many={}, growth={})
def copy(data, start, length):
    offset = len(out)
    out.extend(data[start:start+length])
    out.extend(b'\0' * (-len(out) % 4))
    return offset

def shape(head, data, levels):
    entry = head["shapes"][levels[min(2,len(levels)-1)]]
    n,t = entry["n"],entry["t"]
    length = 4*n + (6*n+3)//4*4 + 2*((3*n+3)//4*4) + (12 if n>65535 else 6)*t
    result["shapes"].append(dict(entry,at=copy(data,entry["at"],length)))
    return len(result["shapes"])-1

def spots(data, item):
    start,n,*whole = item
    return [copy(data,start,n*(48 if whole and whole[0] else 16)),n,*whole]

for key,levels in head["parts"].items():
    if key not in ("letter","mailFelt","floor"):
        result["parts"][key]=shape(head,data,levels)
result["many"]["stitches"]=spots(data,head["many"]["stitches"])
for season in ("spring","summer","autumn","winter"):
    h,d=pack("cottage-"+season)
    result["growth"][season]={key:[[shape(h,d,l),spots(d,p)] for l,p in lots]
                              for key,lots in h["lots"].items() if lots}
header=json.dumps(result,separators=(',',':')).encode()
Path('exterior.bin').write_bytes(header+b' '*((-len(header)-1)%4)+b'\n'+out)
Path('pack.js').write_bytes(read('game/src/look/pack.js'))
