"""Score for SmartPLAY "7 days", keynote cut. 61 s, 120 BPM, D major pentatonic, beat = 0.5 s.
An additive process: each day that lights adds its note to the marimba pattern (D E F# A B D' E'); the seven notes are the theme
at day 7; three phased voices when the whole site fills; one chord under each number and under the logo.
Digital silence 21.5-22.5 (the freeze).    LIB=<library> "$LIB/.venv/bin/python" -I audio/compose.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp
S.seed(31); DUR = 61.0; B = .5
DAYN = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6']; DAYT = [12.5, 14.5, 15.5, 16.5, 17.5, 26.5, 28.0]
ev = []
def E(t, inst, p, d, v, pan=0., **kw):
    if 21.5 <= t < 22.5: return
    ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
def pad(t0, t1, notes, v=.2):
    for i, p in enumerate(notes): E(t0, 'violas' if i else 'cellos', p, t1 - t0 + .1, v, [-.3, 0, .3][i % 3], attack=.5, release=.8)
def pattern(t0, t1, notes, v=.34, pan=.0, off=0.):   # 8th notes cycling through the notes that exist so far
    k = 0; t = t0
    while t < t1 - 1e-6:
        n = notes(t) if callable(notes) else notes
        E(t + off, 'marimba', n[k % len(n)], .28, v + (.08 if k % 4 == 0 else 0), pan); k += 1; t += B / 2
# 0-8 the problem: a drone, and a pulse that stops when the customer goes
pad(0, 8, ['D3', 'A3', 'E4'], .2)
# 8-21.5 additive: the pattern starts on two notes and gains one per day
have = lambda t: ['D5', 'A4'] + [n for n, tt in zip(DAYN, DAYT) if t >= tt]
pad(8, 14, ['D3', 'A3', 'F#4']); pad(14, 18, ['G3', 'B3', 'D4']); pad(18, 21.5, ['A3', 'E4', 'C#4'])
pattern(9.0, 21.5, have)
for t in np.arange(14, 21.5, 1.0): E(t, 'contrabass_pizz', 'D2' if t < 18 else 'A2', .4, .6)
for t in np.arange(10, 21.5, .25): E(t, 'shaker', 'down' if int(t * 4) % 2 == 0 else 'up', None, .14, .35)
# 22.5-27.5 the reminder: pad only; the pattern comes back when day 6 lights
pad(22.5, 27.5, ['B2', 'F#3', 'D4'], .2); pattern(26.5, 28.0, have)
# 28-34 day 7: the seven notes as the theme, then one chord
for k, n in enumerate(DAYN): E(28.0 + k * .25, 'marimba', n, .5, .7, .05); E(28.0 + k * .25, 'glockenspiel', n, .8, .3, .2)
pad(28, 34, ['D3', 'A3', 'F#4'], .26)
for p in ['D4', 'F#4', 'A4', 'D5']: E(30.0, 'vibraphone', p, 3.6, .34)
E(30.0, 'timpani', 'D2', 2.0, .5); E(30.0, 'sus_cymbal', 'hit', None, .22)
pattern(31.0, 34.0, DAYN, .3)
# 34-39 everyone: the same pattern in three voices, a 16th apart
pad(34, 39, ['G3', 'D4', 'B4'], .26)
for j, (pan, off) in enumerate([(-.5, 0), (.0, .125), (.5, .25)]): pattern(34.0, 39.0, DAYN, .3 - .03 * j, pan, off)
for t in np.arange(34, 39, .5): E(t, 'contrabass_pizz', 'G2', .4, .62)
for t in np.arange(34, 39, .25): E(t, 'shaker', 'down' if int(t * 4) % 2 == 0 else 'up', None, .2, .35)
for t in np.arange(34.5, 39, 1.0): E(t, 'claps', 'solo', None, .3, -.2)
E(34.0, 'timpani', 'G2', 1.5, .5)
# 39-46.5 goals: a thin bed
pad(39, 46.5, ['B2', 'F#3', 'D4'], .2)
for t in np.arange(39, 46.5, 1.0): E(t, 'contrabass_pizz', 'B2', .4, .5)
for t in np.arange(39, 46.5, .5): E(t, 'shaker', 'down', None, .12, .35)
# 46.5-54 the numbers: near-silence, one chord as each locks
pad(46.5, 54, ['A2', 'E3'], .12)
for t, ch in ((50.0, ['A4', 'C#5', 'E5', 'A5']), (52.0, ['G4', 'B4', 'D5', 'G5'])):
    for p in ch: E(t, 'vibraphone', p, 2.4, .32)
    E(t, 'glockenspiel', ch[-1].replace('5', '6'), 1.2, .3, .2)
# 54-61 end: the theme, the pattern, the last chord
pad(54, 61, ['D3', 'A3', 'F#4'], .24)
for k, n in enumerate(DAYN): E(54.0 + k * .125, 'marimba', n, .4, .6, .05)
E(55.0, 'timpani', 'D2', 2.0, .45); E(55.0, 'sus_cymbal', 'hit', None, .2)
for p in ['D4', 'A4', 'D5']: E(55.0, 'vibraphone', p, 3.0, .3)
pattern(56.0, 59.0, DAYN, .26)
for t in np.arange(56, 59, 1.0): E(t, 'contrabass_pizz', 'D2', .4, .55)
for p in ['D4', 'F#4', 'A4', 'D5', 'E5']: E(59.0, 'vibraphone', p, 1.7, .3)
E(59.0, 'contrabass', 'D2', 1.6, .36, 0, attack=.2, release=.5)
mus = S.render(ev, dur=DUR)
def pulse(v):   # the low sine pulse
    d = .25; tt = t_(d); f = 58 + 50 * np.exp(-tt / .03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .08) * v).astype(np.float32)
for t in np.arange(0, 4.0, .5): add(mus, pulse(.34), float(t), 1, 0)
for t in list(np.arange(10, 21.5, 1.0)) + list(np.arange(28, 39, .5)) + list(np.arange(54, 59, 1.0)): add(mus, pulse(.3), float(t), 1, 0)
mus = S.room(mus, size=.3, mix=.1)
a, b = int(21.5 * SR), int(22.5 * SR); mus[a:b] = 0; fd = int(.03 * SR); mus[a - fd:a] *= np.linspace(1, 0, fd)[:, None]   # digital zero for the freeze
fade = int(.4 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
sf.write(os.path.join(ROOT, 'music/score.wav'), mus[:int(DUR * SR)], SR, subtype='PCM_24')
json.dump([{'bar': b, 't0': b * 2.0, 'chord': 'D', 'notes': [62, 66, 69], 'root': 38} for b in range(31)], open(os.path.join(ROOT, 'music/harmony.json'), 'w'))
open(os.path.join(ROOT, 'music/credits.txt'), 'w').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))))
print('score', mus.shape)
