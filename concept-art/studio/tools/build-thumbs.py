"""Make library thumbnails (360 px wide JPEG) for every artwork in library/index.json.

Usage: python3 concept-art/studio/tools/build-thumbs.py   (needs Pillow)
Thumbnails are browsing previews only, never sources: the Studio always composes from the
checksummed master. Existing thumbnails are kept; names derive from the master's SHA-256.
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
print(f'{made} thumbnails made, {len(index["artwork"])} in library')
