# Cuts the flat blue background (and the image tool's star) from the elephant.
# Usage: python3 tools/process-elephant.py
import numpy as np
from PIL import Image

a = np.asarray(Image.open('src/Images/art/src/51.png').convert('RGB')).astype(float)
blue = np.clip(a[..., 2] - a[..., :2].max(-1), 0, 255)          # nothing on the elephant is blue
alpha = np.clip(1 - (blue - 12) / 200, 0, 1)
h, w = alpha.shape
alpha[int(h * .90):int(h * .985), int(w * .90):int(w * .985)] = 0   # the star, clear of the art
a[..., 2] = np.minimum(a[..., 2], a[..., :2].max(-1))           # no blue fringe
out = np.dstack([a, alpha * 255]).round().astype(np.uint8)
out[out[..., 3] == 0] = 0
im = Image.fromarray(out)
im = im.crop(Image.fromarray((out[..., 3] > 20).astype(np.uint8) * 255).getbbox())
im = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
im.save('src/Images/art/elephant-royal.webp', quality=80, method=6)
print(im.size)
