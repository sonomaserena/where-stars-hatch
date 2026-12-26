# Planet's recorded sounds for the game, just as Serena approved them in the film (D-141):   python3 sounds.py
# ElevenLabs' music, three mumbles and two falling stars from sound/, at the film's levels. The brown noise is made in the game's own code.
import subprocess, numpy as np, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; H = os.path.dirname(os.path.abspath(__file__)); OUT = H + '/../../assets/audio/'; rng = np.random.default_rng(7); UP = 1.6 / 0.9      # the film's last lift, and the game's own master gain taken off
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/sound/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
rms = lambda x: np.sqrt((x ** 2).mean()); db = lambda v: 10 ** (v / 20); band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
n = int(SR * 3.2); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 1.9)[:, None]; ir = band(ir, 200, 3500); ir /= np.sqrt((ir ** 2).sum(0))
def far(x, level, pan, wet, fade=0.4):
    f = int(SR * fade); x = x.copy(); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; loud = np.abs(x).max(1) > 0.1 * np.abs(x).max(); x = x / rms(x[loud]) * db(level); p = np.linspace(*pan, len(x)); m = x.mean(1); x = np.stack([m * np.cos(p * np.pi / 2), m * np.sin(p * np.pi / 2)], 1) * 1.41
    y = np.vstack([x, np.zeros_like(ir)]); y = (1 - wet) * y + wet * np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1); e = int(SR * 0.8); y[-e:] *= np.linspace(1, 0, e)[:, None]; return y * UP
def save(name, x, rate): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(x.shape[1]), '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', OUT + name], input=x.astype(np.float32).tobytes()); print(name, os.path.getsize(OUT + name), 'rms', round(20 * np.log10(rms(x)), 1), 'peak', round(np.abs(x).max(), 2), round(len(x) / SR, 1), 's')
for i, (f, pan) in enumerate(((1, (0.05, 0.95)), (2, (0.9, 0.15)))): save(f'far-star-{i}-v1.m4a', far(load(f'fall-{f}.mp3'), -30, pan, 0.45), '96k')
for i in range(3): save(f'far-mumble-{i}-v1.m4a', far(band(load(f'mumble-{i + 1}.mp3'), 380, 2300), -33, (0.66, 0.62), 0.42), '96k')
m = load('music.mp3').mean(1, keepdims=True); m = m[:int(SR * 124)]; save('far-music-v1.m4a', m / rms(m) * db(-24) * UP, '112k')
