# Hero backdrop art: removes the image tool's star, cuts the blue out of the terrace layer and
# builds its narrow phone version. Usage: python3 tools/process-hero.py
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = 'src/Images/art/src', 'src/Images/art'

def load(n):
    return np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB')).astype(float)

def unstar(a, mirror=False):
    """The stamp is centred 115px from the bottom right. Refill it from the patch beside it
    (or, on the symmetric terrace, from the mirrored spot on the left), feathered."""
    h, w = a.shape[:2]
    side = 110
    x0, y0 = w - 115 - side // 2, h - 115 - side // 2
    yy, xx = np.mgrid[0:side, 0:side] - side / 2
    feather = np.clip((side / 2 - np.hypot(xx, yy)) / 14, 0, 1)[..., None]
    donor = a[y0:y0 + side, w - x0 - side:w - x0][:, ::-1] if mirror else a[y0:y0 + side, x0 - side:x0]
    box = a[y0:y0 + side, x0:x0 + side]
    box[:] = box * (1 - feather) + donor.copy() * feather

def save(a, name, width, quality):
    im = Image.fromarray(a.round().astype(np.uint8))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=quality, method=6)
    print(name, im.size)

for n, name, width in [(48, 'hero-temple', 900), (49, 'hero-temple-wide', 1600)]:
    a = load(n)
    unstar(a)
    save(a, name, width, 72)

a = load(50)
unstar(a, mirror=True)
blue = np.clip(a[..., 2] - a[..., :2].max(-1), 0, 255)
alpha = np.clip(1 - (blue - 12) / 200, 0, 1)
a[..., 2] = np.minimum(a[..., 2], a[..., :2].max(-1))      # no blue fringe
terrace = np.dstack([a, alpha * 255])
terrace[terrace[..., 3] == 0] = 0
save(terrace, 'hero-terrace-wide', 1600, 70)

# phone: the two ends, joined down the middle of the gate pillars, so both sets of leaves fit
w, h = terrace.shape[1], terrace.shape[0]
left, right = terrace[:, :round(w * .337)], terrace[:, round(w * .663):]
save(np.concatenate([left, right], axis=1)[round(h * .40):], 'hero-terrace', 1000, 72)
