#!/usr/bin/env python3
"""将原版技能特效精灵图的背景色处理为透明"""
from PIL import Image
import os

RAW = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "effects", "raw")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "effects", "processed")

os.makedirs(OUT, exist_ok=True)

# 常见背景色: 白色、浅灰、深灰、黑色
BG_COLORS = [
    (255, 255, 255),
    (248, 248, 248),
    (240, 240, 240),
    (232, 232, 232),
    (224, 224, 224),
    (208, 208, 208),
    (192, 192, 192),
    (0, 0, 0),
]

# 容差
TOLERANCE = 40


def is_background(rgba, bg_rgbs):
    if rgba[3] == 0:
        return True
    r, g, b = rgba[0], rgba[1], rgba[2]
    # 自动检测边缘浅灰背景: RGB三个通道几乎相等且处于浅灰范围
    if abs(r - g) <= 12 and abs(g - b) <= 12 and r >= 170:
        return True
    for br, bg, bb in bg_rgbs:
        if abs(r - br) <= TOLERANCE and abs(g - bg) <= TOLERANCE and abs(b - bb) <= TOLERANCE:
            return True
    return False


def process_image(inpath, outpath):
    img = Image.open(inpath).convert("RGBA")
    data = img.getdata()
    new_data = []
    for pixel in data:
        if is_background(pixel, BG_COLORS):
            new_data.append((0, 0, 0, 0))
        else:
            # 让边缘半透明色更干净
            new_data.append(pixel)
    img.putdata(new_data)
    img.save(outpath)


success = 0
for fname in sorted(os.listdir(RAW)):
    if not fname.endswith('.png'):
        continue
    inpath = os.path.join(RAW, fname)
    outpath = os.path.join(OUT, fname)
    try:
        process_image(inpath, outpath)
        print(f"  [OK] {fname}")
        success += 1
    except Exception as e:
        print(f"  [FAIL] {fname}: {e}")

print(f"\n处理完成: {success}张")
print(f"输出目录: {OUT}")
