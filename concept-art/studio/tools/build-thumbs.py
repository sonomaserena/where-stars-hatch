"""Make library thumbnails (360 px wide JPEG) for every artwork in library/index.json.

Usage: python3 concept-art/studio/tools/build-thumbs.py   (needs Pillow)
Thumbnails are browsing previews only, never sources: the Studio always composes from the
checksummed master. Existing thumbnails are kept; names derive from the master's SHA-256.
Also writes library/thumbs/dhash.json: a 64-bit difference hash of each master, keyed by SHA-256, which
the library build uses to flag visually near-identical artwork for a person to check. It is a heuristic,
never a duplicate verdict.
"""
import json
import pathlib

from PIL import Image

STUDIO = pathlib.Path(__file__).resolve().parent.parent
REPO = STUDIO.parent.parent
index = json.loads((STUDIO / 'library' / 'index.json').read_text())
made = 0
for a in index['artwork']:
    out = STUDIO / a['thumb']
    if out.exists():
        continue
    with Image.open(REPO / a['path']) as im:
        im = im.convert('RGB')
        h = round(im.height * 360 / im.width)
        im.resize((360, h), Image.LANCZOS).save(out, 'JPEG', quality=82, optimize=True, progressive=True)
    made += 1

def dhash(path):
    with Image.open(path) as im:
        px = im.convert('L').resize((9, 8), Image.LANCZOS).tobytes()
    bits = 0
    for y in range(8):
        for x in range(8):
            bits = bits << 1 | (px[y * 9 + x] > px[y * 9 + x + 1])
    return f'{bits:016x}'


hashes_path = STUDIO / 'library' / 'thumbs' / 'dhash.json'
hashes = json.loads(hashes_path.read_text()) if hashes_path.exists() else {}
for a in index['artwork']:
    if a['sha256'] not in hashes:
        hashes[a['sha256']] = dhash(REPO / a['path'])
hashes = {k: hashes[k] for k in sorted(hashes) if any(a['sha256'] == k for a in index['artwork'])}
hashes_path.write_text(json.dumps(hashes, indent=1) + '\n')
print(f'{made} thumbnails made, {len(index["artwork"])} in library, {len(hashes)} hashes')
