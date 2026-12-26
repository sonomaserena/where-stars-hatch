# The sound of Planet for the film: ElevenLabs music, mumbles and falling stars over brown noise made here.  python3 mix.py OUT seconds [quiet]
import sys, subprocess, numpy as np, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; H = os.path.dirname(os.path.abspath(__file__)); out, secs, quiet = sys.argv[1], float(sys.argv[2]), 'quiet' in sys.argv; N = int(SR * secs); rng = np.random.default_rng(7); t = np.arange(N) / SR
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/sound/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
rms = lambda x: np.sqrt((x ** 2).mean()); db = lambda v: 10 ** (v / 20); band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
mix = np.zeros((N, 2))
# space: brown noise with some body where a phone's speaker can carry it, breathing about every twelve seconds
w = rng.standard_normal((N, 2)); w = 0.55 * w + 0.45 * w.mean(1, keepdims=True); low = band(w, 40, 220); mid = band(w, 220, 620); s = low / rms(low) + 0.55 * mid / rms(mid); s *= (1 + 0.22 * np.sin(2 * np.pi * t / 12.3) + 0.10 * np.sin(2 * np.pi * t / 7.7 + 1))[:, None]; mix += s / rms(s) * db(-31 if quiet else -35)
ir = rng.standard_normal((int(SR * 3.2), 2)) * np.exp(-np.arange(int(SR * 3.2)) / SR * 1.9)[:, None]; ir = band(ir, 200, 3500); ir /= np.sqrt((ir ** 2).sum(0))
def add(x, at, level, pan=(0.5, 0.5), wet=0.5, fade=0.4):
    f = int(SR * fade); x = x.copy(); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; loud = np.abs(x).max(1) > 0.1 * np.abs(x).max(); x = x / rms(x[loud]) * db(level); p = np.linspace(*pan, len(x)); m = x.mean(1); x = np.stack([m * np.cos(p * np.pi / 2), m * np.sin(p * np.pi / 2)], 1) * 1.41
    y = np.vstack([x, np.zeros_like(ir)]); y = (1 - wet) * y + wet * np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1); a = int(at * SR); n = min(len(y), N - a); mix[a:a + n] += y[:n] if n > 0 else 0
for at, f, pan in [(10.3, 1, (0.05, 0.95))] + ([(38, 2, (0.9, 0.15))] if quiet else []): add(load(f'fall-{f}.mp3'), at, -30, pan, 0.45)
for at, f in ((16.5, 1), (30.5, 2), (44, 3)): add(band(load(f'mumble-{f}.mp3'), 380, 2300), at, -33, (0.66, 0.62), 0.42)
if not quiet: m = load('music.mp3')[:N]; m = np.vstack([m, np.zeros((N - len(m), 2))]); g = np.clip(t / 6, 0, 1) ** 2; mix += m / rms(m) * db(-24) * g[:, None]
mix *= np.minimum(np.clip(t / 2, 0, 1), np.clip((secs - t) / 3, 0, 1))[:, None]; print('peak', np.abs(mix).max().round(2)); mix *= min(1.6, 0.8 / np.abs(mix).max())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', '192k', out], input=mix.astype(np.float32).tobytes())
