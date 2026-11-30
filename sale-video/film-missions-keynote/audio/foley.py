"""Foley for SmartPLAY "7 days", keynote cut: every on-screen action gets a sound; pitched sounds take their notes from the score's harmony.json,
camera whips get whooshes sized by the measured camera speed. Usage: sfx.py <events.json> <camspeed.json> <harmony.json> <out.wav>"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, click, step, add

ev = json.load(open(sys.argv[1]))['ev']; HAR = json.load(open(sys.argv[2]))
DUR = float(os.environ.get("DUR", 61.0)); N = int(DUR * SR); out = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def chord(t):
    b = max(0, min(len(HAR) - 1, int(t // 2))); return HAR[b]['notes']
def note(t, deg, octv=1):   # the deg-th chord tone at time t, octave-shifted
    ns = sorted(n % 12 + 60 for n in chord(t)); return ns[deg % len(ns)] + 12 * (octv + deg // len(ns))

def marimba(f, d=.7, v=1.0):
    tt = t_(d)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, .28) + .3 * np.sin(2 * np.pi * f * 3.93 * tt) * env_exp(d, .045) + .1 * np.sin(2 * np.pi * f * 9.2 * tt) * env_exp(d, .01)
    return norm(x + hp(noise(d), 3000) * env_exp(d, .002) * .25) * v
def bell(f, d=1.2, v=1.0):
    tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * r * tt) * env_exp(d, tau) for r, a, tau in [(1, 1, .5), (2.01, .45, .3), (3.0, .25, .18), (4.2, .15, .1)])
    return norm(x) * v
def blip(f, d=.12, v=1.0):
    tt = t_(d); return norm(np.sin(2 * np.pi * f * tt) * env_exp(d, .025) * (1 - np.exp(-tt / .002))) * v
def poppy(f0=500, f1=1400, d=.16, v=1.0):
    tt = t_(d); f = f0 + (f1 - f0) * tt / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .045)) * v
def boing(v=1.0):
    d = .6; tt = t_(d); f = 180 + 260 * np.exp(-tt / .25) * (1 + .5 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt / .2))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .2)) * v
def rise(d, v=1.0, lo=300, hi=3000):
    tt = t_(d); n = noise(d); o = np.zeros_like(n)
    for i in range(0, len(n), 480):
        f = lo * (hi / lo) ** (i / len(n)); seg = bp(n[max(0, i - 2000):i + 480], f * .8, f * 1.25); o[i:i + 480] = seg[-len(o[i:i + 480]):]
    return norm(o) * (tt / d) ** 1.5 * v
def fall(d=.35, v=1.0):   # descending whistle for things dropping from above
    tt = t_(d); f = 1800 * (1 - .7 * tt / d); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2) * v
def crumble(d=.4, v=1.0, n=26, pitch=1.0):
    o = np.zeros(int((d + .1) * SR)); r = np.random.default_rng(int(d * 1000 + n))
    for k in range(n):
        c = click(pitch * (.7 + r.random() * .8), .3 + r.random() * .7); s = int(r.random() ** 1.3 * d * SR); o[s:s + len(c)] += c[:len(o) - s]
    return norm(o) * v
def build(d=1.0, v=1.0, n=40):   # cubes stacking up: ticks rising in pitch
    o = np.zeros(int((d + .1) * SR))
    for k in range(n):
        c = click(.8 + k / n * 1.2, .5); s = int(k / n * d * SR); o[s:s + len(c)] += c[:len(o) - s]
    return norm(o) * v
def slam(v=1.0, f=55):
    d = 1.2; tt = t_(d)
    sub = np.sin(2 * np.pi * f * tt * (1 - .2 * tt)) * env_exp(d, .22)
    body = lp(noise(d), 500) * env_exp(d, .06); crack = hp(noise(d), 2500) * env_exp(d, .012)
    paper = bp(noise(d), 1500, 7000) * env_exp(d, .25) * .25
    return norm(sub + body * .8 + crack * .5 + paper) * v
def stampS(v=1.0):
    d = .5; tt = t_(d); return norm(lp(noise(d), 900) * env_exp(d, .03) + np.sin(2 * np.pi * 90 * tt) * env_exp(d, .07) + hp(noise(d), 3000) * env_exp(d, .006) * .6) * v
def swish(d=.3, v=1.0):
    return norm(bp(noise(d), 2000, 8000) * np.sin(np.pi * t_(d) / d) ** 2) * v
def key(v=1.0):
    d = .05; tt = t_(d); return norm(hp(noise(d), 2000) * env_exp(d, .004) + np.sin(2 * np.pi * 3200 * tt) * env_exp(d, .003) * .4) * v

DAYN = [74, 76, 78, 81, 83, 86, 88]   # one note per day: D E F# A B D' E'
R = np.random.default_rng(7)
for e in sorted(ev, key=lambda e: e['t']):
    t, ty = e['t'], e['type']; k = e.get('k', 0)
    if ty == 'glass': add(out, bell(hz(81 + 3 * k), .6, .12), t, 1, 0); add(out, click(1.4, .12), t, 1, 0)
    elif ty == 'die': tt = t_(1.4); f = 220 * (1 - .25 * tt / 1.4); add(out, norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(1.4, .5)) * .16, t, 1, float(R.uniform(-.3, .3))); add(out, click(.6, .2), t, 1, .2)
    elif ty == 'tick': add(out, click(1.1 + .06 * (k % 7), .1), t, 1, 0)
    elif ty == 'shimmer': add(out, rise(1.2, .07, 1500, 9000), t, 1, 0)
    elif ty == 'collapse': add(out, swish(.22, .09), t, 1, 0); add(out, poppy(900, 300, .12, .05), t, 1, 0)
    elif ty == 'plop': add(out, thump(.3, 120), t, 1); add(out, swish(.15, .05), t - .1, 1, 0)
    elif ty == 'press': add(out, slam(.28, 70), t, 1); add(out, click(.9, .2), t, 1, 0)
    elif ty == 'day': g = .5 if e.get('soft') else 1; add(out, marimba(hz(DAYN[k % 7]), .7, .26 * g), t, 1, 0); add(out, bell(hz(DAYN[k % 7] + 12), .9, .1 * g), t, 1, 0)
    elif ty == 'glassbig': add(out, thump(.35, 110), t, 1); add(out, bell(hz(86), 1.0, .16), t, 1, 0)
    elif ty == 'bell': add(out, bell(hz(93), 1.2, .16), t, 1, .1); add(out, bell(hz(90), 1.2, .13), t + .16, 1, -.1)
    elif ty == 'grain': add(out, key(.06), t, 1, 0); add(out, blip(hz(86 + (k % 3) * 2), .05, .025), t, 1, 0)
    elif ty == 'whoosh': add(out, whoosh(.5, .22 * e.get('v', 1)), t, 1, 0)
    elif ty == 'reward': g = .6 if e.get('soft') else 1; [add(out, bell(hz(n), 2.2, .14 * g), t + i * .03, 1, -.3 + .2 * i) for i, n in enumerate([74, 78, 81, 86])]; add(out, slam(.35 * g, 55), t, 1)
    elif ty == 'whip': add(out, whoosh(.6, .4), t - .08, 1, 0)
    elif ty == 'spark': add(out, blip(hz(DAYN[int(R.integers(0, 7))] + 12), .09, .03), t + float(R.uniform(0, .06)), 1, float(R.uniform(-.6, .6)))
    elif ty == 'slide': add(out, swish(.2, .07), t, 1, -.3)
    elif ty == 'pair': add(out, marimba(hz(DAYN[(k * 2) % 7]), .5, .2), t, 1, .3); add(out, click(1.2, .12), t, 1, .3)
    elif ty == 'toot':   # a short brassy note for each blow of the trumpets
        d = .3; tt = t_(d); f0 = hz([69, 74, 78][k % 3]); x = sum(np.sin(2 * np.pi * f0 * h * tt) / h for h in range(1, 9)) * (1 - np.exp(-tt / .012)) * env_exp(d, .16)
        add(out, norm(lp(x, 3200)) * .16, t, 1, -.25); add(out, norm(lp(x, 3200)) * .16, t + .004, 1, .25)
    elif ty == 'lock': add(out, thump(.5 if e.get('big') else .3, 80), t, 1); add(out, bell(hz(86 if e.get('big') else 81), 1.6, .16), t, 1, 0)
out *= .9
peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
import wave
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
