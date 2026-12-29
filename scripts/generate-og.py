"""공유(OG) 이미지 1200x630 생성: pnpm og
사이트와 같은 연핑크에서 아이보리로 번지는 배경. 왼쪽에 제목, 오른쪽에 풍선이나 둥근 사진. 제목 글꼴은 src/fonts 의 나눔스퀘어라운드를 쓴다."""
import importlib, json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
FONTS = {"Regular": "R", "Medium": "R", "SemiBold": "B", "Bold": "EB", "ExtraBold": "EB"}
OUT = ROOT / "public/og"; OUT.mkdir(exist_ok=True)
INK, ROSE = (47, 39, 37), (156, 86, 96)
PINK, IVORY = (248, 221, 218), (252, 243, 228)
# 45도로 번지는 바탕. 32비트로 섞은 뒤 줄여 색 띠가 생기지 않게 한다
RAMP = Image.linear_gradient("L").rotate(90).resize((1800, 1800), Image.BICUBIC).rotate(-24, Image.BICUBIC).crop((300, 585, 1500, 1215))
BG = Image.composite(Image.new("RGB", (1200, 630), IVORY), Image.new("RGB", (1200, 630), PINK), RAMP)
LOGO = ImageOps.contain(Image.open(ROOT / "public/logo.webp").convert("RGBA"), (92, 92), Image.LANCZOS)
font = lambda w, s: ImageFont.truetype(str(ROOT / f"src/fonts/NanumSquareRound{FONTS[w]}.woff"), s)
# 원본에서 풍선이 있는 가로 위치 (0 왼쪽 ~ 1 오른쪽). 적지 않은 사진은 오른쪽에 있다
FOCUS = {"g-arch": 0.8, "g-diy": 0.7, "g-shop": 0.95, "g-gender": 0.48, "g-foil": 0.45, "g-bubble": 0.3, "g-dispose": 0.8, "g-duration": 0.7, "g-room": 0.4, "g-lettering": 0.9, "g-phrase": 0.85, "g-travel": 0.75}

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

def paste(im, layer, x, y, blur=16, shadow=.2):
    """아래로 옅은 그림자를 깔고 얹는다"""
    a = Image.new("L", im.size); a.paste(layer.getchannel("A"), (x + 8, y + 14))
    im.paste((120, 72, 66), (0, 0), a.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * shadow)))
    im.paste(layer, (x, y), layer)

def balloons(im, names):
    n = len(names); cuts = []
    for c in names:
        b = Image.open(ROOT / f"public/img/{c}-1536.webp").convert("RGBA")
        h = {1: 570, 2: 490, 3: 420}[n] * (.88 if c == "b-lotto" and n > 1 else 1)
        k = min(h / b.height, {1: 430, 2: 330, 3: 262}[n] / b.width)
        cuts.append(b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS))
    left, right = {1: (640, 1160), 2: (590, 1170), 3: (540, 1180)}[n]
    gap = min(24, (right - left - sum(b.width for b in cuts)) / max(1, n - 1))
    x = (left + right - sum(b.width for b in cuts) - gap * (n - 1)) / 2
    for i, b in enumerate(cuts):
        paste(im, b, round(x), 604 - b.height - (36 if n > 1 and i % 2 == 0 and names[i] != "b-lotto" else 0) if n > 1 else 315 - b.height // 2)
        x += b.width + gap

def cutout(name, w=0, h=0):
    b = Image.open(ROOT / f"public/img/{name}-1536.webp").convert("RGBA")
    k = w / b.width if w else h / b.height
    return b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS)

def hero(im):
    """대표 이미지: 젠더리빌과 로또는 바닥에 서 있고, 흰 토끼가 축 칠순 풍선을 잡고 떠 있다"""
    sys.path.insert(0, str(ROOT / "scripts"))
    ball = cutout("b-chilsun", w=262)
    rabbit, rx = importlib.import_module("bunny-assets").bunny("hang", 236)
    x, y, top = 478, 22, 364  # 풍선 자리, 토끼 귀가 시작하는 높이
    knot = (x + ball.width * .5, y + ball.height * .665)
    group = Image.new("RGBA", (2400, 1260))
    ImageDraw.Draw(group).line([(knot[0] * 2, knot[1] * 2), (knot[0] * 2, top * 2 + 8)], fill=(214, 206, 203, 255), width=5)
    group = group.resize(im.size, Image.LANCZOS)
    group.alpha_composite(ball, (x, y))
    group.alpha_composite(rabbit, (round(knot[0] - rx), top))
    paste(im, cutout("b-gender-baby", h=430), 676, 172)
    paste(im, cutout("b-lotto", h=378), 942, 226)
    paste(im, group, 0, 0)

def photo(im, name):
    p = Image.open(ROOT / f"public/img/{name}-1536.webp").convert("RGB")
    p = ImageOps.fit(p, (530, 530), Image.LANCZOS, centering=(FOCUS.get(name, .85 if p.width > p.height else .5), .3)).convert("RGBA")
    m = Image.new("L", (1060, 1060)); ImageDraw.Draw(m).rounded_rectangle((0, 0, 1059, 1059), 68, fill=255)
    p.putalpha(m.resize((530, 530), Image.LANCZOS)); paste(im, p, 620, 50)

def make(x):
    im = BG.copy()
    hero(im) if x["key"] == "home" else photo(im, x["image"]) if "image" in x else balloons(im, x["cuts"])
    d = ImageDraw.Draw(im)
    size, wide = (66, 480) if len(x.get("cuts", [])) == 3 else (72, 510)
    while True:
        f = font("ExtraBold", size); lines = wrap(d, x["title"], f, wide)
        if (len(lines) <= 3 and all(d.textlength(l, f) <= wide for l in lines)) or size <= 44: break
        size -= 4
    while "\n" not in x["title"] and len(lines) > 1 and wide > 200:  # 마지막 줄에 한두 글자만 남지 않게 줄 길이를 고른다
        tight = wrap(d, x["title"], f, wide - 10)
        if len(tight) > len(lines) or any(d.textlength(l, f) > wide - 10 for l in tight): break
        lines, wide = tight, wide - 10
    h = int(size * 1.28); y = 315 - (len(lines) * h + 56) // 2
    im.paste(LOGO, (56, 90 - LOGO.height // 2), LOGO); d.text((160, 90), "멜로벌룬", font=font("Bold", 32), fill=INK, anchor="lm")
    if "eye" in x: d.text((62, y - 16), x["eye"], font=font("SemiBold", 32), fill=ROSE); y += 44
    for l in lines: d.text((60, y), l, font=f, fill=INK); y += h
    d.text((62, y + 18), x["sub"], font=font("SemiBold", 32), fill=ROSE)
    d.text((62, 566), "주문 문의 010-3849-4814", font=font("Medium", 25), fill=(104, 92, 89))
    im.save(OUT / f"{x['key']}.jpg", quality=88, optimize=True)
    return x["key"]

with ThreadPoolExecutor(8) as ex:
    print(len(list(ex.map(make, json.load(sys.stdin)))), "images")
