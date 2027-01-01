"""Package reviewed studio inputs only. Never run a source branch's publishing scripts."""
import json
import os
import re
import shutil
import subprocess as sp
from base64 import b64encode
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory

here = Path(__file__).resolve().parent
os.chdir(here)
out = here.parent / 'dist/characters'
esbuild = here.parents[2] / 'game/node_modules/.bin/esbuild'
links = []
player = []
seen = set()


def carrying(sha, studio, dest):
    """The player with the four little ones. It draws with the game's own modules, so it takes them and the accepted models from
    the same pinned commit, and bundles them here. Nothing from the source branch is run."""
    trees = ['game/src', 'assets/residents', 'assets/hatchlings', 'assets/budlings', 'asset-foundry/felt-yarn-character/viewer', studio]
    with TemporaryDirectory(dir=here) as work:
        pack = sp.Popen(['git', 'archive', sha, '--', *trees], cwd=here.parents[2], stdout=sp.PIPE)
        sp.run(['tar', '-x', '-C', work], stdin=pack.stdout, check=True)
        if pack.wait():
            raise ValueError('Could not read ' + sha)
        src = Path(work)
        light, viewer = src / 'assets/residents/light', src / 'asset-foundry/felt-yarn-character/viewer'
        for path in [viewer / 'felt-grain.webp', viewer / 'draco/draco_decoder_gltf.js', viewer / 'draco/draco_decoder_gltf.wasm',
                     src / studio / 'clips.json', *(src / 'assets/hatchlings').glob('hatchling-*.glb'), *(src / 'assets/budlings').glob('budling-*.glb')]:
            shutil.copy(path, dest / path.name)
        shutil.copy(light / 'player-bare.glb', dest / 'body.glb')
        shutil.copy(src / 'assets/residents/player-scalp-skin.bin', dest / 'scalp.bin')
        for path in [*light.glob('player-hair-*.glb'), *light.glob('player-outfit-*.glb'), *light.glob('player-outfit-*-skin.bin')]:
            shutil.copy(path, dest / path.name.replace('player-', '', 1))
        sp.run([esbuild, src / studio / 'main.js', '--bundle', '--minify', '--format=esm', '--target=safari15.4', '--supported:top-level-await=true',
                '--define:HOST="web"', '--log-level=warning', '--outfile=' + str(dest / 'studio.js')], check=True,
               env={**os.environ, 'NODE_PATH': str(here.parents[2] / 'game/node_modules')})


for entry in json.loads(Path('catalog.json').read_text()):
    slug, sha = entry['id'], entry['commit']
    if slug in seen or not re.fullmatch('[a-z][a-z0-9-]*', slug) or not re.fullmatch('[0-9a-f]{40}', sha):
        raise ValueError(entry)
    seen.add(slug)
    if sp.run(['git', 'cat-file', '-e', sha + '^{commit}'], stderr=sp.DEVNULL).returncode:
        sp.run(['git', 'fetch', '--no-tags', '--depth=1', 'origin', sha], check=True)

    def blob(path):
        return sp.check_output(['git', 'cat-file', 'blob', sha + ':' + path])

    studio = entry['studio'] + '/'
    dest = out / slug
    dest.mkdir(parents=True, exist_ok=True)
    if entry.get('kit') == 'carrying':
        carrying(sha, entry['studio'], dest)
    else:
      with TemporaryDirectory(dir=here) as work:
        src = Path(work)
        for name in ['main.js', 'pose.js']:
            (src / name).write_bytes(blob(studio + name))
        model = entry['model']
        (src / Path(model).with_suffix('.b64')).write_bytes(b64encode(blob(studio + model)))
        if 'voice' in entry:
            (src / 'voice.b64').write_bytes(b64encode(blob(entry['voice'])))
        sp.run([esbuild, src / 'main.js', '--bundle', '--minify', '--format=esm',
                '--target=safari15', '--loader:.b64=text', '--log-level=warning',
                '--outfile=' + str(dest / 'studio.js')], check=True)
    page = blob(studio + 'page.html').decode()
    marker = '<script type="module" src="main.js"></script>' if 'kit' in entry else '<script type="module">/*BUNDLE*/</script>'
    if marker not in page:
        raise ValueError('Missing studio module slot in ' + studio)
    back = '<a href="../" style="position:fixed;top:12px;left:12px;padding:12px;color:inherit;background:#fff9efeb;border-radius:24px">‹ Characters · ' + escape(entry['status']) + '</a>'
    (dest / 'index.html').write_text(page.replace(marker, back + '<script type="module" src="studio.js"></script>'))
    (player if 'kit' in entry else links).append(f'<a href="{slug}/">{escape(entry["name"])}<small>{escape(entry["status"])}</small></a>')
(out / 'index.html').write_text(Path('index.html').read_text().replace('<!--studios-->', '\n'.join(links)).replace('<!--player-->', '\n'.join(player)))
