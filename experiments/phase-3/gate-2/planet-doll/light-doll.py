"""Make the light test copy of the doll for phone delivery.

Founder-authorized December 4, 2026 (decision D-007) for the private planet doll test only.
It reads the frozen doll and writes a NEW file; the master is never modified.
Geometry, rig, animation and materials are copied byte for byte. Only the texture images change:
PNG becomes JPEG, the two 4096 px skin maps drop to 2048 px and the roughness maps to 1024 px.
Normal maps are renormalised after resizing.

Usage: python3 -I light-doll.py <frozen doll.glb or recorded candidate> <output.glb>
"""
import hashlib, io, json, struct, sys
import numpy as np
from PIL import Image

# the frozen doll and the recorded candidates made from it
FROZEN_SHA = {'bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5': 'h-doll.glb',
              'dfce9343f318a879f98e94c48d51bafc7f90731b9dbec7ef1a7df65aa20a3277': 'h-doll-jog.glb',
              # issue #7 slimming candidate (slim/transplant.py)
              'e49837c7211149278c9af7ea0ed30fd03206dba9db6c913c2aee6e6d328560fc': 'h-doll-slim-half.glb'}
# role -> (largest side in pixels, JPEG quality)
PLAN = {'normal': (2048, 92), 'colour': (2048, 90), 'roughness': (1024, 88)}


def role(name, normal_images):
    if name in normal_images: return 'normal'
    if 'roughness' in name: return 'roughness'
    return 'colour'


def convert(data, kind):
    img = Image.open(io.BytesIO(data)).convert('RGB')
    side, quality = PLAN[kind]
    if max(img.size) > side:
        img = img.resize((side, side * img.size[1] // img.size[0]), Image.LANCZOS)
        if kind == 'normal':  # keep the vectors unit length after filtering
            n = np.asarray(img).astype(np.float32) / 127.5 - 1.0
            n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
            img = Image.fromarray(np.clip((n + 1.0) * 127.5 + 0.5, 0, 255).astype(np.uint8))
    out = io.BytesIO()
    img.save(out, 'JPEG', quality=quality, subsampling=0 if kind == 'normal' else 2, optimize=True)
    return out.getvalue(), img.size


def main(src, dst):
    glb = open(src, 'rb').read()
    sha = hashlib.sha256(glb).hexdigest()
    if sha not in FROZEN_SHA: sys.exit('input is not a recorded doll: ' + sha)
    jlen = struct.unpack('<I', glb[12:16])[0]
    gltf = json.loads(glb[20:20 + jlen])
    bin_start = 20 + jlen + 8
    views = gltf['bufferViews']
    chunks = [glb[bin_start + v.get('byteOffset', 0): bin_start + v.get('byteOffset', 0) + v['byteLength']] for v in views]
    normal_images = {gltf['textures'][m['normalTexture']['index']]['source'] for m in gltf['materials'] if 'normalTexture' in m}
    normal_images = {gltf['images'][i].get('name') for i in normal_images}
    for im in gltf['images']:
        kind = role(im.get('name', ''), normal_images)
        before = len(chunks[im['bufferView']])
        chunks[im['bufferView']], size = convert(chunks[im['bufferView']], kind)
        im['mimeType'] = 'image/jpeg'
        print(f"{im.get('name')}: {kind}, {size[0]} px, {before / 1e6:.2f} -> {len(chunks[im['bufferView']]) / 1e6:.2f} MB")
    body = bytearray()
    for v, c in zip(views, chunks):
        v['byteOffset'] = len(body); v['byteLength'] = len(c)
        body += c + b'\0' * (-len(c) % 4)
    gltf['buffers'][0]['byteLength'] = len(body)
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(body)
    out = struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + bytes(body)
    open(dst, 'xb').write(out)  # never overwrite: a changed file is a new candidate
    print(f'{dst}: {len(out)} bytes, sha256 {hashlib.sha256(out).hexdigest()}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
