#!/usr/bin/env python3
"""压缩 miniprogram/assets/scenes/ 下的场景封面 jpg，原地覆盖，保留文件名/路径。

- 备份原图到 .workbuddy/backups/scenes_originals/（可逆）
- 长边缩到 MAX_EDGE，jpg quality=QUALITY 重编码
- 跳过未使用的 pronunciation.jpg（直接删除，先备份）
"""
import os, shutil, glob
from PIL import Image

ROOT = "miniprogram/assets/scenes"
BACKUP = ".workbuddy/backups/scenes_originals"
MAX_EDGE = 700
QUALITY = 70

os.makedirs(BACKUP, exist_ok=True)

before_total = 0
after_total = 0
deleted = []

for src in sorted(glob.glob(f"{ROOT}/*.jpg")):
    name = os.path.basename(src)
    # 备份
    shutil.copy2(src, os.path.join(BACKUP, name))
    size0 = os.path.getsize(src)
    before_total += size0

    if name == "pronunciation.jpg":
        os.remove(src)
        deleted.append(name)
        print(f"删除未使用: {name} ({size0//1024} KB)")
        continue

    im = Image.open(src).convert("RGB")
    w, h = im.size
    if max(w, h) > MAX_EDGE:
        scale = MAX_EDGE / max(w, h)
        im = im.resize((int(w*scale), int(h*scale)), Image.LANCZOS)
    im.save(src, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    size1 = os.path.getsize(src)
    after_total += size1
    print(f"{name:16s} {size0//1024:4d} KB -> {size1//1024:4d} KB  ({im.size[0]}x{im.size[1]})")

print("-" * 50)
print(f"封面(含 pronunciation)原合计: {before_total//1024} KB")
print(f"压缩后场景封面合计: {after_total//1024} KB  (减少 { (before_total-after_total)//1024 } KB)")
if deleted:
    print(f"已删: {', '.join(deleted)}")
