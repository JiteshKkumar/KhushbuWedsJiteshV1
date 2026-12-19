# 3D walk art: cuts the flat blue background out of 45-47 and removes the image tool's star.
# Usage: python3 tools/process-walk.py
import numpy as np
from PIL import Image

SRC, OUT = 'src/Images/art/src', 'src/Images/art'

def star_box(w, h):  # bottom-right stamp
    return slice(int(h * .90), int(h * .985)), slice(int(w * .875), int(w * .965))

for n, name, width in [(45, 'walk-mandap', 1100), (46, 'walk-arch-flower', 1100), (47, 'walk-arch-stone', 1100)]:
    a = np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB')).astype(float)
    blue = np.clip(a[..., 2] - a[..., :2].max(-1), 0, 255)          # nothing in the art is blue
    alpha = np.clip(1 - (blue - 12) / 200, 0, 1)
    ys, xs = star_box(a.shape[1], a.shape[0])
    alpha[ys, xs][blue[ys, xs] > 30] = 0
    rgb = a.copy()
    rgb[..., 2] = np.minimum(rgb[..., 2], rgb[..., :2].max(-1))    # no blue fringe on edges
    out = np.dstack([rgb, alpha * 255]).round().astype(np.uint8)
    out[out[..., 3] == 0] = 0
    im = Image.fromarray(out)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)  # no crop: layers share a centre
    im.save(f'{OUT}/{name}.webp', quality=68, method=6)
    print(name, im.size)

bg = np.asarray(Image.open(f'{SRC}/44.png').convert('RGB')).copy()
w = bg.shape[1]
ys, xs = star_box(w, bg.shape[0])
bg[ys, xs] = bg[ys, w - xs.stop:w - xs.start][:, ::-1]              # the scene is mirror symmetric
im = Image.fromarray(bg)
im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
im.save(f'{OUT}/walk-bg.webp', quality=72, method=6)
print('walk-bg', im.size)
