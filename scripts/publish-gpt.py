"""store-assets 의 GPT 원본을 public/img/<이름>-1536.webp 로 옮긴다. 이어서 pnpm images 로 작은 크기를 만든다."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "public/img"
LIGHTEN = {"hall": .26, "occasion": .48, "product": .45, "work": .4, "review": .52, "phrase": .4, "order": .5, "faq": .4}
# 카드 뒤 촬영 세트는 globals.css 의 색지 색에 맞춰 색을 누른다
TONE = {"t-ivory": "#f6efe2", "t-champagne": "#f0e2c9", "t-greige": "#e6ddcf", "t-sage": "#dfe4d5", "t-stone": "#efeee8"}


def scene(f):
    im = Image.open(f).convert("RGB")
    if f.stem.startswith("bg-order"):  # 제목이 놓이는 왼쪽에 나뭇잎이 오지 않게 뒤집는다
        im = ImageOps.mirror(im)
    light = LIGHTEN.get(f.stem.removeprefix("bg-").removesuffix("-m"), 0) if f.stem.startswith("bg-") else 0
    if light:  # 글자가 또렷하도록 흰색을 섞는다
        im = Image.blend(im, Image.new("RGB", im.size, "#fffdf8"), light)
    if f.stem in TONE:
        g = ImageOps.autocontrast(im.convert("L"), cutoff=(0, 2)).point(lambda v: round(70 + v * 185 / 255))
        im = Image.blend(im, ImageChops.multiply(Image.merge("RGB", (g, g, g)), Image.new("RGB", im.size, TONE[f.stem])), .8)
    im.save(IMG / f"{f.stem}-1536.webp", quality=84, method=5)


def cutout(f):
    im = Image.open(f).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 0 if v < 10 else v)
    im.putalpha(a)
    name = f.stem
    if name in ("c-macaron", "c-heart"):  # 색을 곱해 쓰는 흰 풍선은 밝고 색기 없는 흰색이어야 색이 맑게 나온다
        g = im.convert("L").point(lambda v: min(255, round(255 * (v / 255 * 1.13) ** .8)))
        im = Image.merge("RGBA", (g, g, g, a))
    if not name.startswith("c-"):  # c-* 는 문구 미리보기용이라 1024x1536 틀을 그대로 둔다
        im, name = im.crop(a.point(lambda v: 255 if v > 40 else 0).getbbox()), name if name[:2] in ("o-", "d-") else f"b-{name}"
    im.save(IMG / f"{name}-1536.webp", quality=86, alpha_quality=90, method=5)
    return f"{name} {im.width}x{im.height}"


if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex:
        a = ex.map(scene, (ROOT / "store-assets/gpt").glob("*.png"))
        print("\n".join(ex.map(cutout, sorted((ROOT / "store-assets/hero").glob("*.png")))), len(list(a)))
