"""Turn a Figma "design context" export (React + Tailwind arbitrary classes) into one plain HTML page with inline styles,
download its assets into figma/src/, so tools/figma_shot.mjs can render any node of it crisply at any scale.
    python3 tools/figma_to_html.py <export.json> <out.html>"""
import json, re, sys, os, subprocess
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(HERE, 'figma/src')
t = json.load(open(sys.argv[1]))[0]['text']
prefix = re.search(r'const assetPathPrefix = "([^"]+)"', t).group(1)
assets = dict(re.findall(r'const (\w+) = `\$\{assetPathPrefix\}/([\w.]+)`', t))
for name in set(assets.values()):
    dst = os.path.join(SRC, name)
    if not os.path.exists(dst) or os.path.getsize(dst) == 0: subprocess.run(['curl', '-sfL', '-o', dst, f'{prefix}/{name}'], check=True)
body = t[t.index('return (') + 8: t.rindex(');\n}')]
W = {'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Bold': 700}
SIMPLE = {'absolute': 'position:absolute', 'relative': 'position:relative', 'contents': 'display:contents', 'flex': 'display:flex', 'block': 'display:block', 'inline-grid': 'display:inline-grid',
  'flex-col': 'flex-direction:column', 'flex-none': 'flex:none', 'shrink-0': 'flex-shrink:0', 'items-center': 'align-items:center', 'items-start': 'align-items:flex-start', 'items-end': 'align-items:flex-end',
  'justify-center': 'justify-content:center', 'text-center': 'text-align:center', 'text-right': 'text-align:right', 'text-white': 'color:#fff', 'text-black': 'color:#000', 'bg-black': 'background-color:#000', 'bg-white': 'background-color:#fff',
  'whitespace-nowrap': 'white-space:nowrap', 'max-w-none': 'max-width:none', 'size-full': 'width:100%;height:100%', 'w-full': 'width:100%', 'inset-0': 'inset:0', 'top-0': 'top:0', 'left-0': 'left:0',
  'overflow-clip': 'overflow:clip', 'overflow-hidden': 'overflow:hidden', 'text-ellipsis': 'text-overflow:ellipsis', 'pointer-events-none': 'pointer-events:none', 'object-cover': 'object-fit:cover',
  'border-solid': 'border-style:solid', 'not-italic': 'font-style:normal', 'content-stretch': 'align-content:stretch', 'isolate': 'isolation:isolate', 'cursor-pointer': '', 'col-1': 'grid-column-start:1', 'row-1': 'grid-row-start:1',
  'ml-0': 'margin-left:0', 'mt-0': 'margin-top:0', 'place-items-start': 'place-items:start', '[word-break:break-word]': 'word-break:break-word'}
ARB = {'inset': 'inset', 'left': 'left', 'top': 'top', 'right': 'right', 'bottom': 'bottom', 'w': 'width', 'h': 'height', 'rounded': 'border-radius', 'gap': 'gap', 'p': 'padding', 'mb': 'margin-bottom', 'z': 'z-index',
  'leading': 'line-height', 'tracking': 'letter-spacing', 'grid-cols': 'grid-template-columns', 'grid-rows': 'grid-template-rows', 'shadow': 'box-shadow'}
unknown = set()
def val(v):
    v = re.sub(r'var\([^,()]+,([^()]+)\)', r'\1', v.replace('\\/', '/')).replace('_', ' ')
    return re.sub(r'calc\(([^()]*)\)', lambda m: 'calc(' + re.sub(r'(?<=[\w%])([+-])(?=[\d.])', r' \1 ', m.group(1)) + ')', v)
def css(classes):
    out, tf = [], []
    for c in classes.split():
        if c in SIMPLE: out.append(SIMPLE[c]); continue
        if c == '-translate-x-1/2': tf.append('translateX(-50%)'); continue
        if c == '-translate-x-full': tf.append('translateX(-100%)'); continue
        if c == '-translate-y-1/2': tf.append('translateY(-50%)'); continue
        m = re.fullmatch(r'opacity-(\d+)', c)
        if m: out.append(f'opacity:{int(m.group(1)) / 100}'); continue
        m = re.fullmatch(r'scale-y-(\d+)', c)
        if m: tf.append(f'scaleY({int(m.group(1)) / 100})'); continue
        m = re.fullmatch(r'(-?[a-z-]+)-\[(.*)\]', c)
        if not m: unknown.add(c); continue
        k, v = m.group(1), val(m.group(2))
        if k in ARB: out.append(f'{ARB[k]}:{v}')
        elif k == 'size': out.append(f'width:{v};height:{v}')
        elif k == 'px': out.append(f'padding-left:{v};padding-right:{v}')
        elif k == 'py': out.append(f'padding-top:{v};padding-bottom:{v}')
        elif k == 'rotate': tf.append(f'rotate({v})')
        elif k == 'skew-x': tf.append(f'skewX({v})')
        elif k == 'bg': out.append(f'background-color:{v}')
        elif k == 'border': out.append(f'border-color:{v.replace("color:", "")}' if v.startswith(('#', 'rgb', 'color:')) else f'border-width:{v}')
        elif k == 'text': out.append(f'color:{v.replace("color:", "")}' if v.startswith(('#', 'rgb', 'color:')) else f'font-size:{v}')
        elif k == 'font': fam, _, wt = v.strip("'").partition(':'); out.append(f"font-family:'{fam}';font-weight:{W.get(wt, 400)}")
        elif k == 'drop-shadow': out.append(f'filter:drop-shadow({v})')
        else: unknown.add(c)
    if tf: out.append('transform:' + ' '.join(tf))
    return ';'.join(o for o in out if o)
def tag(m):
    s = m.group(0); st = ''
    mc = re.search(r'className="([^"]*)"', s)
    if mc: st = css(mc.group(1)); s = s.replace(mc.group(0), '')
    ms = re.search(r'style=\{\{ backgroundImage: "([^"]*)" \}\}', s)
    if ms: st += ';background-image:' + ms.group(1); s = s.replace(ms.group(0), '')
    s = re.sub(r'src=\{(\w+)\}', lambda a: f'src="src/{assets[a.group(1)]}"', s)
    close = s.endswith('/>'); s = s[:-2 if close else -1].rstrip() + f' style="{st}">'
    name = re.match(r'<(\w+)', s).group(1)
    return s + (f'</{name}>' if close and name != 'img' else '')
html = re.sub(r'<(?!/)[a-zA-Z][^<>]*?>', tag, body, flags=re.S).replace('{" "}', ' ')
html = re.sub(r'\{`([^`]*)`\}', r'\1', html)
left = re.findall(r'\{[^}]{0,40}\}', re.sub(r'style="[^"]*"', '', html))
css0 = """@font-face{font-family:'IBM Plex Sans Thai';font-weight:400;src:url(../fonts/IBMPlexSansThai-Regular.ttf)}@font-face{font-family:'IBM Plex Sans Thai';font-weight:500;src:url(../fonts/IBMPlexSansThai-Medium.ttf)}
@font-face{font-family:'IBM Plex Sans Thai';font-weight:600;src:url(../fonts/IBMPlexSansThai-SemiBold.ttf)}@font-face{font-family:'IBM Plex Sans Thai';font-weight:700;src:url(../fonts/IBMPlexSansThai-Bold.ttf)}
*,*::before,*::after{box-sizing:border-box;border-width:0;border-style:solid;margin:0;padding:0}html,body{background:transparent}img{display:block;max-width:100%}#root{position:relative;width:430px;height:932px}"""
open(sys.argv[2], 'w', encoding='utf-8').write(f'<!doctype html><meta charset="utf-8"><style>{css0}</style><div id="root">{html}</div>')
print('assets', len(set(assets.values())), '| unknown classes:', sorted(unknown), '| leftover braces:', left[:5])
