# Opening card doors, wax seal and wedding car. Usage: python3 tools/process-card.py
import numpy as np
from PIL import Image

SRC, OUT = 'src/Images/art/src/', 'src/Images/art/'

def cutout(n, name, width):
    a = np.asarray(Image.open(f'{SRC}{n}.png').convert('RGB')).astype(float)
    blue = np.clip(a[..., 2] - a[..., :2].max(-1), 0, 255)
    alpha = np.clip(1 - (blue - 12) / 200, 0, 1)
    h, w = alpha.shape
    alpha[int(h * .88):, int(w * .90):] = 0                      # the image tool's star
    a[..., 2] = np.minimum(a[..., 2], a[..., :2].max(-1))        # no blue fringe
    out = np.dstack([a, alpha * 255]).round().astype(np.uint8)
    out[out[..., 3] == 0] = 0
    im = Image.fromarray(out)
    im = im.crop(Image.fromarray((out[..., 3] > 20).astype(np.uint8) * 255).getbbox())
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}{name}.webp', quality=82, method=6)
    print(name, im.size)

cutout(52, 'wedding-car', 640)
cutout(54, 'wax-seal', 320)

card = Image.open(SRC + '53.png').convert('RGB')
w, h = card.size
# the star sits on the bottom-right flowers: paste the mirrored bottom-left ones over it
box = (int(w * .885), int(h * .925), int(w * .955), int(h * .975))
donor = card.crop((w - box[2], box[1], w - box[0], box[3])).transpose(Image.FLIP_LEFT_RIGHT)
card.paste(donor, box[:2])
# the seam is the darkest thin column near the middle
grey = np.asarray(card.convert('L')).astype(float)
lo, hi = int(w * .47), int(w * .53)
seam = lo + int(np.argmin(np.median(grey[:, lo:hi], axis=0))) + 2
card = card.crop((40, 48, 1409, 2537)); seam -= 40; w, h = card.size  # outer gold line
for name, half in (('card-left', card.crop((0, 0, seam, h))), ('card-right', card.crop((seam, 0, w, h)))):
    half.resize((540, round(h * 540 / half.width)), Image.LANCZOS).save(f'{OUT}{name}.webp', quality=70, method=6)
print('card', card.size, 'seam', seam)

# desktop card: same idea, wide
card = Image.open(SRC + '55.png').convert('RGB')
w, h = card.size
box = (int(w * .92), int(h * .89), int(w * .985), int(h * .995))
donor = card.crop((w - box[2], box[1], w - box[0], box[3])).transpose(Image.FLIP_LEFT_RIGHT)
card.paste(donor, box[:2])
grey = np.asarray(card.convert('L')).astype(float)
lo, hi = int(w * .47), int(w * .53)
seam = lo + int(np.argmin(np.median(grey[:, lo:hi], axis=0))) + 2
for name, half in (('card-wide-left', card.crop((0, 0, seam, h))), ('card-wide-right', card.crop((seam, 0, w, h)))):
    half.resize((1000, round(h * 1000 / half.width)), Image.LANCZOS).save(f'{OUT}{name}.webp', quality=70, method=6)
edge = np.asarray(card)[h // 2, 3:20].mean(0).round()
print('wide card', card.size, 'seam', seam, 'edge colour', edge)
