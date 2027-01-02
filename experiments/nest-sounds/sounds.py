# The Nest's kettle and teaspoon, as heard from the grass outside (2.9, D-191):   python3 sounds.py <folder with kettle.mp3, kettle-rumble.mp3 and spoon.mp3>
# The takes are ElevenLabs', from Serena's account. Their generation IDs and checksums are in assets/audio/README.md; they aren't kept here (see "Rights" there).
# Each is trimmed, evened out, put in a small furnished room, and heard through the wall. How loud each is in the game is one number, in game/src/platform/audio.js.
import subprocess, sys, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/audio/'; SRC = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else OUT
db = lambda v: 10 ** (v / 20)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def cut(x, a, b): return x[int(a * SR):int(b * SR)].copy()
def fades(x, i, o): a, b = int(i * SR), int(o * SR); x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x
def filt(x, kind, f, n=1): return sosfilt(butter(n, f, kind, fs=SR, output='sos'), x)
def even(x, over, ratio, back):      # no one clink stands out: whatever goes over the line comes back towards it, at once, and lets go slowly
    e = np.abs(x); k = np.exp(-1 / (back * SR)); env = np.empty_like(e); v = 0.0
    for i, s in enumerate(e): v = s if s > v else v * k; env[i] = v
    ahead = int(0.002 * SR); env = np.maximum(env, np.concatenate([env[ahead:], np.zeros(ahead)])); line = db(over)
    return x * np.where(env > line, (line / np.maximum(env, 1e-9)) ** (1 - 1 / ratio), 1)
def room(x, wet, secs=0.45):         # a low ceiling, wool and books: short and dull. Made of random numbers with a fixed seed
    n = int(SR * secs); ir = np.random.default_rng(9).standard_normal(n) * np.exp(-np.arange(n) / SR * 14); ir = filt(filt(ir, 'high', 250), 'low', 1600); ir /= np.sqrt((ir ** 2).sum())
    return (1 - wet) * np.concatenate([x, np.zeros(n)]) + wet * fftconvolve(np.concatenate([x, np.zeros(n)]), ir)[:len(x) + n]
def save(name, x, loud):              # loud: the loudest 0.4 s, so the two files arrive at known levels
    w = int(0.4 * SR); p = np.convolve(x ** 2, np.ones(w) / w, 'valid').max() ** 0.5; x = x / p * db(loud)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', OUT + '/' + name], input=x.astype(np.float32).tobytes(), check=True)
    print(name, os.path.getsize(OUT + '/' + name), 'bytes', round(len(x) / SR, 2), 's, peak', round(np.abs(x).max(), 3))

# the kettle: one take's bubbles, a few and then more, over a little of another's low rumble. A phone carries the bubbles and hardly any of the rumble, and the garden's music covers
# that too, so the bubbles lead. It's 7.2 s long: gone before her first murmur, which is as low as the rumble is
b = cut(load('kettle.mp3'), 1.55, 8.3); b = even(filt(b, 'high', 350, 2), -50, 2.5, 0.05); r = cut(load('kettle-rumble.mp3'), 1.5, 8.25); r = filt(filt(r, 'high', 180, 2), 'low', 600)
b /= np.sqrt((b ** 2).mean()); r /= np.sqrt((r ** 2).mean()); k = filt(room(b + db(-4) * r, 0.35), 'low', 1700, 2)
save('nest-kettle-v1.m4a', fades(k, 1.0, 2.2), -26)
# the spoon: the first knock is left out, and the last ones on the rim are brought down among the rest
s = cut(load('spoon.mp3'), 0.62, 6.75); s = filt(s, 'high', 300, 2); s = even(s, -36, 3.5, 0.09); s = filt(room(s, 0.45), 'low', 1500, 2)
save('nest-spoon-v1.m4a', fades(s, 0.03, 0.5), -26)
