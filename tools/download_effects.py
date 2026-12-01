#!/usr/bin/env python3
"""从pret/pokefirered下载原版技能特效精灵图"""
import urllib.request
import os
import ssl

BASE = "https://raw.githubusercontent.com/pret/pokefirered/master/graphics/battle_anims/sprites/"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "effects", "raw")

# 24个技能对应的原版特效图
FILES = [
    # 火系
    "fire.png", "fire_plume.png", "explosion.png", "explosion_2.png", "explosion_3.png",
    # 水/冰系
    "bubble.png", "bubble_burst.png", "blue_burst.png", "blue_shards.png", "blue_lines.png",
    # 电系
    "electricity.png", "electric_orbs.png",
    # 草系
    "flower_0.png", "flower_1.png", "green_spike.png", "green_star.png", "green_sparkle.png",
    # 斩击/物理
    "cut.png", "claw_slash.png", "claw_slash_2.png", "fury_swipes.png", "fang_attack.png", "fangs.png",
    # 冲击
    "circle_impact.png", "cross_impact.png",
    # 光环/护盾
    "green_light_wall.png", "gold_ring.png", "circle_of_light.png", "focus_energy.png",
    # 状态/辅助
    "alert.png", "amnesia.png", "ghostly_spirit.png", "black_smoke.png", "gray_smoke.png",
    "breath.png", "clamp.png", "dirt_mound.png", "flying_dirt.png", "flat_rock.png",
    "glass.png", "glass_2.png", "gold_stars.png", "blue_star.png", "bluegreen_orb.png",
    "eclipsing_orb.png", "gray_orb.png", "glowy_red_orb.png", "bell.png",
    "air_wave.png", "air_wave_2.png", "air_slash.png",
    "finger.png", "finger_2.png", "bird.png", "bone.png",
    "blue_flames.png", "blue_flames_2.png", "fire_plume.png",
]

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

os.makedirs(OUT, exist_ok=True)

success = 0
fail = 0
seen = set()

for fname in FILES:
    if fname in seen:
        continue
    seen.add(fname)
    outpath = os.path.join(OUT, fname)
    url = BASE + fname
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, context=ctx, timeout=15) as resp:
            data = resp.read()
            with open(outpath, "wb") as f:
                f.write(data)
            print(f"  [OK] {fname} ({len(data)} bytes)")
            success += 1
    except Exception as e:
        print(f"  [FAIL] {fname}: {e}")
        fail += 1

print(f"\n下载完成: {success}成功 / {fail}失败")
print(f"保存目录: {OUT}")
