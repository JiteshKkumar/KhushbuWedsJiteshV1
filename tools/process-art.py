# Cleans the AI art in src/Images/art/src (watermark, dust), crops and compresses it.
# Usage: python3 tools/process-art.py src/Images/art/src src/Images/art
import sys, numpy as np
from PIL import Image
from scipy import ndimage
IN, OUT = sys.argv[1], sys.argv[2]
# (file, name, output width)
JOBS = [(3,'curtain-corner',900),(4,'bells',480),(5,'ganesha',300),(6,'flower',560),
        (11,'wave',1536),
        (22,'foliage-a',360),(23,'foliage-b',360),
        (35,'ganesha-frame',720),(36,'ganesha-frame-wide',1200)]

def sparkle_box(w, h):
    # the image tool stamps a 48px star 97px in from the right and bottom edges
    return w-144-4, h-97+4, w-97+4 , h-144-4

def patch_from_left(a, w, h):
    x0, y1, x1, y0 = sparkle_box(w, h)
    a[y0:y1, x0:x1] = a[y0:y1, x0-80:x1-80]

def clean(a):
    w, h = a.shape[1], a.shape[0]
    x0, y1, x1, y0 = sparkle_box(w, h)
    box = a[y0:y1, x0:x1]
    box[box[..., 3] < 120, 3] = 0          # star is semi-transparent, real art is opaque
    a[a[..., 3] < 16, 3] = 0
    lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    if n:
        peak = ndimage.maximum(a[..., 3], lab, range(1, n + 1))
        drop = np.isin(lab, 1 + np.nonzero(np.asarray(peak) < 160)[0])
        a[drop, 3] = 0                       # faint dust specks
    a[a[..., 3] == 0, :3] = 0
    return a

for f, name, width in JOBS:
    a = np.asarray(Image.open(f'{IN}/{f}.png').convert('RGBA')).copy()
    if name == 'wave':
        # star sits on the opaque fabric. Its pixels are whitish (blue about as high as
        # green); the gold trim is not (blue well below green). Refill only those pixels
        # from their unmasked neighbours (normalised blur), so the trim is untouched.
        y0, y1, x0, x1 = 236, 296, 1386, 1446
        reg = a[y0:y1, x0:x1, :3].astype(float)
        r, g, b = reg[..., 0], reg[..., 1], reg[..., 2]
        mask = ndimage.binary_dilation((b > 60) & (b > 0.75 * g), iterations=2)
        # find the spot along the trim that best matches the untouched pixels, copy it in
        full = a[..., :3].astype(float)
        keep = ~mask
        best = None
        for dx in range(-260, -40):
            for dy in range(-25, 26):
                cand = full[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
                err = ((cand - reg)[keep] ** 2).mean()
                if best is None or err < best[0]:
                    best = (err, dx, dy)
        _, dx, dy = best
        copied = full[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
        w = (~mask & ~ndimage.binary_dilation(reg[..., 1] > 70, iterations=2)).astype(float)  # fabric only
        blur = np.stack([ndimage.gaussian_filter(reg[..., k] * w, 5) for k in range(3)], -1)
        blur /= np.maximum(ndimage.gaussian_filter(w, 5), 1e-3)[..., None]
        # trim pixels come from the matching stretch; plain fabric from its own surroundings
        gold = ndimage.binary_dilation(copied[..., 1] > 70, iterations=1)
        reg[mask & gold] = copied[mask & gold]
        reg[mask & ~gold] = blur[mask & ~gold]
        print('wave patch from', dx, dy)
        a[y0:y1, x0:x1, :3] = reg.round().astype(np.uint8)
        print('wave star pixels', int(mask.sum()))
    if name.startswith('ganesha-frame'):
        # white outside, solid ivory inside (blue ~230). Only the white and its edge go
        # see-through; the ivory card and Ganesha's pale shawl stay opaque.
        c = a[..., :3].astype(float)
        edge = ndimage.binary_dilation(c.min(-1) > 243, iterations=2)
        al = np.where(edge, ((255 - c) / 255).max(-1) * 3, 1).clip(0, 1)
        al[al < 0.06] = 0
        rgb = (c - 255 * (1 - al[..., None])) / np.maximum(al, 1e-3)[..., None]
        a[..., :3] = rgb.clip(0, 255).round().astype(np.uint8)
        a[..., 3] = (al * 255).round().astype(np.uint8)
    if name == 'arch-card':
        # star lands on the opaque frame; the frame is symmetric, so copy the mirrored left side
        w = a.shape[1]
        x0, y1, x1, y0 = sparkle_box(w, a.shape[0])
        a[y0:y1, x0:x1] = a[y0:y1, w - x1:w - x0][:, ::-1]
    a = clean(a)
    ys, xs = np.nonzero(a[..., 3])
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(a)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=82, method=6)
    print(name, im.size)

p = np.asarray(Image.open(f'{IN}/2.png').convert('RGB')).copy()
patch_from_left(p, p.shape[1], p.shape[0])
tile = Image.fromarray(np.vstack([p, p[::-1]]))      # mirrored pair repeats with no seam
tile = tile.resize((720, 2160), Image.LANCZOS)
tile.save(f'{OUT}/paper.webp', quality=72, method=6)
print('paper', tile.size)

# damask: 37.png is the tile drawn twice in each direction; one 966 px period is seamless.
# Keep only the motifs (as alpha) and paint them gold, so CSS can fade them in and out.
d = np.asarray(Image.open(f'{IN}/37.png').convert('RGB'))[:966, :966].astype(float)
al = ((255 - d.min(-1)) / 110).clip(0, 1)      # motifs are ~110 levels below white
t = np.zeros(d.shape[:2] + (4,), np.uint8)
t[..., :3] = (201, 150, 46)                     # antique gold #C9962E
t[..., 3] = (al * 255).round().astype(np.uint8)
Image.fromarray(t).resize((480, 480), Image.LANCZOS).save(f'{OUT}/damask.webp', quality=70, alpha_quality=60, method=6)
print('damask 480')

# hero-ground: the puja scene on a cream floor, kept opaque (CSS fades its edges into the page).
g = np.asarray(Image.open(f'{IN}/38.png').convert('RGB')).copy()
h, w = g.shape[:2]
g[h-114:h-66, w-114:w-66] = g[h-54:h-6, w-114:w-66]   # star sits on plain floor; copy floor from below
# the plain wall above the floor line (y=517) goes see-through so the page paper shows;
# objects stay (they differ from the wall colour), and the floor fades in just below the line
wall = np.array([246, 232, 206])
diff = np.abs(g.astype(int) - wall).max(-1)
obj = ((diff - 6) / 24).clip(0, 1)
ys = np.arange(h)[:, None]
floor = ((ys - 517) / 140).clip(0, 1)
al = np.maximum(obj, floor)
g = np.dstack([g, (al * 255).round().astype(np.uint8)])
g = g[90:]                                       # empty wall above the lamp tip
h = g.shape[0]
Image.fromarray(g).resize((1600, round(h * 1600 / w)), Image.LANCZOS).save(f'{OUT}/hero-ground.webp', quality=80, method=6)
print('hero-ground 1600')

# footer curtain (39 wide, 40 tall): the gathered header is cropped off, CSS blends the top into the wave.
# (file, name, star centre, crop from top, output width)
for f, name, (sx, sy), top, width in [(39, 'footer-curtain-wide', (2475, 1002), 60, 2560),
                                      (40, 'footer-curtain', (1610, 2043), 110, 1200)]:
    c = np.asarray(Image.open(f'{IN}/{f}.png').convert('RGB')).astype(float)
    r = 45                                           # half size of the box that hides the star
    ys, xs = slice(sy - r - 15, sy + r + 15), slice(sx - r - 15, sx + r + 15)
    ring = np.ones((2 * r + 30, 2 * r + 30), bool); ring[15:-15, 15:-15] = False
    # the hem repeats, so copy the stretch whose surroundings match best
    _, dx, dy = min((((c[sy - r - 15 + dy:sy + r + 15 + dy, sx - r - 15 + dx:sx + r + 15 + dx] - c[ys, xs])[ring] ** 2).mean(), dx, dy)
                    for dx in range(-420, -2 * r) for dy in range(-12, 13))
    c[sy - r:sy + r, sx - r:sx + r] = c[sy - r + dy:sy + r + dy, sx - r + dx:sx + r + dx]
    im = Image.fromarray(c[top:].astype(np.uint8))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=80, method=6)
    print(name, im.size, 'star patch', dx, dy)

# the footer is one curtain: from the wave art keep only its gold border (trim) and its outline (mask)
a = np.asarray(Image.open(f'{OUT}/wave.webp').convert('RGBA')).astype(float)
h, w = a.shape[:2]
top = np.argmax(a[..., 3] > 127, axis=0)
rows = np.arange(h)[:, None]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
gold = (g > 85) & (b < g * 0.85) & (rows >= top) & (rows < top + 75)
low = np.where(gold.any(0), h - 1 - np.argmax(gold[::-1], axis=0), top + 40)
depth = ndimage.gaussian_filter1d(ndimage.maximum_filter1d((low - top).astype(float), 31), 15)
trim = a.copy()
trim[..., 3] *= ((top + depth + 9 - rows) / 8).clip(0, 1)
Image.fromarray(trim.astype(np.uint8)).save(f'{OUT}/wave-trim.webp', quality=92, method=6)
mask = np.zeros((h, w, 4), np.uint8)
mask[..., 3] = np.where(rows > top + 3, 255, a[..., 3]).astype(np.uint8)
Image.fromarray(mask).save(f'{OUT}/wave-mask.webp', lossless=True)
print('wave trim/mask', (w, h), 'border depth', int(depth.min()), int(depth.max()))

# opening curtain (41 desktop, 42 phone): the left half only, CSS/WebGL mirrors it for the right.
# (file, name, right edge of the gold band, last fringe row, star box, output height)
for f, name, right, bottom, (sx, sy), height in [(41, 'open-curtain-wide', 1652, 2062, (1592, 2040), 1800),
                                                 (42, 'open-curtain', 1400, 2492, (1335, 2462), 1800)]:
    c = np.asarray(Image.open(f'{IN}/{f}.png').convert('RGB')).copy()
    r = 42
    c[sy - r:sy + r, sx - r:sx + r] = c[sy - r:sy + r, sx - r - 170:sx + r - 170]   # fringe repeats: copy over the star
    im = Image.fromarray(c[:bottom, :right])
    im = im.resize((round(right * height / bottom), height), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=82, method=6)
    print(name, im.size)

# valance (43): white goes see-through
c = np.asarray(Image.open(f'{IN}/43.png').convert('RGB')).astype(float)
edge = ndimage.binary_dilation(c.min(-1) > 236, iterations=2)
al = np.where(edge, ((255 - c) / 255).max(-1) * 2.6, 1).clip(0, 1)
al[al < 0.08] = 0
rgb = (c - 255 * (1 - al[..., None])) / np.maximum(al, 1e-3)[..., None]
v = np.dstack([rgb.clip(0, 255), al * 255]).round().astype(np.uint8)
rows = np.nonzero((v[..., 3] > 60).sum(1) > 4)[0]
im = Image.fromarray(v[rows[0]:rows[-1] + 1])
im = im.resize((2000, round(im.height * 2000 / im.width)), Image.LANCZOS)
im.save(f'{OUT}/valance.webp', quality=84, method=6)
print('valance', im.size)
