from PIL import Image
import os

base = r'D:\wayne的大脑\象象泰语'
out_dir = os.path.join(base, 'miniprogram', 'assets', 'achievements')

generated = {
    'first-study':    os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'first-study',    'A_round_achievement_badge_with_2026-08-15T07-31-11.png'),
    'streak-7':       os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'streak-7',       'A_pentagonal_shield_shaped_ach_2026-08-15T07-31-44.png'),
    'first-course':   os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'first-course',   'A_pentagonal_shield_shaped_ach_2026-08-15T07-37-09.png'),
    'streak-14':      os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'streak-14',      'A_pentagonal_shield_shaped_ach_2026-08-15T07-37-45.png'),
    'favorites-10':   os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'favorites-10',   'A_pentagonal_shield_shaped_ach_2026-08-15T07-33-04.png'),
    'study-100':      os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'study-100',      'A_pentagonal_shield_shaped_ach_2026-08-15T07-33-26.png'),
    'explore-scenes': os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'explore-scenes', 'A_pentagonal_shield_shaped_ach_2026-08-15T07-33-59.png'),
    'streak-30':      os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'streak-30',      'A_pentagonal_shield_shaped_ach_2026-08-15T07-34-32.png'),
    'thai-traveler':  os.path.join(base, '.workbuddy', 'cache', 'generated-achievements', 'thai-traveler',  'A_pentagonal_shield_shaped_ach_2026-08-15T07-35-04.png'),
}

os.makedirs(out_dir, exist_ok=True)

target_size = 512
# Crop a centered square removing 50px border to eliminate watermarks in corners
# while keeping the badge mostly intact.
crop_border = 50

for name, src in generated.items():
    if not os.path.exists(src):
        print(f'[SKIP] {name}: source not found {src}')
        continue
    img = Image.open(src)
    w, h = img.size
    # Centered square crop
    crop_size = min(w, h) - 2 * crop_border
    left = (w - crop_size) // 2
    top = (h - crop_size) // 2
    right = left + crop_size
    bottom = top + crop_size
    cropped = img.crop((left, top, right, bottom))
    resized = cropped.resize((target_size, target_size), Image.LANCZOS)
    out_path = os.path.join(out_dir, f'{name}.png')
    resized.save(out_path, 'PNG')
    print(f'{name}: {w}x{h} -> crop({crop_size}) -> {target_size}x{target_size} -> {out_path}')

print('Done.')
