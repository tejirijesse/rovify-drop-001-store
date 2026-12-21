"""Puts the official logos on the plain black garment pictures made in Canva, and makes the sage colour from the same pictures.
python tools/place_logos.py <folder with <piece>.png, front on the left, back on the right> [piece ...]   writes img/sealed/<piece>-<side>.webp and <piece>-sage-<side>.webp"""
import os, sys
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = sys.argv[1]
logo = {n: Image.open(f'{R}/art/canva/{n}.png').convert('RGBA') for n in ('front-chevron', 'front-jersey-01', 'back-rovify')}
# piece: share of the picture height, then (logo width as a share of the garment, middle of the logo from the top) front and back
P = {'t-shirt': (.80, .105, .42, .14, .085), 'long-sleeve': (.80, .105, .42, .165, .085), 'jersey': (.94, .25, .33, .20, .058),
     'ladies-set': (.94, .25, .34, .18, .062), 'ladies-t-shirt-set': (.94, .10, .21, .165, .052), 'hoodie': (.84, .085, .50, .16, .30),
     'football-jersey': (.94, 0, 0, 0, 0), 'ladies-training-set': (.94, 0, 0, .28, .300)}   # football: ROVIFY on the chest, symbol on the shorts, plain back. training set: symbol on the bra band and the hip
INK = {'': None, '-sage': (47, 50, 52)}   # black pictures have no suffix and keep the grey logos, sage gets dark charcoal
SAGE = [(0, (116, 122, 114)), (8, (158, 165, 155)), (16, (186, 192, 182)), (24, (200, 206, 196)), (34, (211, 216, 207)), (60, (226, 230, 223)), (255, (231, 234, 229))]

def match(im):
    """A picture that is already sage (football, for its charcoal piping): brighten it to the same sage as the rest."""
    mid = []
    for c in im.split():
        h = c.histogram(); h[:130] = [0] * 130; h[225:] = [0] * 31; t = sum(h) / 2; n = 0
        for v, k in enumerate(h):
            n += k
            if n >= t: mid.append(v); break
    return im.point([min(255, round(v * want / m)) for m, want in zip(mid, (199, 205, 195)) for v in range(256)])

def ramp(ch):
    out = []
    for v in range(256):
        (a, ca), (b, cb) = next((x, y) for x, y in zip(SAGE, SAGE[1:]) if x[0] <= v <= y[0])
        out.append(round(ca[ch] + (cb[ch] - ca[ch]) * (v - a) / (b - a)))
    return out

def sage(g):
    v = g.convert('L'); cover = v.point(lambda x: round(255 * min(1, max(0, (246 - x) / 196))))      # how much of each pixel is cloth
    tone = v.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))                    # cloth tone, without the white edge
    tone = Image.composite(v.filter(ImageFilter.GaussianBlur(1.1)), tone, cover.point(lambda x: 255 if x == 255 else 0).filter(ImageFilter.MinFilter(7)))
    return Image.composite(Image.merge('RGB', [tone.point(ramp(c)) for c in range(3)]), Image.new('RGB', g.size, 'white'), cover)

for n, (tall, fw, fy, bw, by) in P.items():
    if sys.argv[2:] and n not in sys.argv[2:]: continue
    src = Image.open(f'{SRC}/{n}.png').convert('RGB'); w = src.width; src = src.crop((0, 0, w, round(w * 2 / 3) - 4))
    halves = {'front': src.crop((0, 0, w // 2, src.height)), 'back': src.crop((w // 2, 0, w, src.height))}
    for colour, ink in INK.items():
        own = ink and os.path.exists(f'{SRC}/{n}{colour}.png')
        if own:
            s2 = match(Image.open(f'{SRC}/{n}{colour}.png').convert('RGB').crop((0, 0, w, src.height)))
            halves = {'front': s2.crop((0, 0, w // 2, src.height)), 'back': s2.crop((w // 2, 0, w, src.height))}
        for side, h in halves.items():
            g = h.crop(h.convert('L').point(lambda v: 255 if v < (235 if own else 200) else 0).getbbox())
            g = g if own else sage(g) if ink else g.point([min(255, round(255 * (v / 246) ** .86)) for v in range(256)] * 3)   # clean white, a little more fold detail
            k = min(1200 * tall / g.height, 960 / g.width) if side == 'front' else k
            g = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS)
            marks = []
            if n == 'football-jersey': marks = [('back-rovify', .33, .5, .215), ('front-chevron', .062, .70, .90)] if side == 'front' else []
            elif n == 'ladies-training-set' and side == 'front': marks = [('front-chevron', .08, .5, .300), ('front-chevron', .09, .84, .525)]
            elif side == 'front': marks = [('front-jersey-01' if n in ('jersey', 'ladies-set') else 'front-chevron', fw, .5, fy)]
            else: marks = [('back-rovify', bw, .5, by)]
            for name, share, x, y in marks:
                l = logo[name]; lw = round(g.width * share); l = l.resize((lw, round(lw * l.height / l.width)), Image.LANCZOS)
                a = l.getchannel('A').point(lambda a: round(a * .94))
                if ink: l = Image.new('RGBA', l.size, ink)
                l.putalpha(a)
                g.paste(l, (round(g.width * x - lw / 2), round(g.height * y) - l.height // 2), l)
            o = Image.new('RGB', (1000, 1200), 'white'); o.paste(g, ((1000 - g.width) // 2, round(600 + 600 * tall) - g.height if n == 'hoodie' else (1200 - g.height) // 2))
            o.save(f'{R}/img/sealed/{n}{colour}-{side}.webp', quality=86, method=6)
