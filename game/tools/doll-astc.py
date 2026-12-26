"""Build the optional r04 ASTC 4x4 sRGB mip chains. Requires astc-encoder-py==0.1.12 and Pillow."""
import hashlib
import io
import json
import struct
import sys
from pathlib import Path

from astc_encoder import ASTCConfig, ASTCContext, ASTCImage, ASTCProfile, ASTCSwizzle, ASTCType
from PIL import Image, ImageChops, ImageStat

root = Path(__file__).resolve().parents[2] / 'assets/doll'
glb = (root / 'h-doll-dressed-r04.glb').read_bytes()
end = 20 + struct.unpack_from('<I', glb, 12)[0]
doc = json.loads(glb[20:end])
codec = ASTCContext(ASTCConfig(ASTCProfile.LDR_SRGB, 4, 4, 1, 60), 4)
swizzle = ASTCSwizzle()
for entry in doc['images']:
    name = entry['name']
    if name not in ('Deep', 'knit-colour', 'corduroy-colour'):
        continue
    view = doc['bufferViews'][entry['bufferView']]
    start = end + 8 + view.get('byteOffset', 0)
    image = Image.open(io.BytesIO(glb[start:start + view['byteLength']])).convert('RGBA')
    assert image.size == (2048, 2048)
    chain = bytearray()
    for level in range(12):
        pixels = ASTCImage(ASTCType.U8, *image.size, data=image.tobytes())
        blocks = codec.compress(pixels, swizzle)
        chain.extend(blocks)
        if level == 0 and len(sys.argv) > 1:
            codec.decompress(blocks, pixels, swizzle)
            decoded = Image.frombytes('RGBA', image.size, pixels.data)
            print(name, 'RMS', ImageStat.Stat(ImageChops.difference(image, decoded)).rms)
            for label, pic in [('original', image), ('decoded', decoded)]:
                pic.convert('RGB').save(Path(sys.argv[1]) / f'{name}-{label}.png')
        if image.width > 1:
            # Average colour in linear light before encoding each smaller level.
            def half(channel):
                linear = channel.point([((i / 255 + .055) / 1.055) ** 2.4 if i > 10 else i / 3294.6 for i in range(256)], 'F')
                small = linear.resize((image.width // 2,) * 2, Image.Resampling.BOX)
                out = Image.new('L', small.size)
                out.putdata([round(255 * (1.055 * x ** (1 / 2.4) - .055 if x > .0031308 else 12.92 * x)) for x in small.getdata()])
                return out
            image = Image.merge('RGB', tuple(half(c) for c in image.split()[:3])).convert('RGBA')
    assert len(chain) == 5592432
    (root / f'{name}.astc4').write_bytes(chain)
    print(name, hashlib.sha256(chain).hexdigest())
