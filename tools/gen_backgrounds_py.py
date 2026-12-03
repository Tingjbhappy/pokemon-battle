"""
程序生成宝可梦风格战斗背景图
生成多种地形：草地、洞穴、沙漠、森林、水域、雪地、火山、夜间、室内、道馆
"""
import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = r"e:\codebuddy_workspace\pokemon-battle\assets\bg"
WIDTH, HEIGHT = 1280, 720

os.makedirs(OUT_DIR, exist_ok=True)
random.seed(42)

def draw_hills(draw, base_y, height, count, color, width=WIDTH):
    points = [(0, base_y + height)]
    for i in range(count + 1):
        x = int(width / count * i)
        y = base_y - height + math.sin(i * 2.3) * height * 0.3
        points.append((x, y))
    points.append((width, base_y + height))
    points.append((width, HEIGHT))
    points.append((0, HEIGHT))
    draw.polygon(points, fill=color)

def draw_battle_platform(draw, cx, cy, top_color, bottom_color):
    # 外圈
    draw.ellipse([cx-300, cy-25, cx+300, cy+55], fill=bottom_color)
    # 内圈
    draw.ellipse([cx-280, cy-35, cx+280, cy+35], fill=top_color)

def draw_cloud(draw, x, y, size, color):
    for dx, dy, s in [(0,0,size), (int(size*0.8),0,int(size*0.7)), (-int(size*0.7),5,int(size*0.6)), (int(size*0.3),-int(size*0.3),int(size*0.5))]:
        draw.ellipse([x+dx-s, y+dy-s, x+dx+s, y+dy+s], fill=color)

def gen_grassland(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 天空渐变
    for y in range(int(HEIGHT*0.6)):
        t = y / (HEIGHT*0.6)
        r = int(94 + (176-94)*t)
        g = int(200 + (224-200)*t)
        b = int(240 + (230-240)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 远山
    if not is_near:
        draw_hills(draw, int(HEIGHT*0.45), 80, 4, (109,184,120))
        draw_hills(draw, int(HEIGHT*0.5), 60, 3, (90,168,106))
    # 地面
    for y in range(int(HEIGHT*0.55), HEIGHT):
        t = (y - HEIGHT*0.55) / (HEIGHT*0.45)
        r = int(126 - (126-74)*t)
        g = int(200 - (200-144)*t)
        b = int(80 - (80-40)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 草纹理
    for _ in range(800):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.55), HEIGHT-1)
        h = random.randint(3,10) if is_near else random.randint(2,6)
        c = (random.randint(60,100), random.randint(140,180), random.randint(40,70))
        draw.rectangle([x, y-h, x+2, y], fill=c)
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (110,160,60), (70,110,35))
    return img

def gen_cave(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        t = y / HEIGHT
        r = int(42 + (58-42)*t)
        g = int(42 + (53-42)*t)
        b = int(58 + (72-58)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 墙壁纹理
    for _ in range(200):
        x = random.randint(0, WIDTH-1)
        y = random.randint(0, HEIGHT-1)
        r = random.randint(10, 30) if is_near else random.randint(8, 15)
        c = (random.randint(50,80), random.randint(45,70), random.randint(60,90))
        draw.ellipse([x-r,y-r,x+r,y+r], fill=c)
    # 钟乳石
    if not is_near:
        for i in range(12):
            x = int(WIDTH/12*i + random.randint(-20,20))
            h = random.randint(30, 110)
            draw.polygon([(x-15,0),(x+15,0),(x,h)], fill=(58,53,72))
    # 地面
    draw.rectangle([0, int(HEIGHT*0.65), WIDTH, HEIGHT], fill=(48,40,56))
    for _ in range(300):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.65), HEIGHT-1)
        c = (random.randint(40,70), random.randint(35,60), random.randint(50,80))
        draw.rectangle([x, y, x+random.randint(3,8), y+2], fill=c)
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (53,40,56), (37,24,40))
    return img

def gen_desert(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 天空
    for y in range(int(HEIGHT*0.5)):
        t = y / (HEIGHT*0.5)
        r = int(244 - (244-255)*t)
        g = int(164 - (164-228)*t)
        b = int(96 - (96-181)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 太阳
    draw.ellipse([int(WIDTH*0.7)-50, int(HEIGHT*0.2)-50, int(WIDTH*0.7)+50, int(HEIGHT*0.2)+50], fill=(255,200,80))
    # 沙丘
    if not is_near:
        draw_hills(draw, int(HEIGHT*0.4), 100, 3, (232,200,120))
        draw_hills(draw, int(HEIGHT*0.5), 60, 2, (212,176,102))
    # 沙地
    for y in range(int(HEIGHT*0.5), HEIGHT):
        t = (y - HEIGHT*0.5) / (HEIGHT*0.5)
        r = int(232 - (232-184)*t)
        g = int(200 - (200-144)*t)
        b = int(120 - (120-64)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 沙粒
    for _ in range(1500):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.5), HEIGHT-1)
        c = (random.randint(200,240), random.randint(160,200), random.randint(80,120))
        draw.point([x,y], fill=c)
        draw.point([x+1,y], fill=c)
    # 仙人掌
    if not is_near:
        for cx, cy in [(int(WIDTH*0.15), int(HEIGHT*0.55)), (int(WIDTH*0.85), int(HEIGHT*0.58))]:
            draw.rectangle([cx-8, cy-80, cx+8, cy], fill=(58,128,48))
            draw.ellipse([cx-8, cy-88, cx+8, cy-72], fill=(58,128,48))
            draw.rectangle([cx-20, cy-50, cx-8, cy-44], fill=(58,128,48))
            draw.rectangle([cx-20, cy-50, cx-14, cy-30], fill=(58,128,48))
            draw.rectangle([cx+8, cy-60, cx+20, cy-54], fill=(58,128,48))
            draw.rectangle([cx+14, cy-60, cx+20, cy-35], fill=(58,128,48))
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (212,168,80), (168,120,48))
    return img

def gen_forest(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 天空
    for y in range(int(HEIGHT*0.4)):
        t = y / (HEIGHT*0.4)
        r = int(74 + (106-74)*t)
        g = int(128 + (144-128)*t)
        b = int(48 + (64-48)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 树干
    if not is_near:
        for i in range(6):
            x = int(WIDTH/6*i + random.randint(-30,30))
            w = random.randint(20, 50)
            draw.rectangle([x-w//2, 0, x+w//2, int(HEIGHT*0.5)], fill=(74,53,32))
    # 树叶覆盖
    draw.rectangle([0, 0, WIDTH, int(HEIGHT*0.15)], fill=(58,96,32))
    for _ in range(100):
        x = random.randint(0, WIDTH-1)
        y = random.randint(0, int(HEIGHT*0.2))
        r = random.randint(15, 35)
        c = (random.randint(50,90), random.randint(100,140), random.randint(30,60))
        draw.ellipse([x-r, y-r, x+r, y+r], fill=c)
    # 地面
    for y in range(int(HEIGHT*0.4), HEIGHT):
        t = (y - HEIGHT*0.4) / (HEIGHT*0.6)
        r = int(58 - (58-26)*t)
        g = int(80 - (80-64)*t)
        b = int(32 - (32-16)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 草/落叶
    for _ in range(500):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.4), HEIGHT-1)
        c = (random.randint(40,100), random.randint(80,120), random.randint(20,50))
        draw.rectangle([x, y, x+3, y+1], fill=c)
    # 光斑
    if not is_near:
        for _ in range(15):
            x = random.randint(0, WIDTH-1)
            y = random.randint(0, int(HEIGHT*0.6))
            r = random.randint(20, 60)
            overlay = Image.new('RGBA', (r*2, r*2), (0,0,0,0))
            od = ImageDraw.Draw(overlay)
            for rr in range(r, 0, -2):
                alpha = int(80 * (1 - rr/r))
                od.ellipse([r-rr, r-rr, r+rr, r+rr], fill=(255,240,180,alpha))
            img.paste(overlay, (x-r, y-r), overlay)
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (42,64,24), (26,40,16))
    return img

def gen_water(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 天空
    for y in range(int(HEIGHT*0.5)):
        t = y / (HEIGHT*0.5)
        r = int(74 + (122-74)*t)
        g = int(144 + (184-144)*t)
        b = int(208 + (224-208)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 云
    for _ in range(8):
        x = random.randint(0, WIDTH)
        y = random.randint(0, int(HEIGHT*0.3))
        draw_cloud(draw, x, y, random.randint(30,70), (255,255,255,153))
    # 远岛
    if not is_near:
        draw_hills(draw, int(HEIGHT*0.45), 40, 2, (90,138,58))
    # 水面
    for y in range(int(HEIGHT*0.5), HEIGHT):
        t = (y - HEIGHT*0.5) / (HEIGHT*0.5)
        r = int(74 - (74-42)*t)
        g = int(144 - (144-80)*t)
        b = int(192 - (192-128)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 水波纹
    for _ in range(100):
        x = random.randint(0, WIDTH-60)
        y = random.randint(int(HEIGHT*0.5), HEIGHT-1)
        w = random.randint(20, 80)
        alpha = random.randint(30, 80)
        draw.arc([x, y-3, x+w, y+3], 0, 180, fill=(255,255,255))
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (58,112,160), (42,80,128))
    return img

def gen_snow(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 天空
    for y in range(int(HEIGHT*0.5)):
        t = y / (HEIGHT*0.5)
        r = int(176 + (208-176)*t)
        g = int(196 + (224-196)*t)
        b = int(216 + (236-216)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 远山
    if not is_near:
        draw_hills(draw, int(HEIGHT*0.4), 100, 3, (160,184,200))
        draw_hills(draw, int(HEIGHT*0.38), 90, 3, (255,255,255))
    # 雪地
    for y in range(int(HEIGHT*0.5), HEIGHT):
        t = (y - HEIGHT*0.5) / (HEIGHT*0.5)
        r = int(240 - (240-200)*t)
        g = int(244 - (244-212)*t)
        b = int(248 - (248-220)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 雪花
    for _ in range(300):
        x = random.randint(0, WIDTH-1)
        y = random.randint(0, HEIGHT-1)
        r = random.randint(1, 3)
        c = (255, 255, 255)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=c)
    # 松树
    if not is_near:
        for cx, cy in [(int(WIDTH*0.1), int(HEIGHT*0.55)), (int(WIDTH*0.9), int(HEIGHT*0.52))]:
            draw.polygon([(cx, cy-100), (cx-30, cy), (cx+30, cy)], fill=(42,64,32))
            draw.polygon([(cx, cy-80), (cx-25, cy-20), (cx+25, cy-20)], fill=(52,74,42))
            # 雪盖
            draw.polygon([(cx, cy-100), (cx-10, cy-85), (cx+10, cy-85)], fill=(220,230,240))
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (224,232,236), (176,196,216))
    return img

def gen_volcano(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        t = y / HEIGHT
        if t < 0.4:
            r = int(74 + (138-74)*(t/0.4))
            g = int(26 + (42-26)*(t/0.4))
            b = int(8 + (16-8)*(t/0.4))
        elif t < 0.6:
            r = int(138 + (200-138)*((t-0.4)/0.2))
            g = int(42 + (32-42)*((t-0.4)/0.2))
            b = int(16 + (8-16)*((t-0.4)/0.2))
        else:
            r = int(200 - (200-58)*((t-0.6)/0.4))
            g = int(32 - (32-24)*((t-0.6)/0.4))
            b = int(8 - (8-8)*((t-0.6)/0.4))
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 火山口
    if not is_near:
        draw.polygon([(0,int(HEIGHT*0.4)),(int(WIDTH*0.3),int(HEIGHT*0.15)),(int(WIDTH*0.5),int(HEIGHT*0.25)),(int(WIDTH*0.7),int(HEIGHT*0.12)),(WIDTH,int(HEIGHT*0.35)),(WIDTH,int(HEIGHT*0.5)),(0,int(HEIGHT*0.5))], fill=(42,16,8))
        draw.polygon([(int(WIDTH*0.28),int(HEIGHT*0.16)),(int(WIDTH*0.32),int(HEIGHT*0.14)),(int(WIDTH*0.35),int(HEIGHT*0.2)),(int(WIDTH*0.26),int(HEIGHT*0.22))], fill=(255,80,0))
    # 地面
    draw.rectangle([0, int(HEIGHT*0.6), WIDTH, HEIGHT], fill=(58,24,16))
    # 岩石
    for _ in range(300):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.6), HEIGHT-1)
        r = random.randint(5, 25)
        c = (random.randint(60,100), random.randint(20,40), random.randint(10,25))
        draw.ellipse([x-r, y-r, x+r, y+r], fill=c)
    # 火花
    for _ in range(50):
        x = random.randint(0, WIDTH-1)
        y = random.randint(0, int(HEIGHT*0.5))
        r = random.randint(1, 3)
        c = (255, random.randint(100,200), 0)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=c)
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (58,24,16), (42,8,8))
    return img

def gen_night(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        t = y / HEIGHT
        r = int(10 + (26-10)*t) if t < 0.5 else int(26 - (26-10)*((t-0.5)/0.5))
        g = int(10 + (26-10)*t) if t < 0.5 else int(26 - (26-8)*((t-0.5)/0.5))
        b = int(42 + (58-42)*t) if t < 0.5 else int(58 - (58-32)*((t-0.5)/0.5))
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 星星
    for _ in range(200):
        x = random.randint(0, WIDTH-1)
        y = random.randint(0, int(HEIGHT*0.6))
        r = random.randint(1, 2)
        c = (255, 255, random.randint(200,255))
        draw.point([x,y], fill=c)
    # 月亮
    mx, my = int(WIDTH*0.75), int(HEIGHT*0.18)
    draw.ellipse([mx-35, my-35, mx+35, my+35], fill=(240,240,200))
    draw.ellipse([mx-43, my-40, mx+27, my+30], fill=(200,200,160))
    # 远树林
    if not is_near:
        for i in range(15):
            x = int(WIDTH/15*i)
            h = random.randint(40, 100)
            draw.polygon([(x, int(HEIGHT*0.55)), (x+25, int(HEIGHT*0.55)-h), (x+50, int(HEIGHT*0.55))], fill=(10,16,24))
    # 地面
    for y in range(int(HEIGHT*0.55), HEIGHT):
        t = (y - HEIGHT*0.55) / (HEIGHT*0.45)
        draw.line([(0,y),(WIDTH,y)], fill=(int(26-26*t+10), int(32-32*t+8), int(40-40*t+16)))
    # 萤火虫
    for _ in range(20):
        x = random.randint(0, WIDTH-1)
        y = random.randint(int(HEIGHT*0.4), int(HEIGHT*0.8))
        r = random.randint(3, 8)
        overlay = Image.new('RGBA', (r*2, r*2), (0,0,0,0))
        od = ImageDraw.Draw(overlay)
        for rr in range(r, 0, -1):
            a = int(200 * (1-rr/r))
            od.ellipse([r-rr, r-rr, r+rr, r+rr], fill=(180,255,100,a))
        img.paste(overlay, (x-r, y-r), overlay)
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (26,32,40), (8,10,16))
    return img

def gen_indoor(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    # 墙
    for y in range(int(HEIGHT*0.6)):
        t = y / (HEIGHT*0.6)
        r = int(200 - (200-168)*t)
        g = int(160 - (160-128)*t)
        b = int(96 - (96-64)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 地板
    for y in range(int(HEIGHT*0.6), HEIGHT):
        t = (y - HEIGHT*0.6) / (HEIGHT*0.4)
        r = int(138 - (138-106)*t)
        g = int(96 - (96-64)*t)
        b = int(48 - (48-32)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 地砖
    for i in range(11):
        x = int(WIDTH/10*i)
        draw.line([(x, int(HEIGHT*0.6)), (int(x+(x-WIDTH/2)*0.3), HEIGHT)], fill=(60,40,20))
    for i in range(1,6):
        y = int(HEIGHT*0.6 + HEIGHT*0.4/5*i)
        draw.line([(0,y),(WIDTH,y)], fill=(60,40,20))
    # 道馆徽章
    if not is_near:
        for i in range(5):
            x = int(WIDTH*(0.15+i*0.175))
            y = int(HEIGHT*0.2)
            draw.ellipse([x-20, y-20, x+20, y+20], fill=(212,168,80), outline=(138,96,48))
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (138,96,48), (90,48,16))
    return img

def gen_gym(is_near):
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        t = y / HEIGHT
        r = int(58 - (58-26)*t)
        g = int(42 - (42-10)*t)
        b = int(74 - (74-42)*t)
        draw.line([(0,y),(WIDTH,y)], fill=(r,g,b))
    # 光圈
    overlay = Image.new('RGBA', (WIDTH, HEIGHT), (0,0,0,0))
    od = ImageDraw.Draw(overlay)
    cx, cy = WIDTH//2, int(HEIGHT*0.6)
    for r in range(int(WIDTH*0.4), 0, -10):
        a = int(60 * (1 - r/(WIDTH*0.4)))
        od.ellipse([cx-r, cy-r//2, cx+r, cy+r//2], fill=(100,80,160,a))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    draw = ImageDraw.Draw(img)
    # 地面
    draw.rectangle([0, int(HEIGHT*0.6), WIDTH, HEIGHT], fill=(26,16,40))
    # 地砖
    for i in range(13):
        x = int(WIDTH/12*i)
        draw.line([(x, int(HEIGHT*0.6)), (int(x+(x-WIDTH/2)*0.2), HEIGHT)], fill=(80,60,120))
    # 柱子
    if not is_near:
        draw.rectangle([int(WIDTH*0.05), 0, int(WIDTH*0.05)+40, int(HEIGHT*0.6)], fill=(42,26,58))
        draw.rectangle([int(WIDTH*0.92), 0, int(WIDTH*0.92)+40, int(HEIGHT*0.6)], fill=(42,26,58))
        draw.rectangle([int(WIDTH*0.05), 0, int(WIDTH*0.05)+10, int(HEIGHT*0.6)], fill=(100,80,140))
        draw.rectangle([int(WIDTH*0.92), 0, int(WIDTH*0.92)+10, int(HEIGHT*0.6)], fill=(100,80,140))
    draw_battle_platform(draw, WIDTH//2, int(HEIGHT*0.78), (42,26,58), (24,10,40))
    return img

generators = {
    'grassland': gen_grassland,
    'cave': gen_cave,
    'desert': gen_desert,
    'forest': gen_forest,
    'water': gen_water,
    'snow': gen_snow,
    'volcano': gen_volcano,
    'night': gen_night,
    'indoor': gen_indoor,
    'gym': gen_gym,
}

print("Generating Pokemon-style battle backgrounds...")
for terrain, gen_func in generators.items():
    for dist in ['far', 'near']:
        random.seed(hash(terrain + dist) & 0xFFFFFFFF)
        img = gen_func(dist == 'near')
        fname = f"{terrain}_pano_{dist}.png"
        fpath = os.path.join(OUT_DIR, fname)
        img.save(fpath)
        print(f"  OK: {fname} ({os.path.getsize(fpath)//1024}KB)")

print(f"\nDone! Generated {len(generators)*2} background images.")
