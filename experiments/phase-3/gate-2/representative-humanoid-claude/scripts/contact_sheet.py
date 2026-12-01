# usage: python3 contact_sheet.py out.png cell_width cols img1 img2 ...   (labels = file names)
import sys
from PIL import Image, ImageDraw
out, cw, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in fs]
ims = [im.resize((cw, int(cw * im.height / im.width))) for im in ims]
ch = max(im.height for im in ims) + 18; rows = (len(ims) + cols - 1) // cols
sh = Image.new("RGB", (cw * cols, ch * rows), (255, 255, 255)); d = ImageDraw.Draw(sh)
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = (i % cols) * cw, (i // cols) * ch; sh.paste(im, (x, y + 18)); d.text((x + 4, y + 3), f.split("/")[-1][:-4], fill=(0, 0, 0))
sh.save(out)
