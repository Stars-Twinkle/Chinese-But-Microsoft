"""生成微软中文语言包图标：深蓝底 + 白色「中」+ 右下角 MS 角标（与官方地球图标明显区分）"""
from PIL import Image, ImageDraw, ImageFont
import os

S = 512
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# 竖向渐变背景（圆角）
top, bottom = hex2rgb("#1F6FEB"), hex2rgb("#0B3D91")
grad = Image.new("RGB", (1, S))
for y in range(S):
    t = y / (S - 1)
    grad.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
grad = grad.resize((S, S))

mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=96, fill=255)
img.paste(grad, (0, 0), mask)

# 细高光
hl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ImageDraw.Draw(hl).rounded_rectangle([24, 24, S - 24, S - 24], radius=76, outline=(255, 255, 255, 38), width=6)
img = Image.alpha_composite(img, hl)
d = ImageDraw.Draw(img)

# 主字「中」
font_paths = [
    r"C:\Windows\Fonts\msyhbd.ttc",
    r"C:\Windows\Fonts\msyh.ttc",
    r"C:\Windows\Fonts\simhei.ttf",
]
font = None
for p in font_paths:
    if os.path.exists(p):
        font = ImageFont.truetype(p, 300)
        break
if font is None:
    font = ImageFont.load_default()

text = "中"
bbox = d.textbbox((0, 0), text, font=font)
w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
x = (S - w) / 2 - bbox[0]
y = (S - h) / 2 - bbox[1] - 26
d.text((x, y), text, font=font, fill=(255, 255, 255, 255))

# 右下角 MS 角标
f2 = ImageFont.truetype(font_paths[0] if os.path.exists(font_paths[0]) else font_paths[-1], 92)
badge = "MS"
bb = d.textbbox((0, 0), badge, font=f2)
bw, bh = bb[2] - bb[0], bb[3] - bb[1]
pad = 16
rx, ry = S - 56 - bw, S - 46 - bh
d.rounded_rectangle([rx - pad, ry - pad + 6, rx + bw + pad, ry + bh + pad], radius=18, fill=(255, 255, 255, 240))
d.text((rx - bb[0], ry - bb[1]), badge, font=f2, fill=hex2rgb("#0B3D91") + (255,))

# 一条提示色带，进一步拉开与官方图标的差异
d.rounded_rectangle([0, 0, 34, S], radius=0, fill=hex2rgb("#F2C744") + (255,))
img.putalpha(Image.composite(img.split()[3], Image.new("L", (S, S), 0), mask))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "icon.png")
os.makedirs(os.path.dirname(out), exist_ok=True)
img.resize((256, 256), Image.LANCZOS).save(out.replace(".png", "_256.png"))
img.save(out)
print("saved", out)
