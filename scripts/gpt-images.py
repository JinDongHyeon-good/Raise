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
PLAIN = " Real photograph, high key, minimal, one continuous surface and nothing else: no window, no furniture, no table, no vase, no props, no people, no watermark."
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
    # 배경
    "bg-hero": ([], W, "Seamless photo studio backdrop in an extremely pale, clear, fresh baby pink that is almost white, brightest in the middle, wall melting smoothly into the floor, perfectly even modern softbox light, completely empty. No leaf shadows, no dusty or salmon tone."),
    "bg-contact": ([], W, "Seamless studio backdrop in an extremely pale clear baby pink, almost white, with three glossy modern balloons partly cropped at the bottom left corner (white, baby pink) and two at the top right corner (sky blue, clear transparent), crisp clean light, the centre two thirds completely empty." + NOTEXT),
    "s-silk": ([], W, "Smooth modern blurred colour gradient, extremely pale: baby pink at the left melting into white and a touch of peach at the right, like light through frosted glass, no shapes, no fabric." + NOTEXT),
    "s-sky": ([], W, "Smooth modern blurred colour gradient, extremely pale: icy sky blue at the top melting into pure white at the bottom, no clouds, no shapes." + NOTEXT),
    "s-wall": ([], W, "Smooth modern blurred colour gradient, extremely pale: warm white with a touch of lemon cream at the top right and a touch of mint at the bottom left, no shapes, no shadows." + NOTEXT),
}


SETS = "birthday baby100 dol hwangap chilsun pregnancy anniversary pet wedding proposal bridal retirement graduation opening gender money kids custom".split()


def secret():
    env = ROOT / ".env.local"
    m = re.search(r"^(?:export )?OPENAI_API_KEY\s*=\s*[\"']?([^\s\"']+)", env.read_text(), re.M) if env.exists() else None
    return m.group(1) if m else sys.exit(".env.local 에 OPENAI_API_KEY 가 없습니다.")


def make(key, name):
    refs, size, prompt = JOBS[name]
    fields = dict(model="gpt-image-2.6-sunburst", prompt=prompt + (PLAIN if name.startswith(("bg-", "s-")) else SET if name in SETS else STYLE), size=size, quality="high")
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
    with cf.ThreadPoolExecutor(8) as ex:
        for f in cf.as_completed([ex.submit(make, key, n) for n in names]):
            print(f.result(), flush=True)
