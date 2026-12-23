"""Lays out a character's test page in a folder, ready to look at or publish. python3 assemble.py CHARACTER.json FOLDER [--full]"""
import json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../../..')
def assemble(cfg, out, full=False):
    c = json.load(open(cfg)); os.makedirs(out, exist_ok=True); made = os.path.join(ROOT, c['out'], c['file']); names = {'name': c['name'], 'model': c['file'] + '_mobile.glb', 'full': c['file'] + '_textured.glb', 'armsIn': c.get('armsIn', 0), **({'looks': c['looks']} if 'looks' in c else {})}
    for f in ('index.html', 'felt-grain.webp'): shutil.copy(f'{HERE}/{f}', out)
    shutil.copy(HERE + '/../scripts/felt-yarn.js', out); shutil.copytree(HERE + '/draco', out + '/draco', dirs_exist_ok=True); shutil.copy(made + '_mobile.glb', out)
    if full: shutil.copy(made + '_textured.glb', out)
    json.dump(names, open(out + '/character.json', 'w')); return out
if __name__ == '__main__': assemble(sys.argv[1], sys.argv[2], '--full' in sys.argv); print(sys.argv[2], sorted(os.listdir(sys.argv[2])))
