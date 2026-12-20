"""Put the approved BOT-020 species study beside the pilot's Blender stills. Run from the repository root:
    python3 assets/moonbell/compare_concept.py
Reads the concept sheet (never writes it) and assets/moonbell/evidence/renders/; writes evidence/concept-vs-render.png."""
from PIL import Image, ImageDraw

CONCEPT = "concept-art/environment/BOT-020-species-study-r01.png"
E = "assets/moonbell/evidence"
VIEWS = ["front-closed", "front-open", "threequarter-open", "side-open", "back-open", "front-noglow"]

concept = Image.open(CONCEPT).convert("RGB")
cw = 960
concept = concept.resize((cw, round(concept.height * cw / concept.width)))
R = 320
grid = Image.new("RGB", (R * 3, R * 2), "white")
for i, name in enumerate(VIEWS):
    x, y = (i % 3) * R, (i // 3) * R
    grid.paste(Image.open(f"{E}/renders/{name}.png").convert("RGB").resize((R, R)), (x, y))
    ImageDraw.Draw(grid).text((x + 8, y + 6), name, fill=(80, 70, 60))
out = Image.new("RGB", (cw + 24 + grid.width, max(concept.height, grid.height) + 28), (255, 243, 223))
draw = ImageDraw.Draw(out)
draw.text((8, 6), "BOT-020-species-study-r01 (concept, approved for appearance only)", fill=(60, 50, 40))
draw.text((cw + 24, 6), "Moonbell pilot, Blender Cycles from moonbell-03-materials.blend", fill=(60, 50, 40))
out.paste(concept, (0, 28))
out.paste(grid, (cw + 24, 28))
out.save(f"{E}/concept-vs-render.png")
print("COMPARE_OK", out.size)
