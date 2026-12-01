"""生成占位精灵图 - 基于宝可梦属性颜色的像素风格占位图"""
from PIL import Image, ImageDraw, ImageFont
import os

# 宝可梦列表: (spriteId, name, primaryType)
pokemon_list = [
    ("001", "妙蛙种子", "Grass"),
    ("037", "六尾", "Fire"),
    ("081", "小磁怪", "Electric"),
    ("007", "杰尼龟", "Water"),
    ("086", "小海狮", "Water"),
    ("029", "尼多兰", "Poison"),
    ("016", "比比鸟", "Normal"),
    ("090", "大舌贝", "Water"),
]

# 属性颜色映射
type_colors = {
    "Normal": "#A8A878",
    "Fire": "#F08030",
    "Water": "#6890F0",
    "Electric": "#F8D030",
    "Grass": "#78C850",
    "Ice": "#98D8D8",
    "Fighting": "#C03028",
    "Poison": "#A040A0",
    "Ground": "#E0C068",
    "Flying": "#A890F0",
    "Psychic": "#F85888",
    "Bug": "#A8B820",
    "Rock": "#B8A038",
    "Ghost": "#705898",
    "Dragon": "#7038F8",
    "Dark": "#705848",
    "Steel": "#B8B8D0",
}

def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def create_placeholder(sprite_id, name, ptype, is_back=False):
    """创建占位精灵图"""
    size = 96
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    color = hex_to_rgb(type_colors.get(ptype, "#888888"))
    lighter = tuple(min(255, c + 40) for c in color)
    darker = tuple(max(0, c - 40) for c in color)
    
    # 画一个简单的圆形/椭圆形作为宝可梦身体
    if is_back:
        # 背面图: 从后方看的视角, 画一个稍大的椭圆
        draw.ellipse([20, 30, 76, 80], fill=color, outline=darker, width=2)
        # 顶部高光
        draw.ellipse([28, 35, 68, 55], fill=lighter)
    else:
        # 正面图: 画一个带眼睛的圆形
        draw.ellipse([15, 20, 81, 86], fill=color, outline=darker, width=2)
        # 高光
        draw.ellipse([25, 28, 55, 48], fill=lighter)
        # 眼睛
        draw.ellipse([30, 45, 42, 57], fill=(255, 255, 255))
        draw.ellipse([54, 45, 66, 57], fill=(255, 255, 255))
        draw.ellipse([33, 48, 39, 54], fill=(0, 0, 0))
        draw.ellipse([57, 48, 63, 54], fill=(0, 0, 0))
        # 嘴巴
        draw.arc([38, 58, 58, 68], 0, 180, fill=darker, width=2)
    
    # 编号标签
    try:
        draw.text((size - 30, size - 14), f"#{sprite_id}", fill=(255, 255, 255, 180))
    except:
        pass
    
    return img

def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    for sprite_id, name, ptype in pokemon_list:
        # 正面图
        img = create_placeholder(sprite_id, name, ptype, is_back=False)
        path = os.path.join(base_dir, "assets", "sprites", "front", f"{sprite_id}.png")
        img.save(path)
        print(f"Created front/{sprite_id}.png ({name})")
        
        # 背面图
        img = create_placeholder(sprite_id, name, ptype, is_back=True)
        path = os.path.join(base_dir, "assets", "sprites", "back", f"{sprite_id}.png")
        img.save(path)
        print(f"Created back/{sprite_id}.png ({name})")

    print("\nAll placeholder sprites generated!")

if __name__ == "__main__":
    main()
