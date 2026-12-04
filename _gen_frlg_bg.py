"""
生成初代《宝可梦 红/绿/蓝/皮卡丘》GBC 风格对战背景图
参照附件截图：4:3、天空分层云带、地面横向 tile 条纹 + 中央椭圆平台、底部米黄信息框
"""
from PIL import Image
import numpy as np
import os, math

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "bg")
os.makedirs(OUT, exist_ok=True)

W, H = 480, 360
SKY_H = 104
GND_H = 208
BOX_Y = SKY_H + GND_H


def _px(a, x, y, color):
    if 0 <= x < a.shape[1] and 0 <= y < a.shape[0]:
        a[y, x] = color


def _dither(a, levels=4):
    """GBC 4 级色阶 + Bayer 有序抖动"""
    q = 255.0 / (levels - 1)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6],
                      [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32)
    h, w, _ = a.shape
    d = np.tile(bayer, (h // 4 + 1, w // 4 + 1))[:h, :w]
    d = ((d / 16.0) - 0.5) * q
    return np.clip(np.floor((a + d[:, :, None]) / q) * q, 0, 255)


def _ellipse(a, cx, cy, rx, ry, color, outline=None):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx = (x - cx) / float(rx)
            dy = (y - cy) / float(ry)
            if dx * dx + dy * dy <= 1.0:
                _px(a, x, y, color)
            elif outline and dx * dx + dy * dy <= 1.16:
                _px(a, x, y, outline)


def _sky(a, top, bot, cloud_col, bands):
    """天空：竖向渐变 + 平行云带（GBC 特征）"""
    for y in range(SKY_H):
        t = y / max(1, SKY_H - 1)
        col = tuple(int(top[k] + (bot[k] - top[k]) * t) for k in range(3))
        a[y, :, :] = col
    for cy, th, alpha in bands:
        for x in range(0, W):
            off = int(3 * math.sin(x / 55.0 + cy * 0.7))
            for i in range(th):
                yy = cy + off + i
                if 0 <= yy < SKY_H:
                    a[yy, x] = tuple(int(v * (1 - alpha) + cloud_col[k] * alpha)
                                     for k, v in enumerate(a[yy, x]))


def _ground_tiles(a, base, period=8, contrast=0.10):
    """地面横向 tile 条纹（GBC 特征，对比度很淡）+ 上下半区明暗分区"""
    mid = SKY_H + GND_H // 2
    for y in range(SKY_H, BOX_Y):
        t = ((y - SKY_H) % period) / float(period)
        shade = 1.0 if t < 0.5 else (1.0 - contrast)
        f = 0.94 if y < mid else 1.0
        a[y, :, :] = tuple(int(c * shade * f) for c in base)


SCENES = [
    ("frlg_grass", (188, 220, 244), (216, 236, 248), (255, 255, 255),
     [(20, 3, .55), (34, 3, .38), (58, 2, .28)], (216, 240, 216), "tuft"),

    ("frlg_route", (196, 224, 244), (226, 240, 248), (255, 255, 255),
     [(18, 3, .5), (40, 2, .32)], (228, 224, 168), "path"),

    ("frlg_forest", (172, 212, 200), (204, 232, 216), (240, 252, 240),
     [(22, 3, .42), (48, 2, .26)], (156, 204, 152), "tree"),

    ("frlg_cave", (72, 80, 100), (108, 112, 136), (168, 172, 192),
     [(16, 2, .3), (40, 2, .22)], (124, 116, 132), "crystal"),

    ("frlg_grotto", (40, 64, 80), (68, 100, 116), (104, 140, 152),
     [(18, 2, .28)], (68, 100, 112), "stalactite"),

    ("frlg_cavern", (56, 56, 72), (92, 92, 112), (136, 136, 156),
     [(24, 2, .3)], (108, 100, 108), "geode"),

    ("frlg_water", (128, 190, 240), (180, 222, 248), (240, 250, 255),
     [(18, 3, .45), (38, 2, .3)], (132, 192, 236), "ripple"),

    ("frlg_beach", (160, 218, 248), (210, 240, 252), (255, 255, 255),
     [(20, 3, .5), (44, 2, .32)], (240, 226, 172), "wave"),

    ("frlg_sand", (212, 234, 248), (240, 246, 252), (255, 255, 255),
     [(24, 3, .45)], (238, 218, 156), "cactus"),

    ("frlg_snow", (196, 214, 240), (230, 238, 250), (255, 255, 255),
     [(18, 3, .5), (40, 2, .3)], (238, 244, 250), "snow"),

    ("frlg_rock", (164, 194, 218), (198, 218, 234), (238, 244, 250),
     [(22, 3, .42)], (172, 158, 138), "rock"),

    ("frlg_lava", (88, 48, 44), (148, 76, 48), (216, 108, 52),
     [(16, 3, .35), (40, 2, .25)], (124, 70, 52), "ember"),

    ("frlg_volcano", (64, 42, 44), (124, 60, 46), (196, 92, 44),
     [(18, 3, .32)], (100, 62, 48), "crack"),

    ("frlg_gym", (208, 218, 238), (234, 238, 246), (255, 255, 255),
     [(20, 3, .45)], (218, 202, 178), "tile"),

    ("frlg_stadium", (156, 198, 240), (198, 224, 248), (255, 255, 255),
     [(18, 3, .48), (42, 2, .3)], (220, 172, 172), "crowd"),

    ("frlg_night", (48, 52, 80), (76, 84, 116), (176, 184, 216),
     [(16, 2, .32), (36, 2, .24)], (76, 88, 104), "moon"),
]


def decor(a, kind, accent, base):
    rng = np.random.RandomState(11)
    dark = tuple(int(c * 0.55) for c in base)

    if kind == "tuft":
        for _ in range(120):
            x = rng.randint(4, W - 4); y = rng.randint(SKY_H + 8, BOX_Y - 4)
            h = rng.randint(3, 7)
            for i in range(h):
                _px(a, x, y - i, dark)
                if i > h * 0.5:
                    _px(a, x - 1, y - i, accent)
    elif kind == "path":
        for _ in range(140):
            x = rng.randint(0, W); y = rng.randint(SKY_H + 4, BOX_Y - 4)
            _px(a, x, y, dark); _px(a, x + 1, y, dark)
    elif kind == "tree":
        for _ in range(14):
            x = rng.randint(16, W - 20); y = rng.randint(SKY_H + 22, BOX_Y - 10)
            _px(a, x, y, (88, 132, 84)); _px(a, x + 1, y, (88, 132, 84))
            for j in range(-10, 11):
                for i in range(-14, 7):
                    if (j / 10.0) ** 2 + ((i + 4) / 14.0) ** 2 < 1:
                        _px(a, x + j, y + i, (116, 172, 112) if (j + i) % 5 else (84, 140, 84))
    elif kind == "crystal":
        for _ in range(26):
            x = rng.randint(8, W - 12); y = rng.randint(SKY_H + 12, BOX_Y - 16)
            h = rng.randint(10, 24); w = rng.randint(4, 9)
            for i in range(h):
                ww = max(1, int(w * (1 - i / float(h))))
                for j in range(-ww, ww + 1):
                    _px(a, x + j, y - i, (216, 216, 236) if (i + j) % 3 else accent)
    elif kind == "stalactite":
        for _ in range(20):
            x = rng.randint(4, W - 6); y = SKY_H + rng.randint(2, 30)
            for i in range(rng.randint(8, 20)):
                for j in range(-(3 - i // 5), (4 - i // 5)):
                    _px(a, x + j, y + i, accent)
    elif kind == "geode":
        for _ in range(24):
            x = rng.randint(8, W - 10); y = rng.randint(SKY_H + 10, BOX_Y - 10)
            for j in range(rng.randint(3, 7)):
                for i in range(rng.randint(3, 7)):
                    _px(a, x + j, y + i, accent)
    elif kind == "ripple":
        for i in range(0, GND_H, 11):
            y = SKY_H + i
            for x in range(0, W, 3):
                off = int(2 * math.sin(x / 24.0 + i * 0.45))
                _px(a, x, y + off, (226, 246, 255))
                _px(a, x + 1, y + off, (226, 246, 255))
    elif kind == "wave":
        for i in range(0, GND_H, 9):
            y = SKY_H + i
            for x in range(0, W, 4):
                off = int(2 * math.sin(x / 16.0 + i * 0.55))
                _px(a, x, y + off, (252, 250, 244))
                _px(a, x + 1, y + off, (252, 250, 244))
    elif kind == "cactus":
        for _ in range(11):
            x = rng.randint(16, W - 16); y = rng.randint(SKY_H + 22, BOX_Y - 10)
            for i in range(rng.randint(10, 22)):
                _px(a, x, y - i, (72, 144, 80))
            for j in range(-5, 0):
                _px(a, x + j, y - 6, (72, 144, 80))
            for j in range(0, 6):
                _px(a, x + j, y - 10, (72, 144, 80))
    elif kind == "snow":
        for _ in range(140):
            x = rng.randint(0, W); y = rng.randint(SKY_H + 4, BOX_Y - 4)
            _px(a, x, y, (252, 253, 255))
    elif kind == "rock":
        for _ in range(34):
            x = rng.randint(4, W - 16); y = rng.randint(SKY_H + 10, BOX_Y - 10)
            w = rng.randint(7, 16); h = rng.randint(5, 10)
            for j in range(w):
                for i in range(h):
                    if (j - w / 2.0) ** 2 + (i - h / 2.0) ** 2 < (w / 2.0) ** 2:
                        _px(a, x + j, y + i, accent if (j + i) % 4 else (192, 180, 160))
    elif kind == "ember":
        for _ in range(60):
            x = rng.randint(0, W); y = rng.randint(SKY_H + 8, BOX_Y - 4)
            _px(a, x, y, accent); _px(a, x, y - 1, (250, 184, 76))
    elif kind == "crack":
        for _ in range(16):
            x = rng.randint(0, W); y = SKY_H + rng.randint(12, GND_H - 12)
            for i in range(rng.randint(14, 34)):
                _px(a, x, y + i, accent)
                x += rng.randint(-1, 1)
    elif kind == "tile":
        for i in range(0, GND_H, 22):
            y = SKY_H + i
            for x in range(0, W, 22):
                _px(a, x, y, accent); _px(a, x + 21, y, accent)
                _px(a, x, y + 21, accent)
    elif kind == "crowd":
        for row in range(5):
            y = SKY_H + 24 + row * 13
            for x in range(0, W, 10):
                col = [(200, 152, 152), (172, 180, 208), (208, 188, 144), (160, 196, 172)][(x // 10 + row) % 4]
                _px(a, x, y, col); _px(a, x + 1, y, col)
                _px(a, x, y - 1, col); _px(a, x, y - 2, col)
    elif kind == "moon":
        for _ in range(50):
            x = rng.randint(0, W); y = rng.randint(4, SKY_H - 8)
            _px(a, x, y, (236, 240, 252))
        for j in range(-10, 11):
            for i in range(-10, 11):
                if j * j + i * i < 100:
                    _px(a, W - 66 + j, 24 + i, (252, 252, 236))


def make_scene(name, sky_top, sky_bot, cloud, bands, gnd, dk):
    a = np.zeros((H, W, 3), dtype=np.float32)

    _sky(a, sky_top, sky_bot, cloud, bands)
    _ground_tiles(a, gnd)

    # 地面与天空交界轮廓带
    for x in range(W):
        _px(a, x, SKY_H, tuple(int(c * 0.55) for c in gnd))
        _px(a, x, SKY_H + 1, tuple(int(c * 0.74) for c in gnd))

    decor(a, dk, tuple(int(c * 0.78) for c in gnd), gnd)

    plat_l = tuple(min(255, int(c * 1.10)) for c in gnd)
    plat_d = tuple(int(c * 0.90) for c in gnd)
    edge = tuple(int(c * 0.72) for c in gnd)
    # 对手侧平台（上，偏右）
    _ellipse(a, int(W * 0.56), SKY_H + 68, 150, 25, plat_d, outline=edge)
    # 玩家侧平台（下，偏左）
    _ellipse(a, int(W * 0.42), SKY_H + 134, 168, 29, plat_l, outline=edge)

    # 底部信息框（米黄面板 + 蓝色顶边）
    a[BOX_Y:, :, :] = (247, 247, 213)
    for x in range(W):
        _px(a, x, BOX_Y, (88, 88, 152))
    bx = int(W * 0.615)
    for y in range(BOX_Y + 1, H):
        _px(a, bx, y, (176, 176, 140))

    arr = _dither(a)
    out = Image.fromarray(arr.astype(np.uint8))
    path = os.path.join(OUT, name + ".png")
    out.save(path, optimize=True)
    return path


if __name__ == "__main__":
    for name, st, sb, cl, bd, g, dk in SCENES:
        p = make_scene(name, st, sb, cl, bd, g, dk)
        print(f"{os.path.basename(p):26s} {os.path.getsize(p) // 1024:4d} KB")
    print("done")
