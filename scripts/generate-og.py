"""공유(OG) 이미지 1200x630 생성: pnpm og
왼쪽에 제목, 오른쪽에 사진. 제목 글꼴은 node_modules 의 Pretendard 를 쓴다."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import ImageChops, Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "node_modules/pretendard/dist/public/static"
OUT = ROOT / "public/og"; OUT.mkdir(exist_ok=True)
INK, ROSE, BG = (43, 38, 56), (163, 41, 71), (253, 241, 242)
LOGO = Image.open(ROOT / "public/icon-512.png").convert("RGBA").resize((92, 92), Image.LANCZOS)
font = lambda w, s: ImageFont.truetype(str(FONTS / f"Pretendard-{w}.otf"), s)
# 원본에서 풍선이 있는 가로 위치 (0 왼쪽 ~ 1 오른쪽). 적지 않은 사진은 오른쪽에 있다
FOCUS = {"anniversary": 0.81, "baby100": 0.67, "birthday": 0.6, "bridal": 0.66, "chilsun": 0.72, "custom": 0.49, "dol": 0.84, "gender": 0.5, "graduation": 0.55, "hwangap": 0.72, "kids": 0.49, "money": 0.64, "opening": 0.73, "pet": 0.71, "pregnancy": 0.53, "proposal": 0.63, "retirement": 0.5, "wedding": 0.68, "g-arch": 0.8, "g-diy": 0.7, "g-shop": 0.95, "g-gender": 0.48, "g-foil": 0.45, "g-bubble": 0.3, "g-dispose": 0.8, "g-duration": 0.7, "g-room": 0.4, "g-lettering": 0.9, "g-phrase": 0.85, "g-travel": 0.75}

def wrap(draw, text, f, width):
    lines = []
    for part in text.split("\n"):
        cur = ""
        for word in part.split(" "):
            nxt = f"{cur} {word}".strip()
            if cur and draw.textlength(nxt, f) > width: lines.append(cur); cur = word
            else: cur = nxt
        lines.append(cur)
    return lines

def make(x):
    im = Image.new("RGB", (1200, 630), BG)
    photo = Image.open(ROOT / f"public/img/{x['image']}-1536.webp").convert("RGB")
    im.paste(ImageOps.fit(photo, (580, 630), Image.LANCZOS, centering=(FOCUS.get(x["image"], .85 if photo.width > photo.height else .5), .3)), (620, 0))
    d = ImageDraw.Draw(im)
    size = 72
    while True:
        f = font("ExtraBold", size); lines = wrap(d, x["title"], f, 510)
        if (len(lines) <= 3 and all(d.textlength(l, f) <= 510 for l in lines)) or size <= 44: break
        size -= 4
    h = int(size * 1.28); y = 315 - (len(lines) * h + 56) // 2
    im.paste(ImageChops.multiply(im.crop((56, 44, 148, 136)), LOGO.convert("RGB")), (56, 44)); d.text((160, 90), "멜로벌룬", font=font("Bold", 32), fill=INK, anchor="lm")
    for l in lines: d.text((60, y), l, font=f, fill=INK); y += h
    d.text((62, y + 18), x["sub"], font=font("SemiBold", 32), fill=ROSE)
    d.text((62, 566), "주문 문의 010-3849-4814", font=font("Medium", 25), fill=(92, 87, 107))
    im.save(OUT / f"{x['key']}.jpg", quality=86, optimize=True)
    return x["key"]

with ThreadPoolExecutor(8) as ex:
    print(len(list(ex.map(make, json.load(sys.stdin)))), "images")
