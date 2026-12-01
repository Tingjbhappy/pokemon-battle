#!/usr/bin/env python3
"""重试下载失败的特效图"""
import urllib.request, ssl, os, time

BASE = "https://raw.githubusercontent.com/pret/pokefirered/master/graphics/battle_anims/sprites/"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "effects", "raw")

FILES = ["fire.png", "fire_plume.png", "explosion.png", "explosion_2.png", "bubble.png", "bubble_burst.png"]

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

for fname in FILES:
    outpath = os.path.join(OUT, fname)
    if os.path.exists(outpath) and os.path.getsize(outpath) > 0:
        print(f"  [SKIP] {fname} already exists")
        continue
    url = BASE + fname
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
                data = resp.read()
                with open(outpath, "wb") as f:
                    f.write(data)
                print(f"  [OK] {fname} ({len(data)} bytes)")
                break
        except Exception as e:
            if attempt < 2:
                time.sleep(2)
            else:
                print(f"  [FAIL] {fname}: {e}")
