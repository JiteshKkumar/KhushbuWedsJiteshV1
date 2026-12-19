# Footer border, painted couple for the hero, canvas portrait for Our Story.
# Usage: python3 tools/process-couple.py
import numpy as np
from PIL import Image

SRC, OUT = 'src/Images/art/src/', 'src/Images/art/'

def key(n, star=True, floor=1.0):
    a = np.asarray(Image.open(f'{SRC}{n}.png').convert('RGB')).astype(float)
    blue = np.clip(a[..., 2] - a[..., :2].max(-1), 0, 255)
    alpha = np.clip(1 - (blue - 12) / 200, 0, 1)
    h, w = alpha.shape
    if star:
        alpha[int(h * .86):, int(w * .88):] = 0                  # the image tool's star, alone on blue
    if floor < 1:  # drop the painted ground line: below `floor`, keep only columns the figures already fill
        y = int(h * floor)
        empty = alpha[y - 1] < 0.5
        line = next(r for r in range(y, h) if (alpha[r, empty] > 0.5).sum() > 50)  # where the line starts
        alpha[y:, empty] = 0
        alpha[line:] = 0
    a[..., 2] = np.minimum(a[..., 2], a[..., :2].max(-1))        # no blue fringe
    out = np.dstack([a, alpha * 255]).round().astype(np.uint8)
    out[out[..., 3] == 0] = 0
    im = Image.fromarray(out)
    return im.crop(Image.fromarray((out[..., 3] > 20).astype(np.uint8) * 255).getbbox())

def save(im, name, width, q=80):
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}{name}.webp', quality=q, method=6)
    print(name, im.size)

save(key(56, star=False), 'footer-border', 1400, 72)
save(key(57, floor=.872), 'hero-couple', 640, 76)
save(Image.open(SRC + '58.png').convert('RGB'), 'story-canvas', 800, 72)
