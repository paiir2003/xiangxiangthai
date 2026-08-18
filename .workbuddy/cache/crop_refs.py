import os
from PIL import Image

src = r'C:/Users/Windows11/.workbuddy/clipboard-images/clipboard-2026-08-15T07-04-03-623Z-194f5074.jpg'
out_dir = r'D:/wayne的大脑/象象泰语/.workbuddy/cache/achievement-refs'
os.makedirs(out_dir, exist_ok=True)

img = Image.open(src)
W, H = img.size

# Verified centers: 580/950/1250/1500/1800
badges = [
    ('first-study',    220, 580, 110, 100, 75),  # round badge
    ('streak-7',       635, 580, 110,  85, 65),
    ('first-course',   220, 950, 110,  85, 65),
    ('streak-14',      635, 950, 110,  85, 65),
    ('favorites-10',   220,1250, 110,  85, 65),
    ('study-100',      635,1250, 110,  85, 65),
    ('explore-scenes', 220,1500, 110,  85, 65),
    ('streak-30',      635,1500, 110,  85, 65),
    ('thai-traveler',  220,1800, 110,  85, 30),  # partial row
]

for name, cx, cy, half_x, top_off, bot_off in badges:
    left   = max(0, cx - half_x)
    top    = max(0, cy - top_off)
    right  = min(W, cx + half_x)
    bottom = min(H, cy + bot_off)
    crop = img.crop((left, top, right, bottom))
    crop.save(os.path.join(out_dir, f'{name}.png'))
    print(f'{name}: {crop.size}  box=({left},{top})-({right},{bottom})')