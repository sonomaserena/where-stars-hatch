"""Builds a straight style, packs it and thins it, from the repository root: python3 experiments/player-yarn/straight/build.py bob
Leaves the full hair here and the light hair with its shade in light/. The game's own folder is only borrowed, and is left as it was."""
import os, subprocess, sys, tempfile
from pathlib import Path
HERE = Path(__file__).resolve().parent; BENCH = HERE.parent; ROOT = BENCH.parents[1]; R = ROOT / 'assets/residents'; name = 'player-hair-' + sys.argv[1]; put = [R / f'{name}.glb', R / f'light/{name}.glb', R / f'light/{name}-shade.bin']
if any(p.exists() for p in put): sys.exit(f'{name} is already in the game. This would replace it, so move it aside first.')
run = lambda *a: subprocess.run([str(x) for x in a], check=True, env={**os.environ, 'OPENBLAS_NUM_THREADS': '1'})
with tempfile.TemporaryDirectory() as t:
    try:
        run(sys.executable, HERE / 'comb.py', sys.argv[1], t + '/raw.glb'); run('node', BENCH / 'pack.mjs', t + '/raw.glb', put[0]); run('node', ROOT / 'game/tools/bake-light.mjs', name); (HERE / 'light').mkdir(exist_ok=True)
        for p, d in zip(put, (HERE, HERE / 'light', HERE / 'light')): (d / p.name).write_bytes(p.read_bytes())
    finally: [p.unlink(missing_ok=True) for p in put]
