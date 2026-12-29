"""풍선을 잡고 날아가는 흰 토끼(public/img/t-*)를 만든다. 토끼(store-assets/bunny, GPT 원본)를 실제 상품 풍선 이미지 아래에 매단다."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "public/img"
WIDTHS = [240, 480, 720, 960]  # resize-images.py 와 같다
# 이름: (토끼, 풍선, 풍선에서 남길 높이 비율, 매듭 x 비율, 풍선 너비, 토끼 높이, 줄 길이)
SETS = {
    "t-heart": ("swing", "d-heart", 0.535, 0.488, 800, 760, 150),
    "t-pearl": ("fly", "d-pearl", 0.515, 0.505, 690, 700, 190),
    "t-haru": ("hang", "b-haru", 1, 0.497, 800, 760, 200),
}


def cut(name):
    """옅게 남은 배경을 지우고 토끼만 남긴다."""
    im = Image.open(ROOT / f"store-assets/bunny/{name}.png").convert("RGBA")
    if name == "hang":  # 화면 오른쪽에 두므로 몸이 상품 카드 반대쪽(바깥)을 향하게 뒤집는다
        im = ImageOps.mirror(im)
    a = im.getchannel("A").point(lambda v: 0 if v < 40 else min(255, (v - 40) * 255 // 205))
    im.putalpha(a)
    return im.crop(a.getbbox())


def save(im, name):
    im.save(IMG / f"{name}-1536.webp", quality=86, alpha_quality=90, method=5)
    for v in WIDTHS:
        w = min(v, im.width)
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(IMG / f"{name}-{v}.webp", quality=78, alpha_quality=80, method=6)
    return f"{name} {im.width}x{im.height}"


def bunny(name, height):
    """줄 위쪽을 잘라 (토끼, 줄이 시작하는 자리)를 돌려준다."""
    im = cut(name)
    a = im.getchannel("A")
    rows = [a.crop((0, y, im.width, y + 1)).point(lambda v: 255 * (v > 60)).getbbox() for y in range(im.height)]
    top = next(y for y, r in enumerate(rows) if r and r[2] - r[0] > 60)  # 귀가 시작하는 줄
    x = (rows[top - 20][0] + rows[top - 20][2]) / 2
    im = im.crop((0, top - 20, im.width, im.height))
    k = height / im.height
    return im.resize((round(im.width * k), height), Image.LANCZOS), x * k


def make(name):
    who, ball, keep, kx, bw, bh, line = SETS[name]
    b = Image.open(IMG / f"{ball}-1536.webp").convert("RGBA")
    b = b.crop((0, 0, b.width, round(b.height * keep)))
    b = b.resize((bw, round(b.height * bw / b.width)), Image.LANCZOS)
    r, rx = bunny(who, bh)
    knot = (kx * bw, b.height - 14 if keep < 1 else b.height * 0.69)
    left = min(0, knot[0] - rx)
    w = round(max(bw, knot[0] - rx + r.width) - left)
    top = round(knot[1] + line)
    out = Image.new("RGBA", (w, top + r.height))
    x = knot[0] - left
    # 줄은 두 배로 그려 줄여서 매끈하게
    big = Image.new("RGBA", (w * 2, out.height * 2))
    ImageDraw.Draw(big).line([(x * 2, knot[1] * 2), (x * 2, (top + 6) * 2)], fill=(222, 218, 217, 255), width=15)
    out.alpha_composite(big.resize(out.size, Image.LANCZOS))
    out.alpha_composite(b, (round(-left), 0))
    out.alpha_composite(r, (round(x - rx), top))
    return save(out.crop(out.getbbox()), name)


def peek():
    """바닥글 채널 버튼 위로 내다보는 토끼. 오른쪽 귀 뒤로 골드 풍선(d-gold)이 겹쳐 보인다."""
    r = cut("peek")
    k = r.width / 1000  # 아래 숫자는 토끼 너비를 1000 으로 본 값
    b = Image.open(IMG / "d-gold-1536.webp").convert("RGBA")
    b = b.resize((round(640 * k), round(b.height * 640 * k / b.width)), Image.LANCZOS).rotate(-9, Image.BICUBIC, expand=True)
    up = round(330 * k)
    x = round(900 * k) - b.width // 2
    out = Image.new("RGBA", (max(r.width, x + b.width), r.height + up))
    out.alpha_composite(b.crop((0, 0, b.width, min(b.height, out.height - round(150 * k)))), (x, 0))  # 리본은 토끼 몸 뒤에서 끝난다
    out.alpha_composite(r, (0, up))
    return save(out.crop(out.getbbox()), "t-peek-gold")


if __name__ == "__main__":
    print("\n".join(map(make, SETS)))
    print(peek())
