import os
from PIL import Image

src = r'C:/Users/Windows11/.workbuddy/clipboard-images/clipboard-2026-08-15T07-04-03-623Z-194f5074.jpg'
img = Image.open(src)
W, H = img.size

out_dir = r'D:/wayne的大脑/象象泰语/.workbuddy/cache/probe2'
os.makedirs(out_dir, exist_ok=True)

# Right column (x=525-745)
for cy in [580, 950, 1250, 1500]:
    top = max(0, cy - 110)
    bot = min(H, cy + 110)
    crop = img.crop((525, top, 745, bot))
    crop.save(os.path.join(out_dir, f'right_cy{cy:04d}.png'))

print('done')