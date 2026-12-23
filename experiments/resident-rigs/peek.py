"""A quick shaded picture of any mesh with a measuring grid, drawn in a second or two. For checking joints and poses while working; scene.py draws the finished felt.
peek(v, f, view, box, px): view is 'front', 'back', 'left' (their left side), 'right', 'top', 'under' or (yaw, pitch) in degrees; box is (left, right, low, high) in the picture's own directions."""
import numpy as np, cv2, trimesh
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
NAMED = {'front': (0, 0), 'back': (180, 0), 'left': (90, 0), 'right': (-90, 0), 'top': (0, 90), 'under': (0, -90)}
def peek(v, f, view='front', box=(-1, 1, -.05, 1.95), px=600, colour=None, grid=.1, marks=()):
    yaw, pitch = np.radians(NAMED.get(view, view) if isinstance(view, str) else view); fwd = -np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)]); right = np.array([np.cos(yaw), 0, -np.sin(yaw)]); up = np.cross(right, fwd); h = int(px * (box[3] - box[2]) / (box[1] - box[0]))
    X, Y = np.meshgrid(np.linspace(box[0], box[1], px), np.linspace(box[3], box[2], h)); o = (X[..., None] * right + Y[..., None] * up - fwd * 6).reshape(-1, 3).astype(np.float32); s = rs.EmbreeScene(); TriangleMesh(s, v[f].astype(np.float32)); hit = s.run(o, np.tile(fwd.astype(np.float32), (len(o), 1))); n = np.array(trimesh.Trimesh(v, f, process=False).vertex_normals)
    on = hit >= 0; img = np.full((len(o), 3), 236.); N = n[f[hit[on]]].mean(1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; L = -fwd * .6 + up * .65 - right * .45; lit = .35 + .65 * np.clip(N @ (L / np.linalg.norm(L)), 0, 1); base = np.tile([150., 175, 210], (on.sum(), 1)) if colour is None else colour[hit[on]]; img[on] = base * lit[:, None]; img = img.reshape(h, px, 3).astype(np.uint8).copy()
    P = lambda a, b: (int((a - box[0]) / (box[1] - box[0]) * px), int((box[3] - b) / (box[3] - box[2]) * h))
    if grid:
        for g in np.arange(np.ceil(box[0] / grid) * grid, box[1], grid): cv2.line(img, P(g, box[2]), P(g, box[3]), (190, 190, 190) if abs(g) > 1e-6 else (90, 90, 200), 1); cv2.putText(img, f'{g:.2f}', (P(g, 0)[0] + 2, 10), 0, .33, (0, 0, 200))
        for g in np.arange(np.ceil(box[2] / grid) * grid, box[3], grid): cv2.line(img, P(box[0], g), P(box[1], g), (190, 190, 190), 1); cv2.putText(img, f'{g:.2f}', (2, P(0, g)[1] - 2), 0, .33, (200, 0, 0))
    for p in marks: cv2.circle(img, P(np.dot(p, right), np.dot(p, up)), 4, (0, 0, 255), -1)
    return img
