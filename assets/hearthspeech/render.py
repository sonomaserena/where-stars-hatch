"""Rebuild the resident clips, measured playback gains and dry review reel.
Requires Python 3, NumPy, SciPy and ffmpeg. Paths are relative to this file.
"""
from pathlib import Path
import json
import re
import subprocess

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent
SR = 24000
TARGET = -46  # maximum 400 ms momentary LUFS, mono before the game master
F, T, N = 'feminine', 'soft-tenor', 'neutral'
# Base, semitones, tempo, gap ms, attack ms, lowpass Hz, room send, pulses, end glide, trim dB
PROFILES = {
    'birdsong':     (F, 3.1, 1.06, 44, 26, 3200, .09, 2,  1.4,  0),
    'gardener':     (F, 1.8,  .84, 77, 56, 2450, .04, 2, -1.1,  0),
    'juniper':      (F, 4.8, 1.32, 33, 10, 4050, .02, 3,   .7, -1),
    'clover':       (F, 3.8,  .96, 63, 37, 3550, .16, 2,   .4, -1),
    'mallow':       (F, 5.5,  .85, 85, 66, 2400, .12, 2,  -.5, -2),
    'mothkeeper':   (F,  .9,  .93, 94, 68, 1900, .21, 2, -1.6, -2),
    'angler':       (T, 5.0,  .84, 60, 34, 3500, .04, 2,  -.5,  1),
    'bramble':      (T, 3.4, 1.18, 42, 14, 2350, .03, 2, -1.2,  0),
    'peregrine':    (T, 6.3,  .97, 72, 18, 4500, .12, 2,  1.1,  0),
    'fern':         (T, 5.8,  .96, 85, 47, 2600, .08, 2, -2.8, -1),
    'nettle':       (T, 5.1, 1.27,  0,  9, 3650, .00, 1,  -.8,  0),
    'cartographer': (N, -.9, 1.04, 65, 15, 3300, .03, 3,  -.5,  0),
}


def ff(args, samples=None):
    raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '1']
    head = ['-i', str(samples)] if isinstance(samples, Path) else raw + ['-i', '-']
    data = None if isinstance(samples, Path) else samples.astype('<f4').tobytes()
    return subprocess.run(['ffmpeg', '-hide_banner', '-y', *head, *args],
                          input=data, capture_output=True, check=True)


def pcm(source, filters='anull'):
    return np.frombuffer(ff(['-af', filters, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                            source).stdout, dtype='<f4').astype(float)


def render(base, pitch, tempo, gap, attack, cutoff, room, count, glide, trim):
    x = pcm(ROOT / 'bases' / (base + '.mp3'))
    active = np.flatnonzero(abs(x) > .035 * max(abs(x)))
    x = x[max(0, active[0]-360):active[-1]+480]
    # Time stretch separately so slower residents keep their register.
    ratio = 2 ** (pitch / 12)
    x = pcm(x, f'atempo={tempo / ratio}')
    pos = np.cumsum(ratio * 2 ** (np.linspace(0, glide, len(x)*2) / 12))
    x = np.interp(pos[pos < len(x)], np.arange(len(x)), x)
    # Cut near a quiet point. Let the second syllable carry even at phone volume.
    env = signal.fftconvolve(abs(x), np.ones(480)/480, mode='same')
    cuts = [0]
    for i in range(1, count):
        lo, hi = [int(len(x)*(i+d)/count) for d in (-.24, .24)]
        cuts.append(lo + np.argmin(env[lo:hi]))
    parts = np.split(x, cuts[1:])
    phrase = []
    for i, part in enumerate(parts):
        n = min(attack*24, len(part)//2)
        part[:n] *= np.sin(np.linspace(0, np.pi/2, n))**2
        m = min(720, len(part)//2)
        part[-m:] *= np.linspace(1, 0, m)
        part *= min(4, .14 / max(.001, part.std())) * (1 - i*.09)
        if i:
            phrase.append(np.zeros(gap*24))
        phrase.append(part)
    x = signal.sosfilt(signal.butter(2, [110, cutoff], fs=SR, btype='band', output='sos'),
                       np.concatenate(phrase))
    # Short, repeatable diffuse reflection tail.
    t = np.arange(3840) / SR
    ir = np.random.default_rng(43).normal(size=len(t)) * np.exp(-t/.033) * (t > .013)
    y = np.pad(x, (0, len(t)-1)) + room * signal.fftconvolve(x, ir/np.linalg.norm(ir))
    y[-480:] *= np.linspace(1, 0, 480)
    return y * (.78 / max(abs(y)))


def main():
    path = ROOT / 'manifest.json'
    entries = json.loads(path.read_text())
    reel = []
    for i, item in enumerate(entries):
        key = item['key']
        clip = ROOT / (key + '.mp3')
        trim = 0
        if key in PROFILES:
            profile = PROFILES[key]
            trim = profile[-1]
            ff(['-b:a', '96k', str(clip)], render(*profile))
            entries[i] = item = dict(id=item['id'], key=key, base=profile[0])
        report = ff(['-af', 'apad=pad_dur=0.4,ebur128', '-f', 'null', '-'], clip)
        loud = max(map(float, re.findall(r' M:\s*(-?[\d.]+)', report.stderr.decode())))
        level = round(10 ** ((TARGET + trim - loud)/20), 6)
        x = pcm(clip)
        assert 0 < level < .4 and max(abs(x)) < 1 and len(x) < 1.5*SR
        item['gain'] = level
        reel.append(np.pad(x * level, (0, int(1.5*SR)-len(x))))
        print(key, len(x)/SR, round(20*np.log10(x.std()*level), 1), 'dBFS RMS')
    path.write_text(json.dumps(entries, indent=2) + '\n')
    ff(['-b:a', '96k', str(ROOT / 'listen.mp3')], np.concatenate(reel) * 4)


if __name__ == '__main__':
    main()
