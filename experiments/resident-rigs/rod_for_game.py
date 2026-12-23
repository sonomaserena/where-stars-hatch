"""Thins the Angler's sculpted rod and cork to what a phone needs and writes them for the game. The sculpt itself is untouched.
  python3 experiments/resident-rigs/rod_for_game.py      writes assets/residents/angler-rod.glb
The rod keeps its butt at 0 and points up +y. The cork is centred on itself, so the game can float it. Colours are the game's."""
import sys, numpy as np, trimesh, fast_simplification
S = trimesh.load('assets/angler/props/CH-01-rod-and-line-r01.glb', process=False); out = trimesh.Scene()
for name, faces in (('Rod', 1100), ('Cork', 900)):
    g = S.geometry[name].copy(); g.merge_vertices(merge_norm=True, merge_tex=True); v, f = fast_simplification.simplify(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.int32), target_count=faces)
    if name == 'Cork': v = v - (v.min(0) + v.max(0)) / 2
    m = trimesh.Trimesh(v, f, process=False); m.vertex_normals; print(name, len(v), len(f), m.bounds.round(3).tolist()); out.add_geometry(m, node_name=name, geom_name=name)
open('assets/residents/angler-rod.glb', 'wb').write(trimesh.exchange.gltf.export_glb(out, include_normals=True))
