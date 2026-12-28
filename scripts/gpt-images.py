"""서비스 이미지를 GPT Image 2.6 Sunburst 로 만든다. 결과 원본은 store-assets/gpt (커밋하지 않음).
키는 .env.local 의 OPENAI_API_KEY 에서만 읽는다. 사용: python3 scripts/gpt-images.py [이름 ...]"""
import base64, concurrent.futures as cf, io, json, pathlib, re, sys, urllib.error, urllib.request, uuid
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF, OUT = ROOT / "store-assets/hero", ROOT / "store-assets/gpt"
STYLE = (
    " Real editorial photograph shot on a full-frame DSLR with a 50mm lens, true colours, natural light behaviour and shadows, honest material textures, lovely but not over-styled. "
    "Follow the colour palette described above strictly; do not default to pink or beige. Not a 3D render, not an illustration, no plastic sheen. No people, no logos, no watermark."
)
SET = (
    " Contemporary 2026 brand campaign still life for a trendy Seoul balloon studio: one seamless solid-colour paper backdrop and floor, crisp large-softbox flash with one clean soft-edged shadow, fresh clear colours, "
    "only the few props named above in simple modern shapes, precise composition with generous negative space, the balloon is the hero. Photographed for real on medium format, sharp, honest materials. "
    "No curtains, no window light, no leaf shadows, no wood panelling, no vintage or rustic objects, no lace. Not a 3D render, no plastic sheen. No people, no logos, no watermark."
)
NOTEXT = " Absolutely no letters or numbers anywhere."


def ball(kind, text):
    return f" The balloon has the same real material, reflections, thickness and ribbon as the balloon in the attached reference photo ({kind}), but with new lettering. The only text in the whole image is on this balloon, in neat thin handwriting, spelled exactly: \"{text}\". The whole balloon is inside the frame."


W, T = "1536x1024", "1024x1536"
JOBS = {
    # 행사. 요즘 브랜드 화보처럼 장면마다 다른 단색 세트에서 찍는다
    "birthday": (["pastel"], W, "Clear lemon yellow set. A small round white cream cake with one candle and three cherries on a glossy white cylinder, one large clear bubble balloon filled with tomato red, orange and sky blue small balloons." + ball("clear bubble balloon", "생일 축하해")),
    "baby100": (["haru"], W, "Fresh pistachio green set. A white cube plinth with a neat stack of white rice cakes and a pair of tiny white knitted baby shoes, one large pearly white balloon." + ball("pearly white balloon", "백일 축하해")),
    "dol": (["haru"], W, "Bright coral orange set. White cylinders of different heights holding small round rice cakes in red, yellow, green and white, a white thread skein and one small wooden gavel, one large pearly white balloon." + ball("pearly white balloon", "첫 돌 축하해")),
    "hwangap": (["chilsun"], W, "Rich cherry red set. A glossy red cube with a modern bouquet of white anthuriums and one white envelope, one large clear bubble balloon filled with gold and white balloons." + ball("clear bubble balloon with gold balloons", "환갑을 축하합니다")),
    "chilsun": (["chilsun"], W, "Deep cobalt blue set. A smooth white modern moon jar with a single magnolia branch on a cobalt plinth, one large clear bubble balloon filled with champagne gold and pearl balloons." + ball("clear bubble balloon with gold balloons", "칠순을 축하드립니다")),
    "pregnancy": (["haru"], W, "Soft mint set. An open white square box with a pair of tiny mint baby socks and a blank white instant photo print, one large pearly white balloon." + ball("pearly white balloon", "할머니 되신 걸 축하드려요")),
    "anniversary": (["heart"], W, "Tone-on-tone vivid red set. Two clear coupe glasses with sparkling wine on a red cylinder and a single red tulip, one large glossy red foil heart balloon with white lettering." + ball("foil heart balloon", "우리 1주년")),
    "pet": (["pastel"], W, "Clear sky blue set. A happy small white West Highland terrier wearing a small orange party hat sitting next to a tiny dog cake on a white cylinder, one large clear bubble balloon filled with orange, white and blue balloons." + ball("clear bubble balloon", "생일 축하해")),
    "wedding": (["wedding"], W, "Pure white on white set with crisp shadows. Three white cylinders of different heights with white calla lilies in a clear glass cylinder, one large clear silver confetti bubble balloon." + ball("clear confetti balloon", "Happy Wedding Day")),
    "flowergirl": (["heart"], W, "Calm warm ivory set. A small white woven flower basket full of white rose petals and one pair of tiny white satin children's shoes on a low ivory plinth, a few petals on the floor, one matte pearl white foil heart balloon on a white stick with black lettering." + ball("foil heart balloon on a white stick", "신부 입장!")),
    "proposal": (["wedding"], W, "Midnight navy set with a warm round spotlight on the backdrop. A single modern bouquet of red roses and a small open white ring box on a navy cube, five slim lit candles, one large clear silver confetti bubble balloon." + ball("clear confetti balloon", "나랑 결혼해 줄래?")),
    "bridal": (["heart"], W, "Fresh lilac set. Two champagne coupes and a small stack of white macarons on a lilac cylinder, a short white tulle veil floating beside it, one large matte white foil heart balloon." + ball("foil heart balloon", "Bride to be")),
    "retirement": (["haru"], W, "Clean teal set. A modern black leather tote briefcase, one fountain pen and a bouquet of orange and white tulips on a teal cube, one large pearly white balloon." + ball("pearly white balloon", "그동안 고생 많으셨습니다")),
    "graduation": (["haru"], W, "Fresh grass green set. A black mortarboard cap tilted on a white cube, a rolled diploma with a yellow ribbon and a bouquet of yellow tulips, one large pearly white balloon." + ball("pearly white balloon", "졸업 축하해")),
    "opening": (["haru"], W, "Warm tangerine set. A white modern counter block with one takeaway coffee cup, a croissant on a steel tray and a small green plant in a white pot, one large pearly white balloon with a green ribbon." + ball("pearly white balloon", "개업 축하드려요")),
    "gender": ([], W, "Set split exactly in half vertically: clear pink on the left, clear sky blue on the right. One large opaque matte black helium balloon with a pink and light blue ribbon floats in the centre over the split line, a tidy bunch of pink balloons stands on the left and a tidy bunch of sky blue balloons on the right. The only text in the image is thin white handwriting on the black balloon, spelled exactly: \"Boy or Girl?\". The whole balloon is inside the frame."),
    "money": ([], W, "Emerald green set. A clear bubble balloon standing in a white round box with a red ribbon; inside the balloon are neatly rolled plain pale green paper slips with no printing at all and gold confetti; beside it three red carnations in a clear glass cylinder." + NOTEXT),
    "kids": (["heart"], W, "Bright white set. Five foil heart balloons on thin white sticks in red, yellow, green, blue and orange fanned out from a yellow cylinder, a few large simple wooden blocks in primary colours; same foil material as the attached heart balloon but blank." + NOTEXT),
    "custom": (["haru"], W, "Clear sky blue set. One large pearly white balloon with a completely blank front floating in the centre with a white satin ribbon, one small yellow balloon at the lower right." + NOTEXT),
    # 가이드
    "g-diy": ([], W, "Top-down view of a balloon craft table on a light blue painted wooden surface filled edge to edge with neatly arranged supplies: uninflated balloons in yellow, coral, mint and white, a hand pump, ribbon spool, scissors, clear tape and a few small inflated balloons." + NOTEXT),
    "g-lettering": (["haru"], W, "Close-up of a craft desk in light oak and white: a sheet of black vinyl stickers with simple hearts and flowing strokes, tweezers, transfer tape, green cutting mat, and a blank pearly white balloon." + NOTEXT),
    "g-bubble": (["pastel"], W, "A clear empty bubble balloon being prepared on a white marble table with small mint, lemon and coral balloons, gold confetti, a hand pump and ribbon, cool bright studio light." + NOTEXT),
    "g-arch": ([], W, "An organic half-arch balloon garland of mixed sizes in terracotta, mustard, cream and olive green on a white brick wall above a small round wooden table with dried flowers." + NOTEXT),
    "g-foil": (["heart"], W, "Foil balloons on a pale grey concrete table: one red heart and one gold star, half inflated, with a thin paper straw at the valve and a small hand pump, hard sunlight and crisp shadows." + NOTEXT),
    "g-gender": (["haru"], W, "A baby shower table before a fresh white wall with green plants: one large blank pearly white balloon standing between a bunch of coral pink balloons and a bunch of clear sky blue balloons, tiny baby socks." + NOTEXT),
    "g-room": ([], W, "A living room corner with a mustard sofa and a teal wall simply decorated for a birthday: a plain white paper garland, small balloon clusters in white, yellow and teal at both ends, a round table with a small cake." + NOTEXT),
    "g-duration": ([], W, "A calm Scandinavian living room with light grey wall, blue sofa and wooden floor, three helium balloons in red, yellow and blue at clearly different heights: one touching the ceiling, one in mid air, one low near the floor, ribbons hanging down." + NOTEXT),
    "g-shop": ([], W, "A small tidy balloon studio with white shelves and warm wood workbench, grey helium cylinder, colourful rainbow row of ribbon rolls, and finished multicolour balloon bunches wrapped in large clear bags ready for pickup." + NOTEXT),
    "g-phrase": (["haru"], W, "A desk by a rainy window in soft grey blue light: blank white cards, a black brush pen, a cup of coffee, a small green plant and one large blank pearly white balloon beside it." + NOTEXT),
    "g-travel": (["haru"], W, "A blank pearly white balloon tied to the handle of a bright yellow suitcase near a large airport window with blue sky and a blurred plane." + NOTEXT),
    "g-dispose": ([], W, "Deflated colourful latex and foil balloons neatly folded in a brown kraft paper bag on a light wooden floor, scissors and ribbon beside it, green plant in the back." + NOTEXT),
}


# 섹션 배경. 가로형은 데스크톱, 이름 뒤에 -m 이 붙은 세로형은 휴대폰에서 쓴다. 글과 사진이 얹히므로 가운데를 비운다
BACK = (
    " Real interior and still-life photograph for a calm, luxurious Korean celebration brand, medium format, natural materials with visible fine texture, soft daylight, gentle long shadows, low contrast, airy and refined. "
    "It is used as a website background with text and photos on top, so the whole middle stays open, quiet and evenly lit, and every object sits only at the outer edges, partly cropped by the frame and slightly out of focus. "
    "Muted palette only: ivory, champagne, warm greige, soft sage. No pink, no bright colours, no gold glitter. No balloons, no people, no text, no logos, no watermark."
)
SCENES = {
    "bg-hall": "An elegant sunlit salon with ivory limewashed plaster walls, a tall soft arched opening, sheer linen curtains moving at the far left edge, pale limestone floor along the bottom, one large stone urn with airy white blossom branches at the far right edge, clear morning light and faint window shadows across the wall.",
    "bg-occasion": "A long celebration table seen from the front against a warm ivory plaster wall: only at the lower corners white ranunculus and eucalyptus in low stone bowls, slim ivory candles and folded linen, with delicate leaf shadows falling on the upper wall.",
    "bg-product": "Champagne silk satin drapery hanging in broad soft folds as a photo-studio backdrop, with rounded travertine plinths and steps at the lower left and lower right edges.",
    "bg-work": "A quiet balloon maker's atelier: pale oak shelves at the far left and right edges with spools of ivory, champagne and sage satin ribbon, folded tissue paper and scissors, and a large bare off-white plaster wall in between.",
    "bg-review": "Top-down view of washed pale sage-grey linen cloth with soft creases, white garden roses and an opened blank cream envelope at the upper right corner, a loose ivory satin ribbon trailing at the lower left corner.",
    "bg-phrase": "Top-down view of overlapping sheets of handmade ivory cotton paper with deckled edges in soft raking light, a black calligraphy brush pen and a small ink dish at the right edge, a few dried white flowers at the left edge.",
    "bg-order": "An ivory entrance hall with a pale stone console: at the lower right edge a stack of plain cream gift boxes tied with champagne satin ribbon, at the left edge a tall vase of olive branches, soft light from an open door over a greige plaster wall.",
    "bg-faq": "A bright reading corner: floor-length sheer white curtains glowing with daylight, the edge of a cream boucle armchair at the lower right and a small round stone side table with a cup at the lower left, warm white wall.",
    "bg-contact": "Deep forest green velvet curtains in heavy vertical folds filling the whole frame, a warm soft pool of light in the centre fading to dark green at the edges, dark green marble ledge along the bottom edge with a few white calla lilies at the far corners. Here the palette is deep forest green instead of ivory, and the picture is dark and moody.",
}
for n, p in SCENES.items():
    JOBS[n] = ([], W, p)
    JOBS[f"{n}-m"] = ([], T, p + " Tall vertical composition for a phone screen, objects only near the top and bottom corners.")

# 풍선 누끼 뒤에 까는 작은 촬영 세트. 풍선이 가운데에 놓인다
SETTING = (
    " Empty studio product-photography set, vertical, straight-on view, seen slightly out of focus. One low round plinth centred at the very bottom, everything above it is open empty backdrop with a soft gradient of light and a gentle shadow. "
    "Tone on tone, calm and luxurious, real materials. No balloons, no objects on the plinth, no people, no text, no watermark."
)
TILES = {
    "t-ivory": "Ivory limewashed plaster wall with a shallow arched niche and an ivory stone plinth, faint leaf shadow at the upper right.",
    "t-champagne": "Champagne beige silk drapery in soft vertical folds and a travertine plinth.",
    "t-greige": "Warm greige plaster wall with diagonal window light and a greige limestone plinth.",
    "t-sage": "Muted pale sage linen curtain in soft folds and a pale sage painted plinth, olive leaf shadow at the upper left.",
    "t-stone": "Light grey-white fluted stone wall and a white marble plinth, cool clear daylight.",
    "t-green": "Deep forest green velvet drapery with a warm spotlight and a dark green marble plinth.",
}
JOBS |= {n: ([], T, p) for n, p in TILES.items()}

SETS = "flowergirl birthday baby100 dol hwangap chilsun pregnancy anniversary pet wedding proposal bridal retirement graduation opening gender money kids custom".split()


def secret():
    env = ROOT / ".env.local"
    m = re.search(r"^(?:export )?OPENAI_API_KEY\s*=\s*[\"']?([^\s\"']+)", env.read_text(), re.M) if env.exists() else None
    return m.group(1) if m else sys.exit(".env.local 에 OPENAI_API_KEY 가 없습니다.")


def make(key, name):
    refs, size, prompt = JOBS[name]
    fields = dict(model="gpt-image-2.6-sunburst", prompt=prompt + (BACK if name.startswith("bg-") else SETTING if name in TILES else SET if name in SETS else STYLE), size=size, quality="high")
    if refs:
        b = uuid.uuid4().hex
        body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
        for r in refs:
            png, im = io.BytesIO(), Image.open(REF / f"{r}.png").convert("RGBA")
            base = Image.new("RGB", im.size, "#f4e9e4"); base.paste(im, (0, 0), im); base.save(png, "PNG")
            body += f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{r}.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + png.getvalue() + b"\r\n"
        url, body, kind = "edits", body + f"--{b}--\r\n".encode(), f"multipart/form-data; boundary={b}"
    else:
        url, body, kind = "generations", json.dumps(fields).encode(), "application/json"
    req = urllib.request.Request(f"https://api.openai.com/v1/images/{url}", body, {"Authorization": f"Bearer {key}", "Content-Type": kind})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=290))
    except urllib.error.HTTPError as e:
        return f"{name}: {e.code} {e.read().decode()[:200]}"
    except OSError as e:
        return f"{name}: {e}"
    (OUT / f"{name}.png").write_bytes(base64.b64decode(data["data"][0]["b64_json"]))
    return f"{name}: ok"


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    key, names = secret(), sys.argv[1:] or [n for n in JOBS if not (OUT / f"{n}.png").exists()]
    with cf.ThreadPoolExecutor(12) as ex:
        for f in cf.as_completed([ex.submit(make, key, n) for n in names]):
            print(f.result(), flush=True)
