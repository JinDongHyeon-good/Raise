"""글꼴을 사이트에 실제로 나오는 글자만 남긴 작은 파일(src/fonts/*-core.woff2)로 만든다.
첫 화면에서 글씨체가 늦게 바뀌어 깜빡이는 것을 막는다. 빠진 글자는 원본 파일이 채우므로 문구를 바꿔도 깨지지 않는다.
문구를 많이 바꿨으면 build 뒤에 다시 돌린다: uv run --with fonttools --with brotli python scripts/subset-fonts.py
"""
import re
import tempfile
from pathlib import Path
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "src/fonts"

files = [p for p in (ROOT / "src").rglob("*") if p.suffix in {".ts", ".tsx", ".json", ".css"}] + list((ROOT / ".next/server/app").rglob("*.html"))
used = {ord(c) for p in files for c in p.read_text("utf-8", "ignore")} | set(range(0x20, 0x7F))


# 손글씨는 문구 목록에만 쓴다
pages = "".join(p.read_text("utf-8", "ignore") for p in (ROOT / ".next/server/app").rglob("*.html"))
handwritten = {ord(c) for ul in re.findall(r'<ul class="phrases">.*?</ul>', pages, re.S) for c in re.sub(r"<[^>]+>", "", ul)} | set(range(0x20, 0x7F))


def make(src, out, used=used):
    font = TTFont(src)
    keep = used & set(font.getBestCmap())
    opt = subset.Options(flavor="woff2", layout_features=["*"], hinting=False)
    s = subset.Subsetter(opt)
    s.populate(unicodes=keep)
    s.subset(font)
    subset.save_font(font, str(out), opt)
    print(f"{out.name}: {len(keep)}자, {out.stat().st_size // 1024}KB (원본 {Path(src).stat().st_size // 1024}KB)")


def pen():
    """손글씨(Nanum Pen Script, OFL)는 next/font 가 build 때 받아 둔 조각들을 합친 뒤 줄인다."""
    css = "".join(p.read_text() for p in (ROOT / ".next/static/css").glob("*.css"))
    parts = sorted({m for face in re.findall(r"@font-face\{[^}]*Nanum Pen Script[^}]*\}", css) for m in re.findall(r"media/([\w-]+\.woff2)", face)})
    with tempfile.TemporaryDirectory() as tmp:
        ttfs = []
        for i, name in enumerate(parts):
            f = TTFont(ROOT / ".next/static/media" / name)
            if not used & set(f.getBestCmap()):
                continue
            f.flavor = None
            for tag in ("GSUB", "GPOS", "GDEF", "vhea", "vmtx"):
                if tag in f:
                    del f[tag]
            f.save(f"{tmp}/{i}.ttf")
            ttfs.append(f"{tmp}/{i}.ttf")
        Merger().merge(ttfs).save(f"{tmp}/pen.ttf")
        make(f"{tmp}/pen.ttf", FONTS / "NanumPen-core.woff2", handwritten)


if __name__ == "__main__":
    for w in ("R", "B", "EB"):
        make(FONTS / f"NanumSquareRound{w}.woff2", FONTS / f"NanumSquareRound{w}-core.woff2")
    pen()
