# Crops the heart collage photos to their slot shapes. Usage: python3 tools/process-collage.py
from PIL import Image

IN, OUT = 'src/Images/collage/src', 'src/Images/collage'

# (name, source, centre x, centre y, crop width, slot width, slot height); slot sizes match CoupleCollage.tsx
SHOTS = [
    ('centre', f'{IN}/62.png', 1275, 750, 1230, 276, 336),
    ('t1', f'{IN}/77.png', 1100, 720, 1500, 97, 81),         # portrait
    ('t2', f'{IN}/64.png', 930, 920, 420, 96, 71),            # mehendi hand, close up
    ('t3', f'{IN}/79.png', 1180, 625, 460, 97, 71),          # holding hands, close up
    ('t4', f'{IN}/66.png', 540, 700, 700, 97, 81),           # standing couple
    ('t5', f'{IN}/64.png', 1090, 870, 1500, 165, 130),        # hug
    ('t6', f'{IN}/69.png', 500, 850, 1002, 166, 130),         # seated
    ('t7', f'{IN}/63.png', 525, 840, 850, 118, 148),          # bride
    ('t8', f'{IN}/67.png', 540, 760, 900, 118, 148),          # groom
    ('t9', f'{IN}/84.png', 1170, 790, 1400, 107, 91),        # cake cutting
]
for name, src, cx, cy, w, sw, sh in SHOTS:
    im = Image.open(src).convert('RGB')
    h = w * sh / sw
    x = min(max(cx - w / 2, 0), im.width - w)
    y = min(max(cy - h / 2, 0), im.height - h)
    out = round(sw * (2.6 if name == 'centre' else 2.4))
    im.resize((out, round(out * sh / sw)), Image.LANCZOS, box=(x, y, x + w, y + h)).save(
        f'{OUT}/{name}.webp', quality=82, method=6)
