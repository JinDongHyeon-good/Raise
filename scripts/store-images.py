"""store-assets/<상품 slug>/* 를 public/detail 의 webp 로 바꾸고 src/content/details.json 을 만든다."""
import json, re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT, WIDTH, SLICE = ROOT / "public/detail", 860, 3000  # 긴 상세 이미지는 잘라서 화면에 가까워질 때 불러온다
products = dict(re.findall(r'slug: "([^"]+)",\n    no: "[^"]*",\n    name: "([^"]+)"', (ROOT / "src/content/products.ts").read_text()))
result = {}
for folder in sorted(p for p in (ROOT / "store-assets").iterdir() if p.is_dir()):
    if folder.name not in products:
        raise SystemExit(f"{folder.name}: products.ts 에 없는 상품입니다. 폴더 이름을 확인해 주세요.")
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f"{folder.name}-*.webp"):
        old.unlink()
    items = []
    for f in sorted(p for p in folder.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}):
        im = Image.open(f).convert("RGB")
        if im.width > WIDTH:
            im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        for top in range(0, im.height, SLICE):
            part = im.crop((0, top, im.width, min(top + SLICE, im.height)))
            n = len(items) + 1
            name = f"{folder.name}-{n:02}.webp"
            part.save(OUT / name, quality=82, method=6)
            items.append({"src": f"/detail/{name}", "w": part.width, "h": part.height, "alt": f"{products[folder.name]} 상세 정보 {n}"})
    if items:
        result[folder.name] = items
(ROOT / "src/content/details.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print({k: len(v) for k, v in result.items()} or "store-assets 에 상품 폴더가 없습니다")
