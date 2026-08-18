import os
from PIL import Image

TARGET = r"D:\wayne的大脑\象象泰语\miniprogram\assets\achievements"

total_before = 0
total_after = 0
print(f"{'file':<18}{'before':>10}{'after':>10}{'ratio':>8}")
print("-" * 48)
for name in sorted(os.listdir(TARGET)):
    if not name.lower().endswith(".png"):
        continue
    path = os.path.join(TARGET, name)
    before = os.path.getsize(path)
    img = Image.open(path).convert("RGBA")
    # 量化到 256 色自适应调色板，无抖动保持扁平插画质感，保留透明通道
    quantized = img.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.NONE)
    quantized.save(path, "PNG", optimize=True)
    after = os.path.getsize(path)
    total_before += before
    total_after += after
    print(f"{name:<18}{before:>10}{after:>10}{after / before:>7.1%}")

print("-" * 48)
print(f"{'TOTAL':<18}{total_before:>10}{total_after:>10}{total_after / total_before:>7.1%}")
print(f"\n主包含图标前约 3.3MB -> 含图标后约 {3.3 - total_before / 1024 / 1024 + total_after / 1024 / 1024:.2f}MB")
