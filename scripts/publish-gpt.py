"""store-assets 의 GPT 원본을 public/img/<이름>-1536.webp 로 옮긴다. 이어서 pnpm images 로 작은 크기를 만든다."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "public/img"
LIGHTEN = {"bg-hero": 0.3, "s-sky": 0.6, "s-silk": 0.55, "s-wall": 0.3}


def scene(f):
    im = Image.open(f).convert("RGB")
    if f.stem in ("bg-hero", "bg-contact", "s-silk"):  # 보랏빛을 덜어 사이트 분홍과 맞춘다
        r, g, b = im.split()
        im = Image.merge("RGB", (r, g, b.point(lambda v: round(v * .968))))
    if f.stem in LIGHTEN:  # 글자가 또렷하도록 흰색을 섞는다
        im = Image.blend(im, Image.new("RGB", im.size, "white"), LIGHTEN[f.stem])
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
        im, name = im.crop(a.point(lambda v: 255 if v > 40 else 0).getbbox()), f"b-{name}"
    im.save(IMG / f"{name}-1536.webp", quality=86, alpha_quality=90, method=5)
    return f"{name} {im.width}x{im.height}"


if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex:
        a = ex.map(scene, (ROOT / "store-assets/gpt").glob("*.png"))
        print("\n".join(ex.map(cutout, sorted((ROOT / "store-assets/hero").glob("*.png")))), len(list(a)))
