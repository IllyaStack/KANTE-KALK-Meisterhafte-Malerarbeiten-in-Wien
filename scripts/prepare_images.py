"""Build helper: derives aligned 'before' images and a refined wall mask from the generated photos."""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
import os, random

D = os.path.join(os.path.dirname(__file__), '..', 'public', 'images')
rng = np.random.default_rng(7)
random.seed(7)


def load(n):
    return np.asarray(Image.open(os.path.join(D, n)).convert('RGB')).astype(np.float32) / 255


def save(a, n, q=84):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(D, n), quality=q, optimize=True, progressive=True)


def px(a, fx, fy):
    h, w, _ = a.shape
    return a[int(h * fy), int(w * fx)]


def lum(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def noise(h, w, scale, seed=None):
    g = np.random.default_rng(seed).random((max(2, h // scale), max(2, w // scale)))
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(im).astype(np.float32) / 255


def color_mask(a, ref, t0, t1):
    ref = np.array(ref)
    ca = a / (a.sum(-1, keepdims=True) + 1e-4)
    cr = ref / (ref.sum() + 1e-4)
    lr = lum(a) / (lum(ref[None, None])[0, 0] + 1e-4)
    d = np.sqrt(((ca - cr) ** 2).sum(-1)) * 6 + np.abs(np.log(np.clip(lr, 0.05, 20))) * 0.12
    m = np.clip((t1 - d) / (t1 - t0), 0, 1)
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    return np.asarray(im).astype(np.float32) / 255


def poly_mask(a, include, exclude=(), feather=1.5):
    h, w, _ = a.shape
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    for p in include:
        d.polygon([(x * w / 1248, y * h / 832) for x, y in p], fill=255)
    for p in exclude:
        d.polygon([(x * w / 1248, y * h / 832) for x, y in p], fill=0)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(feather))).astype(np.float32) / 255


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def cracks_and_patches(h, w, n_cracks, n_patches, region=None, seed=1):
    r = random.Random(seed)
    dark = Image.new('L', (w, h), 0)
    light = Image.new('L', (w, h), 0)
    dd, ld = ImageDraw.Draw(dark), ImageDraw.Draw(light)
    x0, y0, x1, y1 = region or (0, 0, w, h)
    for _ in range(n_cracks):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        ang = r.uniform(0, 6.28)
        pts = [(x, y)]
        for _ in range(r.randint(12, 40)):
            ang += r.uniform(-0.7, 0.7)
            x += np.cos(ang) * r.uniform(3, 9)
            y += np.sin(ang) * r.uniform(3, 9)
            pts.append((x, y))
        dd.line(pts, fill=r.randint(120, 220), width=r.choice([1, 1, 2]))
    for _ in range(n_patches):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        rx, ry = r.uniform(8, 45), r.uniform(6, 35)
        poly = [(x + np.cos(t) * rx * r.uniform(0.6, 1.2), y + np.sin(t) * ry * r.uniform(0.6, 1.2)) for t in np.linspace(0, 6.28, 14)]
        ld.polygon(poly, fill=r.randint(140, 255))
    dark = np.asarray(dark.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255
    light = np.asarray(light.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
    return dark, light


def age_surround(a, m, desat=0.35, dim=0.93, warm=(1.02, 1.0, 0.92)):
    g = lum(a)[..., None]
    out = a * (1 - desat) + g * desat
    out = out * dim * np.array(warm)
    return a * m[..., None] + out * (1 - m[..., None])


def dirty_wall(a, m, base, ref_lum, seed, stains=0.22, cracks=60, patches=40, region=None, stripes=False):
    h, w, _ = a.shape
    shade = np.clip(lum(a) / ref_lum, 0.55, 1.35)[..., None]
    wall = np.array(base) * shade
    n1 = noise(h, w, 60, seed)
    n2 = noise(h, w, 14, seed + 1)
    stain = np.clip((n1 * 0.7 + n2 * 0.3 - 0.45) * 2.2, 0, 1)[..., None]
    wall = wall * (1 - stain * stains * np.array([0.8, 1.0, 1.45]))
    drip = noise(h, w, 30, seed + 2) * np.linspace(1.0, 0.2, h)[:, None]
    wall = wall * (1 - 0.12 * np.clip(drip - 0.5, 0, 1)[..., None])
    if stripes:
        xs = np.arange(w)
        pat = (np.sin(xs / 7.0) * 0.5 + 0.5) * (np.sin(np.arange(h)[:, None] / 11.0 + xs / 23.0) * 0.5 + 0.5)
        wall = wall * (1 - 0.08 * pat[..., None]) * np.array([1.0, 0.98, 0.9])
    dark, light = cracks_and_patches(h, w, cracks, patches, region, seed)
    filler = np.array([0.86, 0.84, 0.8]) * shade
    wall = wall * (1 - light[..., None]) + filler * light[..., None]
    wall = wall * (1 - dark[..., None] * 0.55)
    grain = (noise(h, w, 2, seed + 3) - 0.5)[..., None] * 0.05
    wall = wall + grain
    return a * (1 - m[..., None]) + wall * m[..., None]


# Projekt 1 – Salbei-Küche
a = load('project1-after.jpg')
m = poly_mask(a, [
    [(380, 172), (1015, 172), (1015, 600), (948, 600), (948, 240), (745, 240), (745, 545), (635, 545), (635, 195), (395, 195), (395, 260), (380, 260)],
    [(1015, 170), (1248, 40), (1248, 130), (1155, 172), (1155, 690), (1015, 605)],
], [rect(625, 262, 792, 345), rect(560, 440, 672, 560), rect(1130, 455, 1152, 480)])
L = lum(a)
ref = np.median(L[m > 0.95])
m = m * np.clip((0.86 - L) / 0.06, 0, 1)
ref = lum(a)[m > 0.9].mean()
b = dirty_wall(a, m, (0.84, 0.77, 0.58), ref, 11)
b = age_surround(b, m)
save(b, 'project1-before.jpg')

# Projekt 4 – Schlafzimmer: alte Tapete
a = load('project4-after.jpg')
m = poly_mask(a, [
    [(65, 0), (150, 0), (505, 140), (505, 585), (0, 740), (0, 560), (78, 555), (78, 0)],
    [(505, 140), (1160, 0), (1248, 0), (1248, 672), (1035, 645), (1030, 590), (505, 585)],
], [rect(236, 546, 502, 614), rect(258, 600, 296, 705), rect(300, 600, 330, 700), rect(430, 600, 490, 640)])
m = m * np.clip((a[..., 0] - a[..., 1] - 0.05) / 0.06, 0, 1)
ref = lum(a)[m > 0.9].mean()
b = dirty_wall(a, m, (0.86, 0.82, 0.72), ref, 41, stains=0.2, cracks=25, patches=55, stripes=True)
b = age_surround(b, m, desat=0.3, dim=0.9)
save(b, 'project4-before.jpg')

# Projekt 3 – Atelier: roher Putz statt Kalkglätte
a = load('project3-after.jpg')
m = poly_mask(a, [[(353, 290), (380, 290), (380, 260), (405, 260), (405, 230), (877, 230), (877, 562), (353, 562)]],
    [])
L = lum(a)
m = m * np.clip((L - 0.07) / 0.05, 0, 1) * np.clip((0.5 - L) / 0.1, 0, 1) * np.clip((0.1 - (a[..., 0] - a[..., 2])) / 0.05, 0, 1)
m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(np.float32) / 255
ref = lum(a)[m > 0.9].mean()
b = dirty_wall(a, m, (0.66, 0.64, 0.6), ref, 31, stains=0.25, cracks=30, patches=90)
h, w, _ = a.shape
scuff = np.clip((noise(h, w, 40, 5) - 0.55) * 3, 0, 1)[..., None]
b = b * (1 - scuff * 0.08 * (1 - m[..., None]))
b = age_surround(b, m, desat=0.25, dim=0.9, warm=(1.0, 0.99, 0.95))
save(b, 'project3-before.jpg')

# Projekt 2 – Fassade: verrußt, abgeplatzt
a = load('project2-after.jpg')
h, w, _ = a.shape
sky = ((a[..., 2] > a[..., 0] + 0.03) & (np.arange(h)[:, None] < h * 0.19)).astype(np.float32)
sky = np.asarray(Image.fromarray((sky * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
g = lum(a)[..., None]
f = a * 0.35 + g * 0.65
f = f * np.array([0.93, 0.92, 0.9]) * 0.88
soot = np.clip(noise(h, w, 50, 21) * 0.6 + noise(h, w, 8, 22) * 0.4 - 0.35, 0, 1)[..., None]
streak = noise(1, w, 6, 23).repeat(h, 0)[..., None] * np.linspace(0.3, 1.0, h)[:, None, None]
f = f * (1 - soot * 0.5) * (1 - streak * 0.15)
dark, light = cracks_and_patches(h, w, 70, 60, (150, int(h * 0.17), 1100, int(h * 0.93)), 24)
f = f * (1 - light[..., None] * 0.25) + light[..., None] * np.array([0.55, 0.52, 0.48]) * 0.25
f = f * (1 - dark[..., None] * 0.5)
b = a * sky[..., None] + f * (1 - sky[..., None])
save(b, 'project2-before.jpg')

# Farbkonfigurator – verfeinerte Wandmaske (Generator-Maske ∩ Chroma-Key)
room = load('config-room.jpg')
gm = Image.open(os.path.join(D, 'config-mask.jpg')).convert('L').resize((room.shape[1], room.shape[0]))
gm = np.asarray(gm.filter(ImageFilter.MaxFilter(9))).astype(np.float32) / 255
s = (room[..., 1] + room[..., 2]) / 2 - room[..., 0]
key = np.clip((s - 0.08) / 0.14, 0, 1)
mask = key * np.clip(gm * 1.5, 0, 1)
mi = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
mi.save(os.path.join(D, 'config-mask.png'), optimize=True)
os.remove(os.path.join(D, 'config-mask.jpg'))

# Komprimieren
for n in os.listdir(D):
    if n.endswith('.jpg') and 'before' not in n:
        im = Image.open(os.path.join(D, n)).convert('RGB')
        im.save(os.path.join(D, n), quality=82, optimize=True, progressive=True)
for n in os.listdir(D):
    im = Image.open(os.path.join(D, n))
    if im.width > 1800 and n.endswith('.jpg'):
        im.convert('RGB').resize((1800, round(im.height * 1800 / im.width)), Image.LANCZOS).save(os.path.join(D, n), quality=82, optimize=True, progressive=True)
print('ok')






