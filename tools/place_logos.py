"""Puts the official logos on the plain garment pictures made in Canva.
python tools/place_logos.py <folder with <piece>.png, front on the left, back on the right>   writes img/sealed/*.webp"""
import os, sys
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = sys.argv[1]
logo = {n: Image.open(f'{R}/art/canva/{n}.png').convert('RGBA') for n in ('front-chevron', 'front-jersey-01', 'back-rovify')}
# piece: share of the picture height, then (logo width as a share of the garment, middle of the logo from the top) front and back
P = {'t-shirt': (.80, .105, .42, .25, .16), 'long-sleeve': (.80, .105, .42, .25, .16), 'jersey': (.94, .25, .33, .34, .095),
     'ladies-set': (.94, .25, .34, .33, .10), 'ladies-t-shirt-set': (.94, .10, .21, .28, .085), 'hoodie': (.84, .085, .50, .28, .37)}
for n, (tall, fw, fy, bw, by) in P.items():
    im = Image.open(f'{SRC}/{n}.png').convert('RGB'); w = im.width; im = im.crop((0, 0, w, round(w * 2 / 3) - 4))
    im = im.point([min(255, round(255 * (v / 246) ** .86)) for v in range(256)] * 3)                       # clean white background, a little more fold detail
    for side, box in (('front', (0, 0, w // 2, im.height)), ('back', (w // 2, 0, w, im.height))):
        g = im.crop(box); m = g.convert('L').point(lambda v: 255 if v < 200 else 0); b = m.getbbox(); g = g.crop(b); m = m.crop(b)
        k = min(1200 * tall / g.height, 960 / g.width) if side == 'front' else k; g = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS)
        share, y, name = (fw, fy, 'front-jersey-01' if n in ('jersey', 'ladies-set') else 'front-chevron') if side == 'front' else (bw, by, 'back-rovify')
        l = logo[name]; lw = round(g.width * share); l = l.resize((lw, round(lw * l.height / l.width)), Image.LANCZOS)
        l.putalpha(l.getchannel('A').point(lambda a: round(a * .94)))
        g.paste(l, ((g.width - lw) // 2, round(g.height * y) - l.height // 2), l)
        o = Image.new('RGB', (1000, 1200), 'white'); o.paste(g, ((1000 - g.width) // 2, round(600 + 600 * tall) - g.height if n == 'hoodie' else (1200 - g.height) // 2))
        o.save(f'{R}/img/sealed/{n}-{side}.webp', quality=86, method=6)
