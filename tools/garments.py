"""Draws the six sealed pieces, front and back, as vector art in art/sealed/. No AI images.
Then: python tools/garments.py render   makes img/sealed/*.webp (needs Google Chrome and pillow)."""
import re, os, sys, subprocess, tempfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYM = re.search(r' d="([^"]+)"', open(R + '/symbol.svg').read()).group(1)
WM = open(R + '/wordmark.svg').read()
WVB = list(map(float, re.search(r'viewBox="([^"]+)"', WM).group(1).split()))
WIN = re.sub(r'fill="(?!none)[^"]*"', '', re.search(r'<svg[^>]*>(.*)</svg>', WM, re.S).group(1))
GREY = '#858585'
uid = 0

def tok(s): return re.findall(r'[A-Za-z]|-?\d*\.?\d+', s)
def flip(s):
    out, n = [], 0
    for t in tok(s):
        if t.isalpha(): out.append(t); n = 0
        else: out.append(('%g' % -float(t)) if n % 2 == 0 else t); n += 1
    return ' '.join(out)
def outline(segs):
    """Right half from top centre to bottom centre: list of 'x y' or 'x1 y1 x2 y2 x y'. Returns the full closed path."""
    p = [list(map(float, tok(s))) for s in segs]
    d = 'M%g %g' % tuple(p[0]); ends = [p[0]]
    for a in p[1:]:
        d += ('L' if len(a) == 2 else 'C') + ' '.join('%g' % v for v in a); ends.append(a[-2:])
    for i in range(len(p) - 1, 0, -1):
        a, e = p[i], ends[i - 1]
        if i == len(p) - 1 and a[-2]: d += 'L%g %g' % (-a[-2], a[-1])
        d += ('L%g %g' % (-e[0], e[1])) if len(a) == 2 else 'C%g %g %g %g %g %g' % (-a[2], a[3], -a[0], a[1], -e[0], e[1])
    return d + 'Z'

def line(d, c='#000', w=1, o=.5, extra=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-opacity="{o}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def both(d): return d + ' ' + flip(d)
def seam(d): # a stitched seam: dark groove, lit edge
    return line(d, '#000', 1.5, .75) + f'<g transform="translate(0 .9)">{line(d, "#fff", .55, .2)}</g>'
def stitch(d): return line(d, '#fff', .45, .26, 'stroke-dasharray="1.7 1.2"')

def part(d, folds=(), tone=1, seed=3, drape='0.016 0.005', amt=.42):
    """One cut of cloth: base colour, drape, folds, soft edges."""
    global uid; uid += 1; i = f'p{uid}'
    f = ''
    for k, path, w, o, b in folds: f += line(path, '#fff' if k == 'w' else '#000', w, o, f'filter="url(#b{b})"')
    return f'''<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="url(#cloth{tone})"/>
<g clip-path="url(#{i})"><filter id="{i}t" x="-200" y="-80" width="400" height="520" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="{drape}" numOctaves="2" seed="{seed}"/><feGaussianBlur stdDeviation="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/><feGaussianBlur stdDeviation="1.5"/><feDiffuseLighting surfaceScale="30" lighting-color="#fff"><feDistantLight azimuth="205" elevation="52"/></feDiffuseLighting><feGaussianBlur stdDeviation="2.2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.15 0 0 0 -.86"/></filter>
<rect x="-200" y="-80" width="400" height="520" filter="url(#{i}t)" opacity="{amt}"/>{f}
<rect x="-200" y="-80" width="400" height="520" filter="url(#knit)" opacity=".16"/>
<path d="{d}" fill="none" stroke="#000" stroke-opacity=".62" stroke-width="13" filter="url(#b5)"/><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.6" filter="url(#b1)"/></g>'''

DEFS = '''<defs><linearGradient id="cloth1" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="#1b1b1c"/><stop offset=".35" stop-color="#262627"/><stop offset=".7" stop-color="#1e1e1f"/><stop offset="1" stop-color="#161617"/></linearGradient>
<linearGradient id="cloth2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#29292a"/><stop offset="1" stop-color="#1b1b1c"/></linearGradient>
<linearGradient id="cloth3" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c0c0c"/><stop offset="1" stop-color="#161616"/></linearGradient>''' + ''.join(f'<filter id="b{n}" x="-300" y="-300" width="600" height="1000" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="{n}"/></filter>' for n in (1, 2, 3, 5, 8)) + '''
<filter id="knit" x="-200" y="-80" width="400" height="520" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".9 .7" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -.62"/></filter></defs>'''

def chev(y, h, x=0): return f'<path fill="{GREY}" transform="translate({x - h * .508:.2f} {y}) scale({h / 1000:.4f})" d="{SYM}"/>'
def word(y, w):
    k = w / WVB[2]; return f'<g fill="{GREY}" transform="translate({-w / 2} {y}) scale({k:.5f}) translate({-WVB[0]} {-WVB[1]})">{WIN}</g>'
def number(y, h):
    """The jersey number, 01."""
    w, t, g, o = h * .58, h * .185, h * .12, h * .36          # digit width, stroke, gap, width of the 1
    x = -(w + g + o) / 2; r, q = w * .46, w * .46 - t * .8; a, b = x + w + g, x + w + g + o
    zero = f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z'
    hole = f'M{x+t+q} {y+t}H{x+w-t-q}A{q} {q} 0 0 1 {x+w-t} {y+t+q}V{y+h-t-q}A{q} {q} 0 0 1 {x+w-t-q} {y+h-t}H{x+t+q}A{q} {q} 0 0 1 {x+t} {y+h-t-q}V{y+t+q}A{q} {q} 0 0 1 {x+t+q} {y+t}Z'
    one = f'M{b-t*1.05} {y}H{b}V{y+h}H{b-t*1.05}V{y+t*1.15}L{a} {y+t*1.95}V{y+t*.95}Z'
    return f'<path fill="{GREY}" fill-rule="evenodd" d="{zero}{hole}{one}"/>'

def neck(w, top, dip, band, back):
    """Crew or mock neck. w: half width at the top. dip: how far the front drops."""
    if back:
        b = outline([f'0 {top-1}', f'{w*.55} {top-1} {w*.9} {top+1} {w} {top+3}', f'{w+3} {top+band+3}', f'{w*.8} {top+band+6} {w*.5} {top+band+3} 0 {top+band+3}'])
        return part(b, tone=2, amt=.1) + seam(both(f'M0 {top+band+3} C{w*.5} {top+band+3} {w*.8} {top+band+6} {w+3} {top+band+3}'))
    inner = outline([f'0 {top}', f'{w*.55} {top} {w*.9} {top+1} {w} {top+3}', f'{w*.8} {top+dip*.8} {w*.45} {top+dip} 0 {top+dip}'])
    b = outline([f'0 {top+dip}', f'{w*.45} {top+dip} {w*.8} {top+dip*.8} {w} {top+3}', f'{w+3} {top+band+2}', f'{w*.88} {top+dip+band*.75} {w*.5} {top+dip+band} 0 {top+dip+band}'])
    rib = both(f'M0 {top+band*.75} C{w*.5} {top+band*.75} {w*.8} {top+band*.8} {w} {top+band}')
    return part(inner, tone=3, amt=0) + line(rib, '#fff', .5, .16) + part(b, tone=2, amt=.1) + seam(both(f'M0 {top+dip+band} C{w*.5} {top+dip+band} {w*.88} {top+dip+band*.75} {w+3} {top+band+2}'))

# ---------- T-shirt and long sleeve (same oversized body)
def top(long, back):
    body = outline(['0 8', '38 8', '60 16 88 26 112 44', '104 66 98 92 96 116', '95 180 96 240 98 300', '70 314 36 320 0 320'])
    bf = [('w', both('M60 70 C52 120 50 170 58 230'), 9, .10, 5), ('b', both('M80 110 C70 160 72 210 82 270'), 9, .5, 5), ('w', both('M90 122 C84 150 78 170 66 190'), 4, .13, 2),
          ('b', both('M92 112 C80 128 68 136 52 142'), 5, .45, 3), ('w', 'M-74 262 C-50 288 -10 300 40 296', 6, .09, 3), ('b', 'M-86 238 C-64 274 -24 292 30 288', 6, .34, 3), ('w', 'M84 250 C74 274 54 290 24 300', 5, .08, 3), ('b', 'M88 232 C80 262 58 282 30 290', 5, .3, 3), ('w', 'M-30 60 C-34 130 -24 210 -32 290', 12, .06, 8), ('w', 'M34 180 C28 220 36 250 26 300', 5, .09, 3)]
    if long:
        sl = 'M112 44 C128 54 136 82 141 120 C147 170 154 232 158 292 L130 298 C124 240 112 180 96 116 C98 92 104 66 112 44Z'
        sf = lambda m: [('w', m('M118 80 C128 130 136 190 144 270'), 7, .13, 3), ('b', m('M104 120 C116 170 126 230 132 290'), 7, .5, 3), ('w', m('M118 196 C126 182 138 178 148 170'), 4, .12, 2), ('b', m('M120 206 C128 192 140 188 150 180'), 4, .4, 2), ('w', m('M124 214 C132 226 142 230 152 232'), 3, .10, 2), ('b', m('M124 222 C132 234 142 240 152 242'), 4, .38, 2), ('w', m('M128 264 C136 254 146 252 154 246'), 3, .09, 2), ('w', m('M110 92 C114 104 120 112 132 118'), 3, .10, 2)]
        cuff = 'M157 278 L130 284'
    else:
        sl = 'M112 44 C130 56 140 84 152 150 C138 160 122 166 104 170 C102 150 98 130 96 116 C98 92 104 66 112 44Z'
        sf = lambda m: [('w', m('M118 70 C126 100 134 124 138 152'), 8, .13, 3), ('b', m('M104 96 C108 122 112 146 118 164'), 7, .5, 3), ('w', m('M102 118 C112 124 122 124 134 116'), 3, .10, 2)]
        cuff = 'M150 143 C136 153 120 159 103 163'
    s = part(sl, sf(lambda d: d), seed=5) + part(flip(sl), sf(flip), seed=9)
    s += part(body, bf, seed=12 if back else 4)
    s += seam(both('M112 44 C104 66 98 92 96 116')) + stitch(both(cuff)) + stitch(both('M0 312 C36 312 70 306 98 292'))
    s += line(both('M42 18 C58 44 76 82 96 116'), '#000', 1.2, .5) + line(both('M43 18 C59 44 77 82 97 116'), '#fff', .5, .10)
    s += neck(36, 0, 9, 11, back)
    return s + (word(34, 54) if back else chev(140, 31))

# ---------- Hoodie
def hoodie(back):
    body = outline(['0 30', '40 26', '68 36 94 46 116 64', '106 88 100 112 98 138', '97 190 98 240 100 282', '68 290 34 292 0 292'])
    sl = 'M116 64 C136 78 146 108 152 146 C158 196 165 238 168 276 C158 284 146 286 134 286 C128 236 114 186 98 138 C100 112 106 88 116 64Z'
    cf = 'M167 272 C158 280 146 282 135 282 L137 304 C146 304 156 302 164 297Z'
    sf = lambda m: [('w', m('M124 96 C136 140 146 200 152 268'), 10, .13, 5), ('b', m('M106 140 C122 190 134 240 138 280'), 9, .55, 5), ('w', m('M118 190 C128 174 142 168 154 160'), 5, .12, 2), ('b', m('M120 202 C130 186 144 180 158 172'), 6, .42, 3), ('w', m('M128 222 C138 236 150 242 162 244'), 4, .11, 2), ('b', m('M130 232 C140 248 152 254 164 254'), 6, .42, 3), ('w', m('M132 276 C142 266 154 266 166 258'), 4, .10, 2)]
    bf = [('w', both('M66 90 C58 130 58 170 64 210'), 12, .10, 8), ('b', both('M84 130 C74 170 74 210 86 260'), 10, .55, 5), ('b', both('M94 136 C80 150 66 156 50 160'), 6, .4, 3), ('b', 'M-94 250 C-80 274 -50 282 -10 284', 7, .4, 3), ('b', 'M94 246 C82 272 54 282 16 284', 7, .4, 3), ('w', 'M-88 262 C-70 280 -40 286 -6 286', 4, .09, 2)]
    s = part(sl, sf(lambda d: d), seed=5, amt=.4) + part(flip(sl), sf(flip), seed=9, amt=.4)
    ribs = lambda m: ''.join(line(m(f'M{138+k*4.2} {285-k*.5} L{139.5+k*3.8} {302-k*.8}'), '#000', .8, .5) for k in range(7))
    s += part(cf, tone=2, amt=.1) + part(flip(cf), tone=2, amt=.1) + ribs(lambda d: d) + ribs(flip) + seam(both('M167 272 C158 280 146 282 135 282'))
    s += part(body, bf, seed=7, amt=.4)
    hem = outline(['0 290', '34 290 68 288 100 280', '97 306', '66 314 34 316 0 316'])
    s += part(hem, tone=2, amt=.1) + ''.join(line(f'M{x} {291-abs(x)**2/1050:.1f} L{x*.97:.1f} {314-abs(x)**2/1150:.1f}', '#000', .8, .42) for x in range(-94, 98, 5))
    s += seam(both('M0 290 C34 290 68 288 100 280')) + seam(both('M116 64 C106 88 100 112 98 138'))
    if back:
        h = outline(['0 -34', '28 -34 50 -22 57 2', '62 20 60 34 52 46', '34 62 14 80 0 88'])
        s += f'<clipPath id="bc"><path d="{body}"/></clipPath><g clip-path="url(#bc)"><path d="{h}" fill="#000" opacity=".7" filter="url(#b5)" transform="translate(0 6)"/></g>'
        return s + part(h, [('w', both('M22 -30 C40 -10 42 20 26 54'), 10, .12, 5), ('b', both('M50 -10 C56 10 48 36 30 56'), 8, .5, 5), ('b', both('M60 30 C44 44 24 54 8 80'), 6, .4, 3)], tone=2, seed=6, amt=.4) + seam('M0 -34 L0 86') + stitch('M2.2 -32 L2.2 82') + word(104, 60)
    pk = 'M-54 206 L54 206 C62 222 74 240 82 252 L82 290 L-82 290 L-82 252 C-74 240 -62 222 -54 206Z'
    s += f'<path d="{pk}" fill="#000" opacity=".35" filter="url(#b3)"/>' + seam('M54 206 L-54 206 M54 206 C62 222 74 240 82 252 L82 289 M-54 206 C-62 222 -74 240 -82 252 L-82 289') + stitch(both('M51 209 C59 225 71 242 79 254')) + stitch('M-51 209 L51 209')
    s += line(both('M56 210 C64 226 74 240 80 250'), '#000', 4, .55, 'filter="url(#b1)"')
    hood = outline(['0 -36', '28 -36 48 -24 56 0', '62 18 62 32 56 44', '38 54 14 64 0 74'])
    inside = outline(['0 -26', '20 -26 34 -14 38 4', '40 22 24 42 0 58'])
    s += f'<clipPath id="bc"><path d="{body}"/></clipPath><g clip-path="url(#bc)"><path d="{hood}" fill="#000" opacity=".7" filter="url(#b5)" transform="translate(0 5)"/></g>' + part(hood, [('w', both('M54 -14 C62 6 60 24 46 38'), 6, .16, 3), ('b', both('M48 4 C48 24 34 42 8 58'), 6, .6, 3), ('w', both('M50 40 C34 50 18 58 6 66'), 3, .14, 2)], tone=2, seed=6, amt=.35)
    s += part(inside, [('w', both('M14 -26 C28 -14 32 6 22 28'), 8, .07, 5)], tone=3, amt=.15) + line('M0 -26 L0 40', '#000', 1.2, .8) + seam(both('M0 -26 C20 -26 34 -14 38 4 C40 22 24 42 0 58')) + stitch(both('M0 -30 C22 -30 38 -17 42 4 C44 24 27 46 4 61'))
    s += seam('M-4 54 C8 60 18 64 24 62')
    return s + chev(134, 21)

# ---------- Jerseys. g: 'm' or 'w'
def jersey(g, back):
    if g == 'm':
        segs = ['0 6', '34 6', '48 10 64 15 78 20', '74 50 75 84 89 108', '88 170 89 240 92 318', '64 326 34 328 0 328']
        arm, edge, hem = 'M78 20 C74 50 75 84 89 108', 'M71 18 C67 52 68 90 88 116', 'M0 320 C34 320 66 318 97 310'
        nk, ch, sy, sh, wm, ww = (32, 0, 10, 10), 118, 146, 62, 34, 52
    else:
        segs = ['0 8', '30 8', '42 11 52 15 62 20', '57 48 59 76 72 96', '68 130 67 150 71 190', '75 226 80 250 84 278', '58 288 32 290 0 290']
        arm, edge, hem = 'M62 20 C57 48 59 76 72 96', 'M55 18 C50 50 52 82 70 104', 'M0 282 C32 282 58 280 82 270'
        nk, ch, sy, sh, wm, ww = (28, 1, 11, 9), 112, 136, 52, 32, 50
    e = 94 if g == 'm' else 76; b = 318 if g == 'm' else 270
    f = [('w', both(f'M44 60 C36 120 40 190 46 {b-40}'), 9, .10, 5), ('b', both(f'M{e-14} 116 C{e-26} 170 {e-24} 220 {e-12} {b-20}'), 9, .5, 5), ('w', both(f'M{e-6} 118 C{e-14} 140 {e-24} 152 {e-40} 162'), 4, .14, 2), ('b', both(f'M{e-4} 108 C{e-18} 124 {e-30} 130 {e-46} 134'), 5, .4, 3), ('w', f'M-66 {b-50} C-46 {b-24} -14 {b-12} 26 {b-12}', 6, .09, 3), ('b', f'M-74 {b-72} C-54 {b-36} -20 {b-20} 24 {b-20}', 6, .32, 3), ('w', f'M72 {b-58} C62 {b-34} 46 {b-20} 22 {b-12}', 5, .07, 3), ('w', f'M24 190 C18 220 28 250 18 {b-20}', 6, .08, 3)]
    if g == 'w': f += [('w', both('M40 78 C48 92 48 106 34 114'), 7, .10, 3), ('b', both('M66 120 C56 128 44 130 30 126'), 5, .35, 3)]
    s = part(outline(segs), f, seed=14 if back else 11)
    s += seam(both(edge)) + stitch(both(hem))
    if g == 'm': s += line(both('M86 276 L85 318'), '#000', 1.2, .8) + stitch(both('M83.5 276 L82.5 312'))
    s += neck(*nk, back)
    return s + (word(wm, ww) if back else chev(ch, 24 if g == 'm' else 20) + number(sy, sh))

# ---------- Shorts
def shorts(g, back):
    if g == 'm': w, h, l, c, i = 78, 104, 168, 92, 10
    else: w, h, l, c, i = 66, 92, 138, 80, 9
    d = outline(['0 0', f'{w} 0', f'{w+10} 40 {h-2} 90 {h} {l-8}', f'{h*.7} {l+1} {h*.4} {l+3} {i} {l}', f'{i-1} {l-30} 6 {c+18} 0 {c}'])
    f = [('w', both(f'M{w*.6} 24 C{w*.66} 70 {h*.62} 110 {h*.6} {l-8}'), 10, .11, 5), ('b', both(f'M{h*.3} 50 C{h*.34} 90 {h*.3} 120 {h*.32} {l}'), 9, .5, 5), ('b', both(f'M{h*.86} 60 C{h*.8} 100 {h*.84} 130 {h*.86} {l}'), 8, .45, 5), ('w', both(f'M4 {c-4} C20 {c-16} 34 {c-20} 48 {c-18}'), 4, .12, 2), ('b', both(f'M3 {c+4} C20 {c-6} 34 {c-10} 50 {c-6}'), 5, .5, 3)]
    for x in range(-int(w) + 8, int(w), 9): f += [('b', f'M{x} 15 C{x+1} 22 {x-1} 28 {x*1.04:.1f} 36', 2, .45, 1), ('w', f'M{x+4} 15 C{x+4} 22 {x+5} 26 {x*1.04+5:.1f} 32', 1.6, .12, 1)]
    s = part(d, f, seed=21 if back else 17)
    s += part(outline(['0 0', f'{w} 0', f'{w+2} 14', '0 14']), tone=2, amt=.1) + ''.join(line(f'M{x} 1.5 L{x} 13', '#000', .7, .5) for x in range(-int(w) + 2, int(w), 4)) + seam(both(f'M0 14 L{w+2} 14'))
    s += seam(f'M0 14 L0 {c}') + stitch(both(f'M{i} {l-8} C{h*.4} {l-5} {h*.7} {l-7} {h-1} {l-16}'))
    if not back: s += seam(both(f'M{w-12} 15 C{w-8} 34 {w-2} 48 {w+8} 58'))
    if g == 'm': s += line(both(f'M{h-8} {l-44} L{h-13} {l-6}'), '#000', 1.6, .8) + line(both(f'M{h-7} {l-44} L{h-12} {l-6}'), '#fff', .6, .16)
    return s

# ---------- Ladies' fitted T-shirt and compression shorts
def fitted(back):
    body = outline(['0 6', '30 6', '48 11 68 18 84 30', '76 48 72 64 70 82', '70 112 60 132 60 152', '61 176 69 196 73 220', '52 230 28 233 0 233'])
    sl = 'M84 30 C98 40 106 62 113 98 C102 106 90 109 76 110 C74 100 71 92 70 82 C72 64 76 48 84 30Z'
    sf = lambda m: [('w', m('M90 46 C98 64 102 82 104 102'), 6, .16, 3), ('b', m('M78 72 C82 88 86 98 90 108'), 5, .5, 3)]
    f = [('w', both('M36 64 C48 76 50 92 40 106'), 9, .09, 5), ('b', both('M60 96 C54 124 44 140 46 170'), 8, .45, 5), ('b', both('M62 108 C46 120 24 122 8 116'), 6, .35, 3), ('w', 'M-56 140 C-36 152 -10 158 20 156', 3, .10, 2), ('b', 'M-58 147 C-36 160 -8 165 24 162', 4, .34, 2), ('w', 'M56 150 C36 164 14 170 -14 172', 3, .09, 2), ('b', 'M59 157 C38 171 14 177 -16 179', 4, .3, 2), ('w', 'M-64 186 C-44 198 -14 204 22 200', 4, .08, 2), ('b', 'M66 190 C46 204 20 210 -10 211', 5, .28, 3)]
    s = part(sl, sf(lambda d: d), seed=5, amt=.3) + part(flip(sl), sf(flip), seed=9, amt=.3) + part(body, f, seed=6, amt=.28)
    s += seam(both('M34 14 C48 34 60 60 70 82')) + line(both('M84 30 C76 48 72 64 70 82'), '#000', 1.1, .5) + stitch(both('M111 92 C100 100 89 103 75 104')) + stitch(both('M0 226 C28 226 52 223 71 214'))
    s += neck(28, 0, 8, 10, back)
    return s + (word(30, 46) if back else chev(74, 16))
def tights(back):
    d = outline(['0 0', '62 0', '76 22 88 50 90 84', '91 110 89 130 87 150', '64 155 36 156 12 153', '12 128 8 104 0 88'])
    f = [('w', both('M50 30 C62 60 62 100 56 148'), 12, .12, 5), ('b', both('M20 70 C26 100 22 126 22 152'), 8, .5, 5), ('b', both('M82 60 C84 90 80 120 80 150'), 6, .45, 3), ('w', both('M6 74 C22 64 40 62 56 66'), 3, .13, 2), ('b', both('M5 82 C22 72 42 70 60 74'), 4, .45, 2), ('w', both('M20 138 C40 142 60 142 80 136'), 3, .09, 2)]
    s = part(d, f, seed=19, amt=.28) + seam(both('M0 26 C24 26 48 25 73.5 22')) + seam('M0 26 L0 88') + stitch(both('M12 146 C36 149 64 148 88 143'))
    return s + (seam(both('M0 60 C24 52 50 46 81 43')) if back else '')

def piece(name, back):
    """Placed on a 400 x 480 board."""
    g = lambda s, y, k: f'<g transform="translate(200 {y}) scale({k})">{s}</g>'
    sh = lambda y, k: f'<ellipse cx="200" cy="{y}" rx="{k}" ry="5" fill="#000" opacity=".16" filter="url(#b5)"/>'
    return {
        't-shirt': lambda: g(top(0, back), 62, 1.12), 'long-sleeve': lambda: g(top(1, back), 62, 1.12),
        'hoodie': lambda: g(hoodie(back), 88, 1.08),
        'jersey': lambda: g(shorts('m', back), 305, .86) + g(jersey('m', back), 30, .9),
        'ladies-set': lambda: g(shorts('w', back), 308, 1.04) + g(jersey('w', back), 30, 1.04),
        'ladies-t-shirt-set': lambda: g(tights(back), 290, 1.1) + g(fitted(back), 36, 1.16),
    }[name]()
NAMES = ['t-shirt', 'long-sleeve', 'jersey', 'ladies-set', 'ladies-t-shirt-set', 'hoodie']
if __name__ == '__main__':
    os.makedirs(R + '/art/sealed', exist_ok=True); os.makedirs(R + '/img/sealed', exist_ok=True)
    for n in NAMES:
        for v in ('front', 'back'):
            open(f'{R}/art/sealed/{n}-{v}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="400" height="480">{DEFS}{piece(n, v == "back")}</svg>\n')
    if 'render' in sys.argv:
        from PIL import Image
        with tempfile.TemporaryDirectory() as t:
            for n in NAMES:
                for v in ('front', 'back'):
                    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t}/p', '--default-background-color=00000000', '--force-device-scale-factor=2.5', '--window-size=400,480', f'--screenshot={t}/o.png', f'file://{R}/art/sealed/{n}-{v}.svg'], check=True, capture_output=True, timeout=90)
                    Image.open(f'{t}/o.png').convert('RGBA').save(f'{R}/img/sealed/{n}-{v}.webp', quality=88, method=6)
