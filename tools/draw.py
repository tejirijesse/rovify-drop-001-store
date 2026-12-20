"""Draws the 26 Drop 001 product illustrations into ../art. Concept art, not technical flats."""
import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYM=re.search(r' d="([^"]+)"',open(R+'/symbol.svg').read()).group(1)
def half(s):
    """'x y | x1 y1 x2 y2 x y | ...' right half from top centre, mirrored about x=200"""
    seg=[list(map(float,q.split())) for q in s.split('|')]
    f=lambda a,sg:' '.join('%.1f'%(200+sg*v if i%2==0 else v) for i,v in enumerate(a))
    d='M'+f(seg[0],1);pts=[seg[0]]
    for a in seg[1:]:d+=('L' if len(a)==2 else 'C')+f(a,1);pts.append(a[-2:])
    for i in range(len(seg)-1,0,-1):
        a,p=seg[i],pts[i-1]
        if i==len(seg)-1 and a[-2]!=0:d+='L'+f(a[-2:],-1)
        d+=('L'+f(p,-1)) if len(a)==2 else 'C'+f([a[2],a[3],a[0],a[1]]+p,-1)
    return d+'Z'
def mir(s):  # line art on both sides
    g=lambda sg:'M'+' '.join(('%.1f'%(200+sg*float(v))) if v.replace('.','').replace('-','').isdigit() and i%2==0 else v for i,v in enumerate(s.split()))
    out=[]
    for sg in(1,-1):
        t=s.split();o=[];n=0
        for v in t:
            if v in'LCQ':o.append(v)
            else:o.append('%.1f'%(200+sg*float(v)) if n%2==0 else v);n+=1
        out.append('M'+' '.join(o))
    return ''.join(out)
def mark(x,y,h,c='#fff',o=1,rot=0):
    return f'<path fill="{c}" fill-opacity="{o}" transform="translate({x-h*.508:.1f} {y}) rotate({rot}) scale({h/1000:.4f})" d="{SYM}"/>'
def svg(n,body,seams='',folds='',back='',extra='',m='',light=''):
    open(f'{R}/art/{n}.svg','w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0e0e0e"/><stop offset=".2" stop-color="#202020"/><stop offset=".5" stop-color="#191919"/><stop offset=".8" stop-color="#212121"/><stop offset="1" stop-color="#0e0e0e"/></linearGradient><linearGradient id="v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="c"><path d="{body}"/></clipPath></defs>{f'<path d="{back}" fill="#2c2c2c"/>' if back else ''}<path d="{body}" fill="url(#g)" stroke="#0b0b0b" stroke-width=".8" stroke-linejoin="round"/><g clip-path="url(#c)"><g filter="url(#b)" fill="none" stroke-linecap="round"><path d="{folds}" stroke="#fff" stroke-opacity=".11" stroke-width="9"/><path d="{folds}" transform="translate(9 5)" stroke="#000" stroke-opacity=".5" stroke-width="8"/></g><path d="{body}" fill="url(#v)"/>{light}<path d="{seams}" fill="none" stroke="#3d3d3d" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>{extra}{m}</svg>''')
BN=lambda w,t,d:half(f'0 {t+9} | {w*.5} {t+9} {w*.8} {t+5} {w} {t} | {w*.85} {t+d*.5} {w*.5} {t+d} 0 {t+d}')
tf_=mir('60 190 C 50 230 66 270 52 330')+mir('30 140 C 40 160 60 160 78 150')
# --- Court 001
svg('court-jersey',half('0 98 | 18 94 34 74 40 50 | 63 44 | 60 88 66 122 96 140 | 98 345 | 60 352 30 353 0 353'),mir('0 106 L 22 98 C 36 84 44 66 47 48')+mir('57 46 C 54 92 62 128 98 148')+mir('0 344 C 40 344 70 342 98 337'),tf_,BN(40,50,48),m=mark(238,120,19))
svg('court-shorts',half('0 80 | 62 80 | 64 98 | 80 170 98 235 108 300 | 22 312 | 16 260 8 220 0 186'),mir('0 98 L 64 98')+mir('0 98 L 0 186')+mir('84 100 C 86 170 92 240 98 300')+mir('0 86 L 62 86')+mir('0 92 L 62 92')+mir('23 303 L 107 291'),mir('40 120 C 50 180 40 230 60 290')+mir('12 110 C 20 150 30 170 20 200'),m=mark(274,262,19))
slv='| 72 62 | 92 68 102 80 108 96 | 142 158 | 108 178 | 88 146'
svg('performance-tee',half(f'0 76 | 18 76 30 66 34 52 {slv} | 86 345 | 60 350 30 351 0 351'),mir('0 84 C 22 84 36 72 41 54')+mir('44 56 C 60 90 76 120 88 146')+mir('103 170 L 137 150')+mir('0 342 L 86 337')+mir('86 150 C 74 220 74 280 78 342'),tf_,BN(34,52,24),m=mark(236,112,19))
svg('performance-long-sleeve',half('0 76 | 18 76 30 66 34 52 | 72 62 | 96 70 106 88 110 110 | 122 170 132 240 138 312 | 114 316 | 106 260 98 205 86 160 | 86 345 | 60 350 30 351 0 351'),mir('0 84 C 22 84 36 72 41 54')+mir('44 56 C 60 90 76 120 86 160')+mir('113 306 L 137 302')+mir('0 342 L 86 337')+mir('86 160 C 74 220 74 280 78 342'),tf_+mir('112 160 C 110 200 124 240 120 290'),BN(34,52,24),m=mark(236,112,19))
svg('womens-court-jersey',half('0 112 | 22 108 34 80 36 54 | 54 49 | 50 90 56 122 80 138 | 76 190 72 215 76 250 | 80 290 84 320 84 342 | 55 350 28 351 0 351'),mir('0 120 C 28 116 40 84 42 52')+mir('48 50 C 44 96 52 130 82 146')+mir('0 342 C 40 342 60 340 84 334'),mir('56 180 C 50 220 60 270 56 320'),BN(36,54,58),m=mark(232,134,17))
# --- Performance 001
fit='| 60 64 | 78 70 88 84 92 98 | 116 146 | 88 160 | 70 136 | 72 180 62 205 64 235 | 68 280 74 310 74 334 | 50 341 25 342 0 342'
svg('fitted-performance-tee',half(f'0 74 | 18 74 28 64 31 54 {fit}'),mir('0 82 C 20 82 32 70 37 56')+mir('38 57 C 50 90 60 115 70 136')+mir('84 153 L 112 139')+mir('0 334 L 74 327')+mir('70 136 C 46 190 46 270 56 338'),mir('50 180 C 42 220 54 270 50 310'),BN(31,54,21),m=mark(229,110,17))
svg('compression-shorts',half('0 104 | 52 104 | 66 150 76 200 76 262 | 8 268 | 6 240 3 215 0 200'),mir('0 134 L 60 134')+mir('0 134 L 0 200')+mir('46 134 C 34 180 40 225 46 265')+mir('8 259 L 76 253'),mir('58 150 C 62 190 58 220 62 250'),m=mark(254,222,17))
svg('capri-leggings',half('0 56 | 42 56 | 62 100 60 150 50 205 | 46 240 44 280 42 318 | 10 322 | 12 260 8 190 0 148'),mir('0 84 L 53 84')+mir('0 84 L 0 148')+mir('40 84 C 26 150 32 240 34 319')+mir('10 313 L 42 309'),mir('46 110 C 50 160 40 210 38 290'),m=mark(236,284,16))
svg('racerback-sports-bra',half('0 158 | 26 154 34 118 34 84 | 54 82 | 52 124 62 152 84 168 | 78 250 | 50 257 25 258 0 258'),mir('0 167 C 32 162 41 120 41 84')+mir('48 83 C 46 130 58 158 84 176')+mir('0 230 L 80 224')+mir('62 160 C 46 180 44 205 46 227'),mir('40 180 C 30 195 40 210 30 222'),half('0 128 | 14 128 22 108 34 84 | 34 118 26 154 0 158'),m=mark(200,236,14))
# --- Lifestyle
hood='0 30 | 36 30 54 56 52 98'
osz='| 88 104 118 116 124 142 | 138 200 148 262 152 318 | 120 324 | 114 280 108 235 100 190 | 102 352 | 60 357 30 358 0 358'
hop=half('0 52 | 24 52 36 70 34 98 | 30 116 14 126 0 130')
svg('oversized-hoodie',half(hood+osz),mir('52 98 C 44 122 20 140 0 146')+mir('60 102 C 78 130 92 160 100 190')+mir('119 306 L 151 300')+mir('0 334 L 101 330')+mir('0 242 L 44 242 L 68 306 L 68 332')+mir('6 32 C 8 40 8 46 6 52'),mir('70 150 C 60 190 80 230 66 260')+mir('124 190 C 116 230 136 260 128 300'),extra=f'<path d="{hop}" fill="#080808" stroke="#3a3a3a" stroke-width="1.3"/>',m=mark(244,168,21))
svg('core-tee',half('0 80 | 20 80 32 68 36 52 | 78 62 | 100 68 112 82 118 100 | 148 172 | 112 188 | 98 158 | 100 344 | 60 349 30 350 0 350'),mir('0 92 C 28 92 42 74 46 54')+mir('78 62 C 92 95 98 125 98 158')+mir('108 179 L 144 163')+mir('0 340 L 100 335'),tf_,BN(36,52,28),m=mark(240,118,19))
svg('crewneck-sweatshirt',half('0 80 | 20 80 32 70 36 54 | 78 64 | 106 72 118 94 122 120 | 136 180 144 250 148 314 | 118 320 | 112 270 106 220 98 176 | 100 350 | 60 355 30 356 0 356'),mir('0 93 C 28 93 43 76 47 56')+mir('78 64 C 92 100 98 140 98 176')+mir('117 298 L 147 292')+mir('0 330 L 100 326'),mir('60 190 C 50 230 70 270 56 310')+mir('120 180 C 112 220 132 250 124 285'),BN(36,54,26),m=mark(240,124,20))
svg('windbreaker',half(hood+'| 90 106 116 118 122 142 | 136 200 144 262 146 316 | 120 324 | 114 280 108 235 100 190 | 98 340 | 60 348 30 349 0 349'),mir('52 98 C 44 118 20 132 0 136')+'M200 130L200 349'+mir('0 176 L 101 168')+mir('40 240 L 66 300')+mir('119 310 L 146 303')+mir('0 336 L 98 329'),mir('66 180 C 50 220 84 250 70 310')+mir('120 170 C 108 210 138 240 126 300'),extra=f'<path d="{hop}" fill="#080808" stroke="#3a3a3a" stroke-width="1.3"/><rect x="197.6" y="134" width="4.8" height="13" rx="1.5" fill="#777"/>',m=mark(246,146,19))
svg('track-pants',half('0 42 | 56 42 | 58 58 | 74 130 84 240 86 354 | 24 358 | 20 270 10 190 0 142'),mir('0 58 L 58 58')+mir('0 50 L 57 50')+mir('0 58 L 0 142')+mir('44 60 L 58 108')+mir('66 100 C 72 180 76 270 77 355')+mir('24 350 L 86 346'),mir('36 90 C 50 150 34 210 52 260')+mir('48 270 C 40 300 60 320 50 345'),m=mark(252,124,18))
svg('longline-track-shorts',half('0 62 | 58 62 | 60 80 | 80 160 96 250 104 336 | 24 346 | 18 270 8 210 0 172'),mir('0 80 L 60 80')+mir('0 71 L 59 71')+mir('0 80 L 0 172')+mir('46 82 L 66 134')+mir('24 336 L 103 326'),mir('40 120 C 54 180 40 240 64 310')+mir('14 110 C 24 150 28 180 18 210'),m=mark(268,292,19))
svg('heritage-football-polo',half('0 112 | 20 80 | 34 52 | 76 64 | 98 70 110 84 116 102 | 146 168 | 110 184 | 94 154 | 96 344 | 60 349 30 350 0 350'),mir('76 64 C 88 95 94 125 94 154')+mir('106 174 L 142 158')+mir('0 340 L 96 335')+'M192 112L192 168L208 168L208 112M200 112L200 168',tf_,BN(34,50,60),extra='<path d="M166 50 C156 60 152 72 154 86 L190 116 L200 110 C186 92 172 72 166 50Z M234 50 C244 60 248 72 246 86 L210 116 L200 110 C214 92 228 72 234 50Z" fill="#262626" stroke="#3d3d3d" stroke-width="1.3" stroke-linejoin="round"/><circle cx="200" cy="130" r="2" fill="#666"/><circle cx="200" cy="152" r="2" fill="#666"/>',m=mark(242,132,18))
# --- Women's lifestyle
wj='| 62 66 | 86 74 94 92 98 112 | 108 180 114 240 118 300 | 98 304 | 92 250 84 200 72 156 | 72 190 62 210 64 240 | 68 270 72 290 72 312 | 48 319 24 320 0 320'
ws=mir('0 70 C 16 70 26 66 31 62')+mir('36 60 C 52 95 64 125 72 156')+mir('97 294 L 117 290')+mir('0 310 L 72 303')
wf=mir('48 170 C 40 210 54 250 48 290')+mir('98 160 C 94 200 108 240 104 280')
svg('fitted-zip-jacket',half('0 40 | 14 40 26 38 30 34 | 32 60 '+wj),ws+'M200 40L200 320'+mir('36 225 L 48 262')+mir('62 130 C 44 190 46 260 52 316'),wf,m=mark(232,108,17),extra='<rect x="197.8" y="46" width="4.4" height="12" rx="1.5" fill="#777"/>')
svg('flared-pants',half('0 40 | 42 40 | 62 80 60 130 50 190 | 48 250 66 310 88 354 | 22 362 | 20 290 8 200 0 134'),mir('0 64 L 54 64')+mir('0 64 L 0 134')+mir('36 64 C 24 150 30 260 54 358')+mir('22 353 L 85 345'),mir('46 100 C 50 150 38 210 44 260')+mir('50 280 C 48 310 66 330 66 350'),m=mark(238,76,16))
svg('quarter-zip-top',half('0 40 | 14 40 26 38 30 34 | 32 60 '+wj),ws+'M200 40L200 142'+mir('3 142 L 0 146')+mir('62 130 C 44 190 46 260 52 316'),wf,m=mark(234,112,17),extra='<rect x="197.8" y="46" width="4.4" height="12" rx="1.5" fill="#777"/>')
svg('performance-skort',half('0 100 | 50 100 | 52 124 | 74 170 98 215 112 264 | 70 282 34 284 0 284'),mir('0 124 L 53 124')+mir('34 124 C 52 180 66 230 74 279')+mir('8 124 C 10 180 12 230 12 284')+mir('0 275 C 40 275 80 270 109 256'),mir('22 150 C 30 190 36 230 42 270')+mir('58 160 C 74 200 84 230 92 262'),m=mark(262,232,17),extra='<path d="M140 283 L142 296 L196 302 L198 284Z M260 283 L258 296 L204 302 L202 284Z" fill="#0c0c0c"/>')
# --- Accessories
svg('performance-skull-cap',half('0 110 | 62 110 96 152 98 226 | 98 262 | 64 274 32 276 0 276'),mir('0 252 C 40 252 70 248 98 238')+mir('0 110 C 34 140 44 190 44 250'),mir('60 150 C 76 180 78 210 76 235'),m=mark(200,214,22))
svg('performance-headband',half('0 160 | 70 160 116 168 116 182 | 116 226 | 108 242 60 250 0 250'),mir('0 240 C 56 240 102 234 114 220')+mir('0 208 C 60 208 108 200 116 186'),mir('70 215 C 76 225 76 232 74 240'),m=mark(200,218,17),extra='<ellipse cx="200" cy="182" rx="104" ry="14" fill="#2b2b2b" stroke="#3d3d3d" stroke-width="1.2"/>')
def sock(dx):return f'M{130+dx} 70 L{172+dx} 70 L{172+dx} 235 C{172+dx} 255 {184+dx} 268 {196+dx} 284 C{212+dx} 306 {196+dx} 332 {172+dx} 322 C{150+dx} 312 {134+dx} 284 {130+dx} 258 Z'
svg('crew-socks',sock(-30)+sock(62),''.join(f'M{130+x} 104L{172+x} 104M{130+x} 254C{144+x} 250 {152+x} 262 {150+x} 290M{178+x} 324C{180+x} 306 {190+x} 296 {204+x} 298'+''.join(f'M{136+x+i*6} 72L{136+x+i*6} 102' for i in range(6)) for x in(-30,62)),''.join(f'M{150+x} 130C{144+x} 170 {158+x} 200 {152+x} 240' for x in(-30,62)),m=mark(121,128,16)+mark(213,128,16))
svg('field-cap','M92 238 C88 168 128 118 196 116 C262 116 296 164 298 226 C330 232 358 250 366 268 C330 262 290 262 262 264 C204 270 140 262 92 238Z','M298 226C262 226 230 238 218 262M196 116C166 150 156 200 160 256M196 116C232 146 246 190 244 234M92 238C150 258 200 262 226 250M304 234C330 240 350 252 360 264','M120 190C130 160 150 140 170 130M270 240C300 240 325 250 345 260',extra='<ellipse cx="196" cy="116" rx="6" ry="3" fill="#2c2c2c"/>',m=mark(204,172,24))
svg('sports-bag','M60 176 C60 158 72 150 92 150 L308 150 C328 150 340 158 340 176 L344 286 C344 300 334 306 320 306 L80 306 C66 306 56 300 56 286Z','M74 164L326 164M74 170L326 170M96 150C84 190 84 270 92 306M304 150C316 190 316 270 308 306M142 170L142 306M152 170L152 306M248 170L248 306M258 170L258 306M92 290L308 290','M110 200C150 190 170 220 130 270M280 200C250 220 290 240 270 280',extra='<g fill="none" stroke="#191919" stroke-width="9" stroke-linecap="butt"><path d="M147 172 C147 84 253 84 253 172"/></g><path d="M147 172 C147 84 253 84 253 172" fill="none" stroke="#3a3a3a" stroke-width="1"/><rect x="178" y="98" width="44" height="15" rx="4" fill="#242424"/><rect x="141" y="176" width="12" height="8" rx="1" fill="#555"/><rect x="247" y="176" width="12" height="8" rx="1" fill="#555"/>',m=mark(200,208,34))
up='M66 238 C58 206 62 176 78 160 C88 152 98 158 108 166 C122 176 140 170 150 158 C164 150 176 154 188 168 C214 196 246 210 286 218 C320 224 344 236 346 258 L346 264 L66 264Z'
sole='M58 246 C54 262 52 280 58 292 C62 300 74 302 90 302 L306 302 C334 302 352 290 354 270 C354 262 350 256 344 254 C300 262 240 262 190 254 C140 246 100 250 58 246Z'
svg('train-001',up,'M108 166C104 200 108 230 118 256M188 168C176 190 168 220 168 256M286 218C276 230 270 246 270 262M84 200C92 206 100 208 108 206'+''.join(f'M{176+i*17} {176+i*9}L{160+i*17} {196+i*8}' for i in range(5)),'M200 200C230 224 260 232 300 236M80 180C84 200 80 220 84 240',extra=f'<path d="{sole}" fill="#242424" stroke="#111" stroke-width=".8"/><path d="M60 284 C120 296 260 298 344 284 M70 268 C130 262 180 284 240 282 C290 282 330 276 350 268" fill="none" stroke="#444" stroke-width="1.5"/><path d="M62 292 L90 302 L306 302 C322 302 336 298 344 290 C280 300 130 300 62 292Z" fill="#0c0c0c"/>',m=mark(142,206,27))
print(len(os.listdir(R+'/art')),'drawings')
