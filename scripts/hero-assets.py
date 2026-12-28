"""실제 제작 사진을 레퍼런스로 1섹션 풍선 에셋(투명 배경)을 만든다.
키는 .env.local 의 OPENAI_API_KEY 에서만 읽는다. 사용: python3 scripts/hero-assets.py [이름 ...]"""
import base64, concurrent.futures as cf, io, json, pathlib, re, sys, urllib.error, urllib.request, uuid
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "store-assets" / "hero"
KEEP = (
    "Use the attached photo as the exact product reference. Recreate only this one product as a cut-out on a fully transparent background: {what}. "
    "Keep the same shape, proportions, colours, material, wrinkles, seams, reflections, ribbon and the printed lettering exactly as in the photo, spelled identically. "
    "It must look like a real photograph taken in soft daylight from the left, not a 3D render or illustration. "
    "Whole object visible with a small margin. No background, wall, furniture, props, shadow or watermark."
)
ITEMS = {
    "soyul": ("real-soyul", "the white round lettering balloon with its pink ribbon together with the pink heart, dotted and white balloon bunch, strings visible"),
    "haru": ("real-haru", "the pearly white round balloon with gold lettering and its two thin ribbons"),
    "lotto": ("real-lotto", "the green lotto balloon wrapped in white organza standing in the white round pot"),
    "wedding": ("real-wedding-2", "the clear confetti bubble balloon with the silver ring balloon inside and white ribbon, truly see-through"),
    "heart": ("real-heart", "the matte pink foil heart balloon with black script lettering and its white stick"),
    "one": ("real-one", "only the tall white foil number 1 balloon"),
    "bunch": ("real-bunch", "the bunch of white pearl and clear helium balloons with ribbons"),
    "pastel": ("real-pastel", "the clear bubble balloon filled with pastel balloons and its ribbon"),
    "chilsun": ("real-chilsun", "the clear bubble balloon filled with champagne gold and white balloons and its ribbon"),
}
# 문구 미리보기(/make)에 쓰는 글자 없는 풍선. public/img/c-* 의 원본
BLANK = (
    "Use the attached photo only as the reference for real material, reflections and ribbon. Make a cut-out on a fully transparent background: {what}. "
    "The balloon front is completely blank: remove every letter, number, sticker and logo. Real photograph in soft daylight from the left, not a 3D render. "
    "Whole object visible, horizontally centred, balloon at the top and ribbon below, small margin. No background, props, shadow, text or watermark."
)
ITEMS |= {
    "gender": ("real-haru", "one large round opaque matte black balloon with a pink and light blue tulle ribbon hanging down, with neat thin white handwriting on it spelled exactly \"Boy or Girl?\""),
    "c-macaron": ("real-haru", "one large round pure white pearly balloon with a white satin ribbon bow hanging down"),
    "c-bubble": ("real-pastel", "one large round clear bubble balloon with small pink and white balloons resting only in its lower third, the upper two thirds empty and see-through, white tulle ribbon hanging down"),
    "c-lotto": ("real-lotto", "the green balloon wrapped at the bottom with white organza standing in the white round pot"),
    "c-gender": ("real-haru", "one large round opaque matte black balloon with a pink and light blue tulle ribbon hanging down"),
    "c-set": ("real-soyul", "the white round balloon with its ribbon on the left together with the pink heart, dotted and white balloon bunch on the right, strings visible"),
    "c-heart": ("real-heart", "one matte pure white foil heart balloon with its white stick"),
}


def make(key, name):
    src, what = ITEMS[name]
    prompt = (BLANK if name.startswith("c-") else KEEP if name != "gender" else BLANK.replace("The balloon front is completely blank: remove every letter, number, sticker and logo. ", "Remove the original lettering. ").replace(", text", "")).format(what=what)
    png = io.BytesIO()
    Image.open(ROOT / f"public/img/{src}-1536.webp").convert("RGB").save(png, "PNG")
    b = uuid.uuid4().hex
    fields = dict(model="gpt-image-2.6-sunburst", prompt=prompt, size="1024x1536", quality="high", background="transparent", output_format="png")
    body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
    body += f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="ref.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + png.getvalue() + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request("https://api.openai.com/v1/images/edits", body, {"Authorization": f"Bearer {key}", "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=290))
    except urllib.error.HTTPError as e:
        return f"{name}: {e.code} {e.read().decode()[:200]}"
    (OUT / f"{name}.png").write_bytes(base64.b64decode(data["data"][0]["b64_json"]))
    return f"{name}: ok"


if __name__ == "__main__":
    env = ROOT / ".env.local"
    found = re.search(r"^(?:export )?OPENAI_API_KEY\s*=\s*[\"']?([^\s\"']+)", env.read_text(), re.M) if env.exists() else None
    if not found:
        sys.exit(".env.local 에 OPENAI_API_KEY 가 없습니다.")
    OUT.mkdir(parents=True, exist_ok=True)
    secret = found.group(1)
    with cf.ThreadPoolExecutor(5) as ex:
        for line in ex.map(lambda n: make(secret, n), sys.argv[1:] or [n for n in ITEMS if not (OUT / f"{n}.png").exists()]):
            print(line, flush=True)
