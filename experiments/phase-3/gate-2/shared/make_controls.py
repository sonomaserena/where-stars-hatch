"""Rebuild the original Gate 2 static controls with Python 3 and pinned maps."""

import argparse
import json
import math
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parent
TILE_U_METRES = 0.2667
TILE_V_METRES = 0.2709  # 1040 rows at the same texel density as 1024 columns


def unit(vector):
    length = math.sqrt(sum(value * value for value in vector))
    return tuple(value / length for value in vector)


def face_normal(a, b, c):
    ux, uy, uz = (end - begin for begin, end in zip(a, b))
    vx, vy, vz = (end - begin for begin, end in zip(a, c))
    return unit((uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx))


class Fixture:
    def __init__(self):
        self.data = bytearray()
        self.doc = {
            "asset": {"version": "2.0", "generator": "Where Stars Hatch Gate 2 make_controls.py"},
            "scene": 0,
            "scenes": [{"name": "Shared static controls", "nodes": []}],
            "nodes": [],
            "meshes": [],
            "materials": [],
            "accessors": [],
            "bufferViews": [],
            "images": [],
            "textures": [],
            "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}],
        }

    def append(self, collection, value):
        items = self.doc[collection]
        items.append(value)
        return len(items) - 1

    def view(self, data, target=None):
        self.data.extend(b"\x00" * (-len(self.data) % 4))
        offset = len(self.data)
        self.data.extend(data)
        view = {"buffer": 0, "byteOffset": offset, "byteLength": len(data)}
        if target is not None:
            view["target"] = target
        return self.append("bufferViews", view)

    def accessor(self, rows, kind, layout, bounds=False):
        payload = b"".join(struct.pack("<" + layout, *row) for row in rows)
        is_index = kind == "SCALAR"
        description = {
            "bufferView": self.view(payload, 34963 if is_index else 34962),
            "componentType": 5123 if is_index else 5126,
            "count": len(rows),
            "type": kind,
        }
        if bounds:
            columns = list(zip(*struct.iter_unpack("<" + layout, payload)))
            description.update(min=[min(col) for col in columns], max=[max(col) for col in columns])
        return self.append("accessors", description)

    def group(self, name, translation):
        node = self.append("nodes", {"name": name, "translation": translation, "children": []})
        self.doc["scenes"][0]["nodes"].append(node)
        return node

    def mesh(self, group, name, material, positions, normals, triangles, uvs=None, tangents=None):
        attributes = {"POSITION": self.accessor(positions, "VEC3", "3f", bounds=True),
                      "NORMAL": self.accessor(normals, "VEC3", "3f")}
        if uvs is not None:
            attributes["TEXCOORD_0"] = self.accessor(uvs, "VEC2", "2f")
            attributes["TANGENT"] = self.accessor(tangents, "VEC4", "4f")
        indices = self.accessor([(i,) for tri in triangles for i in tri], "SCALAR", "H")
        primitive = {"attributes": attributes, "indices": indices, "material": material}
        mesh = self.append("meshes", {"name": name, "primitives": [primitive]})
        node = self.append("nodes", {"name": name, "mesh": mesh})
        self.doc["nodes"][group]["children"].append(node)

    def flat_mesh(self, group, name, material, points, faces):
        positions, normals, triangles = [], [], []
        for face in faces:
            vertices = [points[i] for i in face]
            normal = face_normal(*vertices[:3])
            start = len(positions)
            positions.extend(vertices)
            normals.extend([normal] * len(face))
            triangles.extend((start, start + i, start + i + 1) for i in range(1, len(face) - 1))
        self.mesh(group, name, material, positions, normals, triangles)

    def texture(self, suffix):
        name = f"knitted_fleece_{suffix}_1k"
        source = ROOT / "inputs" / "polyhaven" / f"{name}.jpg"
        image = self.append("images", {"name": name, "mimeType": "image/jpeg",
                                       "bufferView": self.view(source.read_bytes())})
        return self.append("textures", {"name": name, "source": image, "sampler": 0})

    def material(self, name, color, roughness, knit=None):
        pbr = {"baseColorFactor": [*color, 1], "roughnessFactor": roughness, "metallicFactor": 0}
        material = {"name": name, "pbrMetallicRoughness": pbr}
        if knit is not None:
            diffuse, normal, packed = knit
            pbr.update(baseColorTexture={"index": diffuse}, metallicRoughnessTexture={"index": packed})
            material["normalTexture"] = {"index": normal, "scale": 1}
        return self.append("materials", material)

    def write(self, path):
        self.data.extend(b"\x00" * (-len(self.data) % 4))
        self.doc["buffers"] = [{"byteLength": len(self.data)}]
        manifest = json.dumps(self.doc, separators=(",", ":")).encode("ascii")
        manifest += b" " * (-len(manifest) % 4)
        total = 12 + 8 + len(manifest) + 8 + len(self.data)
        with path.open("wb") as out:
            out.write(struct.pack("<4sII", b"glTF", 2, total))
            out.write(struct.pack("<I4s", len(manifest), b"JSON"))
            out.write(manifest)
            out.write(struct.pack("<I4s", len(self.data), b"BIN\x00"))
            out.write(self.data)


def swatch(fixture, material):
    group = fixture.group("TextileSwatch", [5, 0.72, 0])
    positions, normals, tangents, uvs, triangles = [], [], [], [], []
    # Same continuous UV field. Right side has coarse rib relief, left side is flat.
    columns = 64
    for row in range(2):
        for column in range(columns + 1):
            x, y = -0.27 + 0.54 * column / columns, -0.27 + 0.54 * row
            phase = 2 * math.pi * max(x, 0) / 0.045
            height = 0.004 * (1 - math.cos(phase))
            slope = 0.004 * 2 * math.pi / 0.045 * math.sin(phase)
            positions.append((x, y, height))
            normals.append(unit((-slope, 0, 1)))
            tangents.append((*unit((1, 0, slope)), -1))
            uvs.append(((x + 0.27) / TILE_U_METRES, (0.27 - y) / TILE_V_METRES))
    for column in range(columns):
        a, b = column, column + columns + 1
        triangles.extend(((a, a + 1, b + 1), (a, b + 1, b)))
    fixture.mesh(group, "KnitPanel", material, positions, normals, triangles, uvs, tangents)


def crown_y(x, z):
    return math.sqrt(16 - x * x - z * z) - 4


def ground(fixture, group, material):
    # Same spherical surface equation as Gate 1, narrowed for this miniature.
    rings, segments, radius = 12, 48, 1.55
    positions, normals, tangents, uvs, triangles = [(0, 0, 0)], [(0, 1, 0)], [(1, 0, 0, -1)], [(6, 6)], []
    for ring in range(1, rings + 1):
        for segment in range(segments):
            t = 2 * math.pi * segment / segments
            x = radius * ring / rings * math.cos(t)
            z = radius * ring / rings * math.sin(t)
            y = crown_y(x, z)
            positions.append((x, y, z))
            normals.append(unit((x, y + 4, z)))
            tangents.append((*unit((1, -x / (y + 4), 0)), -1))
            uvs.append((6 + x / TILE_U_METRES, 6 + z / TILE_V_METRES))
    for segment in range(segments):
        triangles.append((0, 1 + (segment + 1) % segments, 1 + segment))
    for ring in range(1, rings):
        for segment in range(segments):
            a = 1 + (ring - 1) * segments + segment
            b = 1 + (ring - 1) * segments + (segment + 1) % segments
            triangles.extend(((a, b, b + segments), (a, b + segments, a + segments)))
    fixture.mesh(group, "CurvedKnitGround", material, positions, normals, triangles, uvs, tangents)


def box(fixture, group, name, material, lower, upper):
    x0, y0, z0 = lower
    x1, y1, z1 = upper
    points = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
              (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 4, 7, 3), (5, 1, 2, 6), (3, 7, 6, 2), (0, 1, 5, 4)]
    fixture.flat_mesh(group, name, material, points, faces)


def leaves(fixture, group, name, material, x, z, scale):
    y = crown_y(x, z) - 0.02
    points, faces = [], []
    for lean, height, depth in ((-0.21, 0.34, 0.01), (0.02, 0.49, -0.07), (0.22, 0.31, 0.07)):
        # A closed diamond-shaped blade with an angular midrib.
        blade = [(0, 0, 0), (lean * 0.5 - 0.065, height * 0.47, depth * 0.5),
                 (lean, height, depth), (lean * 0.5 + 0.065, height * 0.47, depth * 0.5),
                 (lean * 0.5, height * 0.53, depth * 0.5 + 0.047),
                 (lean * 0.5, height * 0.48, depth * 0.5 - 0.031)]
        offset = len(points)
        points.extend((x + bx * scale, y + by * scale, z + bz * scale) for bx, by, bz in blade)
        for a, b in ((0, 3), (3, 2), (2, 1), (1, 0)):
            faces.extend(((offset + a, offset + b, offset + 4), (offset + b, offset + a, offset + 5)))
    fixture.flat_mesh(group, name, material, points, faces)


def create_controls(path):
    fixture = Fixture()
    maps = tuple(fixture.texture(suffix) for suffix in ("diff", "nor_gl", "arm"))
    swatch_material = fixture.material("NaturalKnittedFleece", (1, 1, 1), 1, maps)
    ground_material = fixture.material("MossTintedKnittedFleece", (0.45, 0.73, 0.38), 1, maps)
    wood = fixture.material("ExposedWood", (0.28, 0.12, 0.045), 0.7)
    paint = fixture.material("TerracottaPaint", (0.59, 0.14, 0.07), 0.49)
    leaf = fixture.material("SageFoliage", (0.13, 0.36, 0.13), 0.86)
    swatch(fixture, swatch_material)
    environment = fixture.group("MiniatureEnvironment", [0, 0, 0])
    ground(fixture, environment, ground_material)
    box(fixture, environment, "WoodBoard", wood, (-0.32, -0.05, -0.06), (0.32, 0.42, 0.06))
    box(fixture, environment, "PaintedFace", paint, (-0.29, 0.015, 0.059), (0.29, 0.39, 0.067))
    box(fixture, environment, "ExposedGrainLine", wood, (-0.25, 0.09, 0.066), (0.19, 0.101, 0.069))
    leaves(fixture, environment, "LeavesLeft", leaf, -0.68, 0.18, 1)
    leaves(fixture, environment, "LeavesRight", leaf, 0.66, -0.22, 0.8)
    fixture.write(path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "derived" / "controls.glb")
    create_controls(parser.parse_args().output)
