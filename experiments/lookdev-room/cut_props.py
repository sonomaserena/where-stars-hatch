"""Cut the Nest's props out of Serena's sheets, one to a picture, on plain cream, for sculpting. The outlines were drawn by hand
over the paintings, so nothing beside a prop (a hand, a cheek, a daisy) gets sculpted with it.
    python3 experiments/lookdev-room/cut_props.py"""
from PIL import Image, ImageDraw, ImageFilter
NEST2, NEST3, BIRD = 'concept-art/places/ARC-018-exterior-r01-page-2.png', 'concept-art/places/ARC-018-exterior-r01-page-3.png', 'concept-art/characters/CH-02-mrs-birdsong.png'
PROPS = {
  'slipper': (NEST2, (1786, 1123), [[(105, 88), (104, 60), (103.5, 38), (106, 24), (113, 15), (125, 11), (140, 9.5), (156, 11), (170, 17), (179, 27), (186, 41), (194, 57), (199, 70), (199.5, 79), (194, 86), (182, 91), (165, 94), (145, 95), (125, 94), (112, 92)]], []),
  'boot': (NEST2, (1991, 1148), [[(46.5, 14), (53, 11.5), (66, 11), (76, 13), (80, 17), (79.5, 34), (84, 42), (90, 52), (91, 59), (86, 63.5), (72, 65.5), (56, 65), (48, 62), (46.8, 50), (47.5, 36)]], []),
  'chair': (NEST3, (1342, 1368), [[(76, 24), (80, 21), (91, 19.5), (93, 17), (108, 15.5), (121, 14.6), (133.5, 15.5), (137.5, 19.7), (137, 27), (129.5, 54), (134.5, 57), (135.5, 64.5), (128, 66.5), (127.7, 81), (130, 107), (134.5, 128), (128, 131), (122.8, 126), (121.5, 100), (120.5, 93.5), (101.5, 98.5), (100.5, 114), (93, 114), (93, 100), (70, 104), (71, 138.5), (61.5, 139.5), (57.3, 103), (56, 99), (28, 90.5), (24.5, 121.5), (16, 123.5), (18, 90), (14, 87), (15, 80), (19.5, 79), (21.3, 60.5), (15, 58), (12, 53), (17, 49), (30, 51.5), (69.5, 62.5)]], [[(29, 61.5), (54.5, 70), (55.5, 75.5), (29, 77)], [(66, 71), (69.5, 72.5), (68, 81), (66.5, 79)]]),
  'telescope': (BIRD, (180, 528), [[(25, 61), (28, 58.5), (40, 56.5), (42, 50), (46, 46), (54, 45), (72, 38), (105, 25), (113, 21), (122, 21), (130, 28), (135, 42), (133, 54), (126, 60), (118, 60), (110, 60), (88, 67.5), (88, 80), (81, 84), (81, 92), (86, 97), (86, 105), (91, 109), (91, 118), (90, 126), (101, 176), (108, 181), (108, 189), (106, 193), (121, 243), (126, 256), (124, 261), (116, 262.5), (111, 257), (108, 246), (94, 194), (88, 190), (81, 189), (80, 198), (86, 238), (86, 247), (83, 251), (76, 251), (73, 247), (74, 238), (71, 192), (46, 190), (42, 193), (18, 245), (17, 254), (10, 257), (3, 254), (3, 246), (7, 240), (30, 193), (29, 184), (34, 178), (38, 168), (55, 126), (54, 120), (55, 111), (57, 105), (63, 104), (63, 97), (67, 92), (68, 84), (62, 79), (62, 74), (50, 75.5), (44, 73.5), (34, 77), (28, 74)]],
                [[(67.5, 124), (69.5, 124), (70.5, 177), (47, 177)], [(80.5, 131), (88.5, 177), (81, 177)]]),
}
for name, (sheet, (x, y), solid, holes) in PROPS.items():
    k = 8; pts = [p for s in solid for p in s]; x0, x1, y0, y1 = min(p[0] for p in pts) - 6, max(p[0] for p in pts) + 6, min(p[1] for p in pts) - 6, max(p[1] for p in pts) + 6
    art = Image.open(sheet).convert('RGB').crop((int(x + x0), int(y + y0), int(x + x1), int(y + y1))); art = art.resize((art.width * k, art.height * k), Image.LANCZOS)
    fx, fy = int(x + x0) - x, int(y + y0) - y; mask = Image.new('L', art.size, 0); d = ImageDraw.Draw(mask)
    for s in solid: d.polygon([((a - fx) * k, (b - fy) * k) for a, b in s], fill=255)
    for h in holes: d.polygon([((a - fx) * k, (b - fy) * k) for a, b in h], fill=0)
    side = int(max(art.size) * 1.12); out = Image.new('RGB', (side, side), '#f4ecdf'); out.paste(art, ((side - art.width) // 2, (side - art.height) // 2), mask.filter(ImageFilter.GaussianBlur(k * 0.7)))
    out = out.resize((1024, 1024), Image.LANCZOS); out.save(f'assets/nest/reference/{name}.jpg', quality=94); print(name, art.size)
