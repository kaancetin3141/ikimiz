"""101 Okey ve Batak görselleri. Kullanım: python masa.py <ham klasör> [ad...]  (sonra build.py)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from svg.path import parse_path

R = math.radians
SUIT_PATHS = dict(  # src/components/ikimiz/play/pieces.tsx ile aynı çizimler
    maca="M24 4C18 14 6 19 6 29c0 6 4 10 9 10 3 0 6-1.500 7-4l-3 9h10l-3-9c1 2.500 4 4 7 4 5 0 9-4 9-10C42 19 30 14 24 4Z",
    kupa="M24 42C17 36 6 28 6 18 6 11 11 7 16 7c4 0 6.500 2 8 5 1.500-3 4-5 8-5 5 0 10 4 10 11 0 10-11 18-18 24Z",
    karo="M24 3 40 24 24 45 8 24Z",
    sinek="M24 4a9 9 0 0 0-8 13.500A9.500 9.500 0 1 0 22 33l-3 11h10l-3-11a9.500 9.500 0 1 0 6-15.500A9 9 0 0 0 24 4Z",
)
SUIT = dict(maca="#33285a", kupa="#e0123f", karo="#ee6c12", sinek="#12805a")
#            kumaş      koyu      ikinci    saç
ROBE = dict(maca=("#3d3178", "#241b4f", "#8f7fd6", "#4a3328"), kupa=("#c8143c", "#7d0a26", "#ff9db0", "#a5521f"), karo=("#e06a14", "#8f3a06", "#ffd08a", "#e2b04a"), sinek=("#17805c", "#0a4a36", "#8fe0bd", "#2b2024"))
gold = lambda: mat("#f0b429", rough=.22, metal=1, coat=.4)
gloss = lambda c, **k: mat(c, rough=.2, coat=1, **k)


def suit(k, s=1.0, loc=(0, 0, 0), m=None, depth=.5, res=130):
    p = parse_path(SUIT_PATHS[k]); n = 160
    pts = [p.point(i / n) for i in range(n)]
    out = []
    for z in pts:
        q = ((z.real - 24) / 21 * s, -(z.imag - 24) / 21 * s)
        if not out or math.dist(q, out[-1]) > 1e-3: out.append(q)
    return puffy(out, depth * s, .2 * s, m or gloss(SUIT[k]), loc, res=res)


def suit_token(k):
    reset(ortho=2.35, res=384, elev=10, key=.75); suit(k, res=190, depth=.6)


def slab(w, d, h, r, material, loc=(0, 0, 0), bev=.12):
    """Yuvarlak köşeli levha (XZ düzleminde), kenarları pahlı"""
    P = []
    for cx, cz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(9): a = R(a0 + i * 11.25); P.append((cx * (w / 2 - r) + r * math.cos(a), cz * (h / 2 - r) + r * math.sin(a)))
    n = len(P); v = [(x, -d / 2, z) for x, z in P] + [(x, d / 2, z) for x, z in P]
    f = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = mesh(v, f, material); fixn(o); mod(o, "BEVEL", width=bev, segments=6, limit_method="ANGLE", angle_limit=R(50)); o.location = loc
    return o


IVORY = dict(rough=.24, coat=.9, sss=.18, sssr=(1, .7, .4))
def tile(back=False):
    s = reset(ortho=3.0, res=512, elev=9, key=.62); s.render.resolution_x = 384; s.cycles.samples = 128
    slab(2.0, .62, 2.72, .24, mat("#fbeed2", noise="#f3dfb8", nscale=1.2, nlo=.3, nhi=.8, **IVORY))
    if back:
        suit("kupa", .5, (0, -.30, .02), mat("#d9b98a", rough=.4), depth=.12)
def tile_back(): tile(True)


def joker():
    """Sahte okey ve okey işareti: altın çember içinde iki kalp"""
    reset(ortho=2.5, res=384, elev=8, key=.8)
    torus(1.0, .11, material=gold(), rot=(R(90), 0, 0))
    o = suit("kupa", .52, (-.24, -.05, .12), gloss("#e0123f")); o.rotation_euler = (0, R(-14), 0)
    o = suit("kupa", .44, (.32, -.22, -.2), gloss("#7c5cc4")); o.rotation_euler = (0, R(16), 0)


def wood(c1="#7a4322", c2="#4a2411", scale=1.6, st=(1, 9, 9)):
    return mat(c1, noise=c2, nscale=scale, stretch=st, rough=.7, coat=0, bump=.25, bscale=3, nlo=.36, nhi=.68)
def shelf():
    """Istakanın bir rafı: arka tahta ve önde taşların oturduğu dudak. Yatay esner."""
    s = reset(res=1400, ortho=14, elev=0, key=1); s.render.resolution_y = 200
    s.camera.location = (0, -10, 0); s.camera.rotation_euler = (R(90), 0, 0)
    for o in [o for o in bpy.data.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)
    for x in (-6, 0, 6): light((x, -5, 5), 5, 420, (1, .95, .88))
    w = wood(st=(.35, 5, 5))
    box((15, .3, 2.2), (0, .5, 0), wood("#6a3819", "#3f1e0d", st=(.35, 5, 5)), 0)
    box((15, 1.1, .34), (0, -.2, -.83), w, .12)
def rim():
    """Masa çerçevesi için ahşap döşeme"""
    s = reset(res=512, ortho=4, elev=0, key=.9); s.camera.location = (0, -10, 0); s.camera.rotation_euler = (R(90), 0, 0)
    box((6, .3, 6), (0, 0, 0), wood("#6d391b", "#3b1c0d", 1.1, (.5, 6, 6)), 0)


SKIN = ("#f6c39c", "#eeb083", "#ffd2a8")
def figure(kind, k):
    """Papaz, kız, vale: 3B büst. Alt kenar göğüsten kesilir, kartta iki yönlü basılır."""
    c, dark, lite, hair = ROBE[k]
    s = reset(res=640, ortho=3.2, elev=5, key=.8, samples=72); s.render.resolution_y = 560
    s.camera.location.z += .2
    skin = mat(SKIN["KQJ".index(kind)], rough=.45, sss=.25, sssr=(1, .4, .25)); h = mat(hair, rough=.4, coat=.35, bump=.3, bscale=7, stretch=(5, 5, .7))
    robe = mat(c, rough=.5, coat=.25); g = gold(); trim = mat(lite, rough=.45, coat=.3); dk = mat("#1d1420", rough=.2, coat=1)
    # gövde
    ball(1, (0, .12, -1.55), robe, (1.36, .74, 1.12)); ball(.42, (0, 0, -.42), skin, (.62, .6, .9))
    for sx in (-1, 1):  # yaka şeritleri
        sweep([(sx * .52, -.12, -.52), (sx * .42, -.6, -.86), (sx * .1, -.78, -1.5)], [.13, .15, .13], mat("#fff6e6", rough=.8) if kind == "K" else g if kind == "Q" else trim)
        for i in range(3): ball(.055, (sx * (.8 - .06 * i), -.66 - .035 * i, -1.02 - .24 * i), g, sub=3)
    suit(k, .2, (0, -.8, -.98), g, .5, 70)
    # baş
    ball(.62, (0, -.02, .2), skin, (.92, .9, 1.04))
    for sx in (-1, 1):
        ball(.075, (sx * .22, -.555, .23), dk, (1, .5, 1.35), 3); ball(.022, (sx * .22 - .02, -.6, .27), mat("#ffffff", emit=1), sub=2)
        ball(.10, (sx * .34, -.45, .04), mat("#f08a7c", rough=.6, sss=.3), (1, .35, .7), 3)
        sweep([(sx * .11, -.56, .40), (sx * .22, -.565, .44), (sx * .34, -.49, .40)], [.02, .032, .016], h, 10, 16)
    ball(.075, (0, -.6, .12), skin, (.8, .8, 1.1), 3)
    if kind != "K": sweep([(-.11, -.555, -.07), (0, -.575, -.11), (.11, -.555, -.07)], [.02, .034, .02], mat("#c8323f" if kind == "Q" else "#b5544a", rough=.3, coat=.6), 10, 16)
    if kind == "K":
        ball(.5, (0, -.2, -.26), h, (.98, .72, .78)); ball(.3, (0, -.36, -.62), h, (.8, .6, 1.1))
        for sx in (-1, 1):
            sweep([(0, -.62, -.0), (sx * .2, -.63, -.03), (sx * .38, -.5, .06)], [.075, .085, .01], h, 14, 24)
            ball(.24, (sx * .57, .02, .0), h, (.7, 1, 1.7)); ball(.2, (sx * .62, .02, -.32), h, (1, .9, .8))
        ball(.64, (0, .1, .32), h, (.98, .92, .95)); crown(g, k, .56, .6, 5, .52)
    if kind == "Q":
        ball(.68, (0, .14, .3), h, (1, .92, 1.04))
        for sx in (-1, 1):
            sweep([(0, -.52, .66), (sx * .34, -.46, .56), (sx * .6, -.16, .1), (sx * .66, -.12, -.4), (sx * .52, -.3, -.86)], [.12, .18, .17, .17, .06], h, 18, 44)
            ball(.07, (sx * .56, -.34, -.12), g, sub=3)
        crown(g, k, .46, .72, 7, .34)
        for a in range(-3, 4): ball(.06, (.13 * a, -.44 + .012 * a * a, -.56 + .022 * a * a), mat("#fffaf0", rough=.15, coat=1), sub=3)
    if kind == "J":
        ball(.66, (0, .12, .28), h, (1, .92, .98))
        for sx in (-1, 1): ball(.26, (sx * .55, -.02, -.02), h, (.72, 1, 1.5))
        sweep([(-.5, -.34, .42), (-.1, -.55, .46), (.42, -.4, .42)], [.05, .12, .05], h, 14, 24)
        o = ball(.74, (.06, 0, .78), robe, (1.08, 1, .46)); o.rotation_euler = (0, R(-9), 0)
        o = torus(.6, .1, (0, 0, .6), g, (R(4), R(-7), 0)); o.scale = (1, .95, 1)
        f = mat("#fff3df", noise=lite, nscale=3, rough=.7); sweep([(.5, -.42, .66), (.86, -.3, 1.05), (.8, -.2, 1.42), (.42, -.16, 1.5)], [.03, .15, .16, .02], f, 16, 40, shape=lambda a: 1 if abs(math.sin(a)) > .5 else .6)
        suit(k, .15, (.46, -.56, .66), gloss(SUIT[k]), .5, 50)


def crown(g, k, r, z, n, h):
    lathe([(r, z - .08), (r * 1.06, z), (r * 1.05, z + .1), (r * .97, z + .1), (r * .95, z)], g, 72)
    for i in range(n * 2):
        a = TAU * i / (n * 2) - math.pi / 2; up = h if i % 2 == 0 else h * .55; q = r * 1.03
        P = [(q * math.cos(a), q * math.sin(a), z + .04), (q * 1.08 * math.cos(a), q * 1.08 * math.sin(a), z + up * .6), (q * 1.18 * math.cos(a), q * 1.18 * math.sin(a), z + up)]
        sweep(P, [.15 if i % 2 == 0 else .1, .09, .02], g, 12, 16)
        ball(.075 if i % 2 == 0 else .05, P[-1], g if i % 2 else gloss(SUIT[k]), sub=3)
    ball(r * .86, (0, 0, z + .06), mat(ROBE[k][1], rough=.6), (1, 1, h * 1.3), 4)


def robot(c, c2, kind):
    """Bot oyuncuların portresi"""
    reset(ortho=2.75, res=384, elev=6, key=.8); m = gloss(c); d = gloss(c2); w = mat("#fdf6ee", rough=.25, coat=1)
    slab(1.8, 1.3, 1.45, .5, w, (0, 0, .05), .3); o = slab(1.42, .3, .92, .36, mat("#1b1626", rough=.08, coat=1), (0, -.62, .06), .1)
    for sx in (-1, 1):
        e = mat("#8ff3e2", emit=2.2)
        if kind == 0: ball(.14, (sx * .34, -.8, .12), e, (1, .3, 1.3), 4)
        elif kind == 1: sweep([(sx * .34 - .16, -.8, .08), (sx * .34, -.8, .24), (sx * .34 + .16, -.8, .08)], [.055, .055, .055], e, 12, 20)
        else: puffy([(x * .8, y * .8) for x, y in ((-.18, -.1), (.18, -.1), (.18, .12), (-.18, .12))], .1, .04, e, (sx * .34, -.8, .1), res=40)
        cyl(.3, .22, (sx * .98, 0, .05), m, .06, (0, R(90), 0))
    sweep([(-.17, -.8, -.16), (0, -.8, -.24), (.17, -.8, -.16)], [.035, .045, .035], mat("#8ff3e2", emit=2.2), 12, 20)
    sweep([(0, 0, .7), (0, 0, 1.05)], [.06, .05], d, 12, 8); 
    (suit("kupa", .24, (0, 0, 1.12), m) if kind == 0 else ball(.17, (0, 0, 1.1), m) if kind == 1 else suit("karo", .24, (0, 0, 1.12), m))
    ball(.7, (0, .1, -1.35), m, (1.35, .8, .8)); torus(.42, .09, (0, .02, -.78), d)


ALL = dict(tas=tile, tas_arka=tile_back, sahte=joker, raf=shelf, ahsap=rim)
for k in SUIT_PATHS:
    ALL["koz_" + k] = lambda k=k: suit_token(k)
    for f in "KQJ": ALL[f"{f}_{k}"] = lambda k=k, f=f: figure(f, k)
for i, (n, a, b) in enumerate((("ege", "#2f8fd8", "#17507f"), ("ada", "#f0578a", "#9c2350"), ("can", "#f0a21c", "#99590a"))): ALL["bot_" + n] = lambda a=a, b=b, i=i: robot(a, b, i)
if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or ALL: ALL[k](); render(f"{os.path.abspath(sys.argv[1])}/{k}.png")
