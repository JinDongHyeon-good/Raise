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
# 스토어 상품 사진(store-assets/store/<상품번호>-<순서>.jpg)으로 만든 것
ITEMS |= {
    "gender": ("store/13615948370-2", "only the LEFT one of the two black balloons, complete, with its black satin bow on top, the lettering (small white Korean line, blue \"Boy?\" with footprints, white \"or\", pink \"Girl?\"), white organza around the base and the white round pot with the small melo logo"),
    "gender-baby": ("store/13615948370-1", "the glossy black round balloon with the white baby face, the white Korean lettering, small pink and blue hearts, the pale blue ribbon bow on top, white organza around the base and the plain white round pot with no logo or print on it"),
    "dol": ("store/13031174615-5", "the clear bubble balloon filled with small white and clear balloons, black Korean lettering, and its long pale ribbon tassel"),
    "eden": ("store/13095801597-5", "the glossy black round balloon with white lettering, two small pale blue ribbon bows and the thin ribbon below"),
    "liz": ("store/13095801597-1", "the pearly white round balloon with black script lettering, two black ribbon bows and the black ribbon below"),
    "coating": ("store/13594237454-1", "the bunch of three pearly white round helium balloons with small pale blue ribbon bows, white strings and the ribbon tied below"),
    "number": ("store/13152484964-1", "the tall white foil number 1 balloon together with the bunch of white pearl and clear balloons on its left, curled ribbons hanging below"),
    "hwangap": ("store/13558615914-2", "the glossy black foil heart balloon with white Korean lettering and its thin black ribbon"),
}
# 글자 없는 풍선 지시문. 배경 장식(d-*)에 쓴다
BLANK = (
    "Use the attached photo only as the reference for real material, reflections and ribbon. Make a cut-out on a fully transparent background: {what}. "
    "The balloon front is completely blank: remove every letter, number, sticker and logo. Real photograph in soft daylight from the left, not a 3D render. "
    "Whole object visible, horizontally centred, balloon at the top and ribbon below, small margin. No background, props, shadow, text or watermark."
)

# 행사 고르기(o-*): 실제 상품 사진의 재질·리본은 그대로 두고 문구만 행사에 맞게 바꾼다
LETTER = (
    "Use the attached photo as the exact product reference. Make a cut-out on a fully transparent background: {what}. "
    "Keep the real product's shape, proportions, material, thickness, reflections, seams and ribbon exactly as photographed. Remove the original lettering and logo. "
    "The only text is neat vinyl lettering on the balloon in the same style and size as the original, spelled exactly: \"{text}\". "
    "It must look like a real photograph taken in soft daylight from the left, not a 3D render or illustration. Whole object visible with a small margin. No background, wall, props, shadow or watermark."
)
TEXTS = {
    "o-birthday": ("real-pastel", "the clear bubble balloon filled with pastel balloons and its ribbon", "생일 축하해"),
    "o-baby100": ("real-haru", "the pearly white round balloon with gold lettering and its two thin ribbons", "백일 축하해"),
    "o-pregnancy": ("real-wedding-2", "the clear bubble balloon with silver confetti and white ribbon, without the ring balloon inside, truly see-through, black lettering", "곧 만나요"),
    "o-anniversary": ("real-heart", "the foil heart balloon and its white stick, in deep wine red foil with white script lettering", "우리 1주년"),
    "o-proposal": ("real-wedding-2", "the clear confetti bubble balloon with the silver ring balloon inside and white ribbon, truly see-through, black lettering", "나랑 결혼해 줄래?"),
    "o-retirement": ("real-chilsun", "the clear bubble balloon filled with champagne gold and white balloons and its ribbon, black lettering", "그동안 고생 많으셨습니다"),
    "o-graduation": ("real-jinwoo", "only the large pearly white round balloon seen straight from the front, neutral pearl white without any green or grey cast, black serif lettering in two lines exactly in the centre of the balloon, with a thin white ribbon", "졸업 축하해"),
    "o-flowergirl": ("real-heart", "the matte foil heart balloon and its white stick, in soft pearl white foil with black script lettering", "신부 입장!"),
    "o-opening": ("real-haru", "the pearly white round balloon with its two ribbons in deep green, deep green lettering", "개업 축하드려요"),
}
ITEMS |= {k: (src, what) for k, (src, what, _) in TEXTS.items()}
ITEMS |= {
    "o-pet": ("real-yangmal", "the three round black balloons with the white letters H, B and D, one letter on each, floating close together as one bunch in that order with thin ribbons gathered below. No dog, no number balloon"),
    "o-kids": ("real-soyul", "a bunch of round latex balloons like the balloon bunch in the photo, with the same latex, dots, shine and strings, but in butter yellow, sky blue, white and soft green, one heart balloon on top in tomato red, no lettering"),
}
# 스크롤할 때 떠다니는 장식(d-*). 글자 없는 실제 상품
ITEMS |= {
    "d-pearl": ("real-bunch", "one single round pearl white helium balloon from the bunch, knot at the bottom and one softly curled thin white ribbon"),
    "d-clear": ("real-bunch", "one single round clear transparent helium balloon from the bunch, truly see-through, knot at the bottom and one softly curled thin white ribbon"),
    "d-gold": ("real-chilsun", "the clear bubble balloon filled with champagne gold and white balloons and its ribbon"),
    "d-confetti": ("real-wedding-2", "the clear bubble balloon with only silver confetti inside, no ring balloon, truly see-through, with its white ribbon"),
    "d-heart": ("real-heart", "one matte pearl white foil heart balloon with a thin white ribbon instead of the stick"),
}


def make(key, name):
    src, what = ITEMS[name]
    prompt = LETTER.format(what=what, text=TEXTS[name][2]) if name in TEXTS else (BLANK if name.startswith("d-") else KEEP).format(what=what)
    png = io.BytesIO()
    Image.open(ROOT / (f"store-assets/{src}.jpg" if src.startswith("store/") else f"public/img/{src}-1536.webp")).convert("RGB").save(png, "PNG")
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
    with cf.ThreadPoolExecutor(9) as ex:
        for line in ex.map(lambda n: make(secret, n), sys.argv[1:] or [n for n in ITEMS if not (OUT / f"{n}.png").exists()]):
            print(line, flush=True)
