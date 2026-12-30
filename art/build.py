"""Ham renderlar → public/oyun/*.webp. Kullanım: python build.py <ham klasör>"""
import os, sys
import numpy as np
from PIL import Image, ImageEnhance
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from post import post
ham = sys.argv[1]; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "oyun"); os.makedirs(out, exist_ok=True)
SUITS = "maca kupa karo sinek".split(); tmp = os.path.join(ham, "_tmp.png")
save = lambda im, n, q=88: im.save(f"{out}/{n}.webp", "WEBP", quality=q, method=6)


def lift(im, gain, gamma=1.0):
    a = np.asarray(im.convert("RGBA")).astype(float); a[..., :3] = np.clip((a[..., :3] / 255) ** gamma * gain, 0, 1) * 255
    return Image.fromarray(a.astype("uint8"))


for n, size in [("koz_" + s, 160) for s in SUITS] + [("sahte", 128)] + [("bot_" + b, 144) for b in ("ege", "ada", "can")]:
    post(f"{ham}/{n}.png", tmp, size); save(Image.open(tmp), n.replace("_", "-"))
for f in "KQJ":
    for s in SUITS:
        post(f"{ham}/{f}_{s}.png", tmp, 640, crop=False, sat=1.2, con=1.1)                   # kare değil: aşağıda oranı düzelt
        save(Image.open(tmp).resize((320, 280), Image.LANCZOS), f"{f}-{s}")
for n in ("tas", "tas_arka"):
    im = Image.open(f"{ham}/{n}.png").convert("RGBA"); b = im.getchannel("A").point(lambda v: 255 * (v > 128)).getbbox()
    save(lift(ImageEnhance.Color(im.crop(b)).enhance(.45), 1.14).resize((144, 196), Image.LANCZOS), n.replace("_", "-"), 90)
save(lift(Image.open(f"{ham}/raf.png"), 1.7, .92).convert("RGB"), "raf", 84)
a = Image.open(f"{ham}/ahsap.png").convert("RGB"); w = np.asarray(a).astype(float)            # iki yönde aynala: ek yeri görünmez
w = np.concatenate([w, w[:, ::-1]], 1); w = np.concatenate([w, w[::-1]], 0); save(Image.fromarray(w.astype("uint8")).resize((512, 512), Image.LANCZOS), "ahsap", 80)
r = np.random.default_rng(5); n = r.normal(size=(128, 128))                                   # çuha: döşenebilir ince dokuma
k = lambda a, s, ax: sum(np.roll(a, i, ax) for i in range(-s, s + 1)) / (2 * s + 1) ** .5
n = k(n, 3, 0) + k(r.normal(size=n.shape), 3, 1); v = np.clip(n / n.std() * 9, -60, 60)
save(Image.fromarray(np.dstack([np.where(v > 0, 255, 0)] * 3 + [np.abs(v)]).astype("uint8"), "RGBA"), "kumas", 75)
os.remove(tmp)
