import os
from PIL import Image

src = r'C:/Users/Windows11/.workbuddy/clipboard-images/clipboard-2026-08-15T07-04-03-623Z-194f5074.jpg'
out_dir = r'D:/wayne的大脑/象象泰语/.workbuddy/cache/probe'
os.makedirs(out_dir, exist_ok=True)

img = Image.open(src)
W, H = img.size

# Probe: take a tall vertical strip at x=220 to identify badge row positions
left, right = 110, 330
strip = img.crop((left, 0, right, H))
strip.save(os.path.join(out_dir, 'left_col_full.png'))
print('left col:', strip.size)

# Also save reference: at x=635
strip2 = img.crop((525, 0, 745, H))
strip2.save(os.path.join(out_dir, 'right_col_full.png'))
print('right col:', strip2.size)