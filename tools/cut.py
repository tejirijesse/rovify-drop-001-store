"""Cuts product sheets into img/<slug>.webp, adds the Rovify symbol, and rewrites photos.js.
Usage: python cut.py <folder with 1.png, 2.png ...>   (needs pillow, numpy, scipy, svgpathtools)"""
import sys, os, re, glob, json
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label, find_objects, binary_dilation
from svgpathtools import parse_path
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# slug: (symbol centre x, symbol top y, symbol height) as fractions of the product's own box
S = {
 1: [("court-jersey",.68,.26,.055),("court-shorts",.83,.80,.06),("performance-tee",.62,.24,.05),
     ("performance-long-sleeve",.60,.24,.05),("womens-court-jersey",.66,.31,.05),("oversized-hoodie",.60,.42,.05)],
 2: [("core-tee",.61,.24,.05),("crewneck-sweatshirt",.60,.27,.05),("windbreaker",.62,.37,.05),
     ("track-pants",.78,.22,.04),("longline-track-shorts",.80,.84,.055),("heritage-football-polo",.62,.27,.05)],
 3: [("fitted-performance-tee",.62,.25,.045),("compression-shorts",.80,.78,.065),("capri-leggings",.74,.84,.04),
     ("racerback-sports-bra",.50,.86,.06),("fitted-zip-jacket",.61,.28,.045),("quarter-zip-top",.61,.28,.045)],
 4: [("flared-pants",.66,.14,.035),("performance-skort",.22,.70,.065),("performance-skull-cap",.50,.66,.09),
     ("performance-headband",.50,.48,.18),("crew-socks",None,.18,.05),("field-cap",.40,.40,.12)],
 5: [("sports-bag",.50,.60,.09),("train-001",.70,.46,.075)],
}
PATH = parse_path(re.search(r' d="([^"]+)"', open(R + "/symbol.svg").read()).group(1))
PTS = np.array([[PATH.point(t).real, PATH.point(t).imag] for t in np.linspace(0, 1, 900)])
PTS -= PTS.min(0); PTS /= PTS[:, 1].max()
def stamp(im, cx, top, h):
    k = 4; w = PTS[:, 0].max() * h; box = (int(w) + 4, int(h) + 4)
    m = Image.new("L", (box[0] * k, box[1] * k)); fx, fy = (cx - w / 2) % 1, top % 1
    ImageDraw.Draw(m).polygon([((x * h + fx + 1) * k, (y * h + fy + 1) * k) for x, y in PTS], fill=255)
    im.paste((244, 244, 244), (int(cx - w / 2) - 1, int(top) - 1), m.resize(box, 1))
os.makedirs(R + "/img", exist_ok=True)
for n, items in S.items():
    f = f"{sys.argv[1]}/{n}.png"
    if not os.path.exists(f): continue
    a = np.asarray(Image.open(f).convert("RGB")).astype(float)
    ink = a.min(2) < 200
    rows = np.where(ink.any(1))[0]; a = a[:rows.max() + 60]; ink = ink[:rows.max() + 60]
    lab, _ = label(binary_dilation(ink, iterations=7)); obs = [(i + 1, s) for i, s in enumerate(find_objects(lab))]
    cells = {}; cols = 3 if len(items) == 6 else 2; H, W = ink.shape
    for i, s in obs:
        if (lab[s] == i).sum() < 1500: continue
        cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
        r = int(cy > H / 2) if cols == 3 else 0; cells.setdefault(r * cols + min(int(cx / W * cols), cols - 1), []).append((i, s))
    print(n, {k: len(v) for k, v in sorted(cells.items())})
    for j, (slug, sx, sy, sh) in enumerate(items):
        parts = cells[j]; y0 = min(s[0].start for _, s in parts); y1 = max(s[0].stop for _, s in parts)
        x0 = min(s[1].start for _, s in parts); x1 = max(s[1].stop for _, s in parts)
        c = np.clip((a[y0:y1, x0:x1] - 12) * 255 / (246 - 12) + 12 * (a[y0:y1, x0:x1] < 246), 0, 255)
        c[~np.isin(lab[y0:y1, x0:x1], [i for i, _ in parts])] = 255
        p = Image.fromarray(c.astype("uint8")); k = 1020 / max(p.size); p = p.resize((round(p.width * k), round(p.height * k)), 1)
        o = Image.new("RGB", (1200, 1200), "white"); ox, oy = (1200 - p.width) // 2, (1200 - p.height) // 2; o.paste(p, (ox, oy))
        if slug == "train-001":  # remove stray lettering from the tongue
            m = Image.new("L", o.size); ImageDraw.Draw(m).polygon([(646, 417), (700, 376), (708, 386), (655, 427)], fill=255)
            q = np.asarray(o).copy(); q[(np.asarray(m) > 0) & (q.min(2) > 45)] = (27, 27, 27); o = Image.fromarray(q)
        if sx is None:
            q = np.asarray(p.convert("L"))[int(p.height * (sy + sh / 2))] < 128; e = np.flatnonzero(np.diff(np.r_[0, q.astype(int), 0]))
            xs = [(l + r) / 2 for l, r in zip(e[::2], e[1::2]) if r - l > 60]
        else: xs = [sx * p.width]
        for x in xs: stamp(o, ox + x, oy + sy * p.height, sh * max(p.height, p.width * .6))
        o.save(f"{R}/img/{slug}.webp", quality=88, method=6)
done = sorted(os.path.basename(f)[:-5] for f in glob.glob(R + "/img/*.webp"))
open(R + "/photos.js", "w").write("window.PHOTOS = " + json.dumps(done) + "; // written by tools/cut.py\n"); print(len(done), "photos")
