import os
from PIL import Image

src = r'C:/Users/Windows11/.workbuddy/clipboard-images/clipboard-2026-08-15T07-04-03-623Z-194f5074.jpg'
img = Image.open(src)
W, H = img.size

out_dir = r'D:/wayne的大脑/象象泰语/.workbuddy/cache/probe2'
os.makedirs(out_dir, exist_ok=True)

for cy in [600, 650, 700, 900, 950, 1000, 1200, 1250, 1300, 1500, 1550, 1600, 1750, 1800]:
    top = max(0, cy - 110)
    bot = min(H, cy + 110)
    crop = img.crop((110, top, 330, bot))
    crop.save(os.path.join(out_dir, f'cy{cy:04d}.png'))

print('done')