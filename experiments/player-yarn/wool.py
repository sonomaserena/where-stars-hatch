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
def loc():
    """Wool rubbed into a loc: no direction left in it, only short hairs felted down every way, a few of them pale."""
    def lay(count, seed, long, bright, lift):
        r = np.random.default_rng(seed); h = np.zeros((S, S)); a = np.zeros((S, S)); x0, y0, z = r.uniform(0, S, count), r.uniform(0, S, count), r.uniform(.3, 1, count); way = r.uniform(0, np.pi, count); bend = r.normal(0, 2.4, count); L = r.uniform(.45, 1, count) * long
        for i in np.argsort(z):
            t = np.arange(0, 1, .7 / L[i]); w = way[i] + bend[i] * (t - .5); x = x0[i] + np.cumsum(np.cos(w)) * .42; y = y0[i] + np.cumsum(np.sin(w)) * .84
            for d in (-1, 0, 1): ix, iy = x.astype(int) % S, (y + d).astype(int) % S; v = lift * (z[i] * .6 + .4 * (1 - .5 * abs(d))); m = v > h[iy, ix]; h[iy[m], ix[m]] = v; a[iy[m], ix[m]] = bright(z[i])
        return h, a
    h, a = lay(5200, 21, 70, lambda z: .40 + .42 * z * z, 1); h2, a2 = lay(330, 22, 90, lambda z: 1.05, 1.04); a = np.maximum(a, a2); return blur(np.maximum(h, h2), .8), a, .85, .46
def spun():
    h, a = fibres(3000, 5, 150, 2, lambda z, c, r: (.34 + .62 * z * z * c)); h2, a2 = fibres(420, 9, 170, 1, lambda z, c, r: 1.15); a = np.maximum(a, a2 * (h2 > 0)); return blur(np.maximum(h, h2 * 1.05), .8), a, 1, .55
def pictures(kind=spun):
    h, a, deep, mean = kind(); a = np.maximum(blur(a, .8), 0); a = a / a.mean() * mean; warm = np.stack([a ** .92, a, a ** 1.06], -1)
    k = 2.4 * deep; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return png(warm), png(n * .5 + .5)
def nap():
    """Clipped wool for a buzz cut, seen from above: light and dark in the colour, and in the alpha which hairs go first as it thins (0 last, 1
    first), as many of each. NAP_THINS in player-hair.js reads it, so a fade goes to separate flecks and not to a wash."""
    h, a, _, _ = loc(); r = np.random.default_rng(31); f, g = (q / q.std() for q in (blur(r.normal(size=(S, S)), w) for w in (1.6, 9))); h = (h - h.mean()) / h.std(); a = np.maximum(blur(a, .8), 0); a = (.42 + .58 * a / a.mean()) * .50 * (1 + .05 * g)
    q = f + .35 * g - .9 * h; half = lambda x: x.reshape(S // 2, 2, S // 2, 2).mean((1, 3)); a, q = half(a), half(q); first = np.empty(q.size); first[np.argsort(q.ravel(), kind='stable')] = np.linspace(0, 1, q.size); first = first.reshape(q.shape); b = io.BytesIO(); Image.fromarray(np.round(np.clip(np.dstack([a ** .92, a, a ** 1.06, first]), 0, 1) * 255).astype('u1'), 'RGBA').save(b, 'PNG'); return b.getvalue()
