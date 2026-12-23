"""Makes a felt and yarn character, start to finish. From the repository root:

  python3 asset-foundry/felt-yarn-character/scripts/make.py CHARACTER.json          everything, then the checks
  python3 asset-foundry/felt-yarn-character/scripts/make.py CHARACTER.json --act    add the face, finger and cuff in "acting" to the finished character, and put the game's file in assets/residents/
  python3 asset-foundry/felt-yarn-character/scripts/make.py CHARACTER.json --prove  rebuild into a scratch folder and compare with what's already there

dress.py (only if the character has a "source") -> bake_maps.py -> fiber_pass.py in Blender -> slim.mjs. About six minutes.
Any step that fails stops the rest. A character marked "locked" is never written over: only --prove and --act will run."""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); cfg = os.path.abspath(sys.argv[1]); C = json.load(open(cfg)); prove = '--prove' in sys.argv; NODE = os.environ.get('SLIM', HERE)
act = '--act' in sys.argv
if 'locked' in C and not prove and not act: sys.exit(f"{C['name']} is locked. {C['locked']}")
work = os.path.abspath(os.environ.get('WORK') or tempfile.mkdtemp(prefix='wool-')); os.makedirs(work, exist_ok=True); n = C['file']; py = sys.executable
def run(what, cmd, cwd=None, show=r'strands are|texel is|WROTE|KB|no strands|moved|materials'):
    p = subprocess.run(cmd, cwd=cwd, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT); print(f'== {what}'); print('\n'.join('   ' + l for l in p.stdout.split('\n') if re.search(show, l) and 'Fra:' not in l))
    if p.returncode: print(p.stdout[-3000:]); sys.exit(f'{what} failed, so nothing after it ran')
if act:
    if NODE != HERE: shutil.copy(HERE + '/slim.mjs', NODE)
    made = f"{C['out']}/{n}_textured.glb"; run('new pieces', [py, HERE + '/act.py', cfg, made, f'{work}/{n}_acting.glb'], show='patch|cuff|WROTE'); run('slim', ['node', NODE + '/slim.mjs', f'{work}/{n}_acting.glb', f'{work}/{n}_small.glb'], show='WROTE|materials')
    os.makedirs('assets/residents', exist_ok=True); run('share points', [py, HERE + '/weld.py', f'{work}/{n}_small.glb', f'assets/residents/{n}.glb']); print(hashlib.sha256(open(f'assets/residents/{n}.glb', 'rb').read()).hexdigest()); sys.exit(0)
if 'source' in C and not prove: run('dress', [py, HERE + '/dress.py', cfg], show='.')
run('paint', [py, HERE + '/bake_maps.py', cfg, work])
run('wool, in Blender', ['blender', '-b', '--factory-startup', '--python-exit-code', '1', '-P', HERE + '/fiber_pass.py', '--', cfg, n + '.glb', n + '_textured.glb'], work)
if NODE != HERE: shutil.copy(HERE + '/slim.mjs', NODE)
run('slim', ['node', NODE + '/slim.mjs', f'{work}/{n}_textured.glb', f'{work}/{n}_mobile.glb'])
run('strands unchanged', [py, HERE + '/strand_width.py', '--same', C['labelled'], f'{work}/{n}.glb'], show='.')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); bad = 0
for f in (n + '_textured.glb', n + '_mobile.glb'):
    if prove: same = sha(f'{work}/{f}') == sha(f"{C['out']}/{f}"); bad += not same; print(f, 'is byte for byte the same' if same else 'is DIFFERENT')
    else: os.makedirs(C['out'], exist_ok=True); shutil.copy(f'{work}/{f}', C['out']); print(f"{C['out']}/{f}", round(os.path.getsize(f'{work}/{f}') / 1e6, 2), 'MB', sha(f'{work}/{f}'))
sys.exit(1 if bad else 0)
