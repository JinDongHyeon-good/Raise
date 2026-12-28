"""public/img/<이름>-1536.webp 에서 작은 화면용 크기를 만든다. 새 사진을 넣은 뒤 pnpm images 로 실행한다."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

DIR = Path(__file__).resolve().parent.parent / "public/img"
WIDTHS = [240, 480, 720, 960]  # src/lib/image-loader.ts 와 같아야 한다

def make(path: Path) -> int:
    name = path.name.removesuffix("-1536.webp")
    im = Image.open(path); im.load()
    total = 0
    for w in WIDTHS:
        ww = min(w, im.width)
        out = DIR / f"{name}-{w}.webp"
        im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS).save(out, quality=78, alpha_quality=80, method=6)
        total += out.stat().st_size
    return total

if __name__ == "__main__":
    files = sorted(DIR.glob("*-1536.webp"))
    with ProcessPoolExecutor(6) as ex:
        print(len(files), "images,", sum(ex.map(make, files)) // 1024, "KB")
