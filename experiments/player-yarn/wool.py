"""One tile of spun wool for the ropes in hair.py, repeating both ways: across is along the rope, down is round it. Colour holds only
light and dark, near white, so the game's dye decides the rest. LONG and WIDE are how much rope one tile covers."""
import io
import numpy as np
from PIL import Image
LONG, WIDE, S = .15, .075, 512


def fibres(count, seed, length, thick, bright):
    """Hairs drawn along the rope with a slight spin and a wave, wrapped at the edges."""
    r = np.random.default_rng(seed); h = np.zeros((S, S)); a = np.zeros((S, S)); x0, y0, z = r.uniform(0, S, count), r.uniform(0, S, count), r.uniform(.35, 1, count); L = r.uniform(.5, 1, count) * length; tilt = r.normal(.30, .42, count); wave, ph, fr = r.uniform(8, 30, count), r.uniform(0, 6.3, count), r.uniform(1, 3, count)
    for i in np.argsort(z):
        t = np.arange(int(L[i])); x = x0[i] + t; y = y0[i] + t * tilt[i] + wave[i] * np.sin(ph[i] + t / S * 6.283 * fr[i]); fade = np.sin(np.pi * np.clip((t + 1) / len(t), 0, 1)) ** .4
        for d in range(-thick, thick + 1):
            c = max(0, 1 - (d / (thick + .5)) ** 2) ** .5; ix, iy = x.astype(int) % S, (y + d).astype(int) % S; v = z[i] * .6 + .4 * c * fade; m = v > h[iy, ix]; h[iy[m], ix[m]] = v[m]; a[iy[m], ix[m]] = bright(z[i], c, r)
    return h, a


def blur(a, s): f = np.exp(-2 * (np.pi * s) ** 2 * (np.fft.fftfreq(S)[:, None] ** 2 + np.fft.rfftfreq(S)[None] ** 2)); return np.fft.irfft2(np.fft.rfft2(a) * f, (S, S))
def png(a): b = io.BytesIO(); Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype('u1')).save(b, 'PNG'); return b.getvalue()
def pictures():
    h, a = fibres(3000, 5, 150, 2, lambda z, c, r: (.34 + .62 * z * z * c)); h2, a2 = fibres(420, 9, 170, 1, lambda z, c, r: 1.15); a = np.maximum(a, a2 * (h2 > 0)); h = blur(np.maximum(h, h2 * 1.05), .8)
    a = np.maximum(blur(a, .8), 0); a = a / a.mean() * .55; warm = np.stack([a ** .92, a, a ** 1.06], -1)
    k = 2.4; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return png(warm), png(n * .5 + .5)
