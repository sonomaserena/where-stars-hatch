"""Print the two approved r01 yarn palettes as measured sRGB references, in sheet order."""
from pathlib import Path
import json

from PIL import Image

ART = Path(__file__).resolve().parents[2] / 'concept-art/wardrobe'
CARDS = [
    ('CH-11-collection-r01-page-2.png', 846, [189, 378, 570, 762, 952, 1143, 1335],
     ['Black', 'Dark brown', 'Auburn', 'Honey blonde', 'Silver', 'Lilac', 'Rose']),
    ('CH-14-collection-r01-page-3.png', 813, [151, 304, 461, 614, 768, 924, 1078, 1234, 1389],
     ['Natural black', 'Soft black-brown', 'Ash brown', 'Chestnut', 'Copper red',
      'Golden blonde', 'Silver-grey', 'Lilac', 'Rose']),
]


def swatches():
    result = {}
    for filename, y, centres, labels in CARDS:
        with Image.open(ART / filename) as sheet:
            if sheet.size != (1536, 1024):
                raise ValueError(f'Check swatch positions on {filename}')
            rgb = sheet.convert('RGB')
            colours = result[filename] = {}
            for x, label in zip(centres, labels, strict=True):
                patch = rgb.crop((x-32, y-32, x+32, y+32))
                channels = [sorted(channel.tobytes()) for channel in patch.split()]
                median = [(c[2047]+c[2048]+1)//2 for c in channels]
                colours[label] = '#' + bytes(median).hex()
    return result


if __name__ == '__main__':
    print(json.dumps(swatches(), indent=2))
