"""Cut the armchair (FUR-004) and the growth bed (FUR-002) out of their sheets as pictures for sculpting. The bed's throw gets tucked over
whoever sleeps there, so it stays a separate thing: the bed's clear side is mirrored over the side the throw hides.
    python3 experiments/lookdev-room/cut_soft.py"""
from PIL import Image, ImageFilter
a = Image.open('concept-art/places/COL-014-overview-r01.png').convert('RGB'); OUT = 'assets/cottage-soft/reference/'
def card(im, name): s = max(im.size); o = Image.new('RGB', (s, s), im.getpixel((3, 3))); o.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); o.resize((1280, 1280), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 60, 2)).save(OUT + name + '.jpg', quality=95)
card(a.crop((1668, 226, 1948, 480)), 'armchair')
f = Image.open('concept-art/places/FUR-002-growth-bed-r01.png').convert('RGB'); mid, L, T, B = 278, 150, 320, 500      # its straight-on view, which is the same on both sides
half = f.crop((L, T, mid, B)); bed = Image.new('RGB', (2 * half.width, half.height)); bed.paste(half, (0, 0)); bed.paste(half.transpose(Image.FLIP_LEFT_RIGHT), (half.width, 0)); card(bed, 'growth-bed')
