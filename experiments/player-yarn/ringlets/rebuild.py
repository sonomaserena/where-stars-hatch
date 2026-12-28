"""Build the two CH-11 hanging styles from the repository root."""
import os, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
BENCH = HERE.parent
ROOT = BENCH.parents[1]
DEST = ROOT / 'assets/residents'
env = dict(os.environ, PYTHONPATH=str(BENCH), OPENBLAS_NUM_THREADS='1')

def run(*command):
    subprocess.run(command, env=env, check=True)

with tempfile.TemporaryDirectory() as temp:
    os.chdir(temp)
    Path('prior').mkdir()
    Path('study').mkdir()
    run(sys.executable, HERE/'first.py', 'waves', 'prior/rawwaves.glb')
    run(sys.executable, HERE/'part_fill.py')
    run(sys.executable, HERE/'invariants.py')
    run(sys.executable, HERE/'dense.py', 'study/rawcurls.glb')
    names = ['player-hair-curls', 'player-hair-waves']
    for name in names:
        run('node', BENCH/'pack.mjs', 'study/raw'+name.split('-')[-1]+'.glb', DEST/(name+'.glb'))
    run('node', ROOT/'game/tools/bake-light.mjs', *names)
