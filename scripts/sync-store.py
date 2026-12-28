"""스마트스토어 상품 JSON 을 슈퍼베이스 melo_products 와 melo-products 저장소에 넣는다.
사용: python3 scripts/sync-store.py 상품.json
사진은 촬영 정보(위치 등)를 지운 webp 세 크기(<번호>-480·-960·원본)로 올린다. 이미 있는 상품은 가격·재고·리뷰·사진만 바꾸고,
사이트용 이름·설명·순서는 대시보드에서 고친 값을 지킨다. 키는 .env.local 에서만 읽는다."""
import io, json, re, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ENV = dict(re.findall(r"^(?:export )?(\w+)\s*=\s*[\"']?([^\s\"']+)", (ROOT / ".env.local").read_text(), re.M))
URL, KEY = ENV["NEXT_PUBLIC_SUPABASE_URL"].rstrip("/"), ENV["SUPABASE_SECRET_KEY"]
BUCKET = "melo-products"
# 번호: (사이트 이름, 한 줄 설명, 순서, 대표 사진 번호, 사진 설명). 스토어 이름과 사진이 다른 상품은 사진에 맞춰 부른다
SITE = {
    13031174615: ("레터링풍선", "투명한 풍선 안에 작은 풍선을 채우고 문구를 적는 기본 상품", 10, 4, "부모님 생신 문구를 적은 파스텔 레터링풍선"),
    13095801597: ("마카롱풍선", "부드러운 색을 입힌 불투명 풍선에 문구만 단정하게", 20, 3, "Haru's 1st Birthday 문구를 금색으로 적은 흰 마카롱풍선"),
    13059951606: ("웨딩 반지풍선", "반지 모양 풍선을 넣은 투명 풍선, 프로포즈와 웨딩 촬영용", 30, 1, "반지 풍선을 넣고 Happy Wedding Day 문구를 적은 투명 풍선"),
    13615948370: ("젠더리빌 풍선", "성별을 발표하는 날 터뜨리는 화분형 검은 풍선", 40, 1, "아들일까요 딸일까요 문구를 적은 화분형 검은 젠더리빌 풍선"),
    13027199065: ("로또풍선", "화분에 담긴 초록 풍선에 특별한 날짜를 당첨 번호처럼", 50, 1, "생년월일을 로또 번호처럼 적고 흰 화분에 담은 로또풍선"),
    13438172082: ("마카롱 다발풍선 세트", "레터링풍선과 다발풍선 묶음, 서울 픽업과 퀵 전용", 60, 1, "1st Birthday 문구를 적은 풍선과 분홍 물방울무늬 다발풍선 세트"),
    13152484964: ("숫자·다발풍선 세트", "숫자풍선과 투명 다발풍선 묶음, 서울 픽업과 퀵 전용", 70, 1, "흰색 숫자 1 풍선과 투명·흰색 다발풍선 세트"),
    13594237454: ("헬륨 코팅풍선", "50일, 100일, 생일 셀프 촬영에 쓰는 30cm 풍선 1개", 80, 1, "파란 리본을 단 흰색 헬륨 코팅풍선"),
    13558615914: ("젤리하트 풍선", "손에 들고 다니기 좋은 작은 하트 호일풍선", 90, 1, "We're getting Married 문구를 적은 핑크 젤리하트 풍선"),
}
# 대표가 아닌 사진의 설명 (번호, 사진 번호)
ALT = {
    (13031174615, 1): "축 칠순과 성함을 붓글씨로 적은 금빛 레터링풍선", (13031174615, 2): "하늘색과 금색 풍선을 채운 화분형 축 칠순 풍선", (13031174615, 3): "흰 상자에 담은 하늘색 축 칠순 풍선", (13031174615, 5): "첫돌 문구를 적은 투명 레터링풍선",
    (13095801597, 1): "검은 리본을 단 Wedding Day 흰 마카롱풍선", (13095801597, 2): "검은 리본을 단 Wedding Day 회색빛 마카롱풍선", (13095801597, 4): "분홍 리본을 단 백일 축하 검은 마카롱풍선", (13095801597, 5): "하늘색 리본을 단 HAPPY 100 DAYS 검은 마카롱풍선", (13095801597, 6): "분홍 리본을 단 1st Birthday 풍선과 하트 다발풍선",
    (13059951606, 2): "거실에 띄운 Happy Wedding Day 반지풍선", (13059951606, 3): "바닷가에서 찍은 Our Wedding Day 반지풍선", (13059951606, 4): "신랑 신부가 함께 든 반지풍선", (13059951606, 5): "바닷가 웨딩 촬영에 쓴 반지풍선", (13059951606, 6): "은색 반지가 비치는 Our Wedding Day 레터링풍선",
    (13615948370, 2): "Boy or Girl 문구를 적은 화분형 검은 젠더리빌 풍선 두 개", (13615948370, 3): "Boy or Girl 문구를 적은 투명 젠더리빌 풍선", (13615948370, 4): "멜로벌룬 로고가 있는 흰 화분",
    (13027199065, 2): "알록달록한 색종이를 넣은 투명 로또풍선", (13027199065, 3): "생년월일을 번호로 적은 초록 로또풍선",
    (13438172082, 2): "1st Birthday 풍선과 축 칠순 풍선", (13438172082, 3): "분홍 하트와 물방울무늬 다발풍선",
    (13152484964, 2): "펄 화이트와 투명 풍선을 묶은 다발풍선", (13152484964, 3): "하늘색 리본을 단 숫자 1 풍선", (13152484964, 4): "돌상 옆에 세운 숫자 1 풍선과 레터링풍선",
    (13594237454, 2): "Wedding Day 문구 풍선과 흰 코팅풍선", (13594237454, 3): "하늘색 리본을 단 흰 코팅풍선 묶음", (13594237454, 4): "벽 앞에 띄운 흰 코팅풍선 묶음",
    (13558615914, 2): "환갑 축하 문구를 적은 검은 젤리하트 풍선",
}


def call(path, data=None, **headers):
    req = urllib.request.Request(f"{URL}{path}", data, {"apikey": KEY, "Authorization": f"Bearer {KEY}", "User-Agent": "melo-sync", **headers})
    try:
        body = urllib.request.urlopen(req, timeout=60).read()
        return json.loads(body) if body else None
    except urllib.error.HTTPError as e:
        sys.exit(f"{path}: {e.code} {e.read().decode()[:300]}")


def upload(job):
    no, i, src = job
    if not src.startswith("https://shop-phinf.pstatic.net/"):
        sys.exit(f"스토어 이미지 주소가 아닙니다: {src}")
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(urllib.request.urlopen(src, timeout=60).read()))).convert("RGB")
    for suffix, w in (("-480", 480), ("-960", 960), ("", 1536)):
        out, o = io.BytesIO(), im.copy()
        o.thumbnail((w, w * 2), Image.LANCZOS)
        o.save(out, "WEBP", quality=84, method=6)
        call(f"/storage/v1/object/{BUCKET}/{no}/{i}{suffix}.webp", out.getvalue(), **{"Content-Type": "image/webp", "x-upsert": "true", "cache-control": "max-age=604800"})
    return f"{URL}/storage/v1/object/public/{BUCKET}/{no}/{i}.webp"


if __name__ == "__main__":
    items = json.loads(Path(sys.argv[1]).read_text())
    known = {r["id"] for r in call("/rest/v1/melo_products?select=id")}
    ids = [int(p["productPageUrl"].rsplit("/", 1)[1]) for p in items]
    jobs = [(no, i + 1, x["imageUrl"]) for no, p in zip(ids, items) for i, x in enumerate(p["images"])]
    with ThreadPoolExecutor(6) as ex:
        urls = dict(zip([j[:2] for j in jobs], ex.map(upload, jobs)))
    for rank, (no, p) in enumerate(zip(ids, items)):
        name, short, order, cover, alt = SITE.get(no, (p["productName"], "", 200 + rank, 1, p["productName"]))
        n = sorted(range(1, len(p["images"]) + 1), key=lambda i: i != cover)
        row = {"id": no, "store_name": p["productName"], "list_price": p["salePrice"], "price": p["discountedSalePrice"], "category": p["categoryPath"],
               "images": [{"url": urls[no, i], "alt": alt if i == cover else ALT.get((no, i), f"{name} 제작 사진 {i}")} for i in n], "review_count": p["totalReviewCount"],
               "review_score": p["averageReviewScore"] if p["totalReviewCount"] else None, "stock_quantity": p["stockQuantity"], "naver_mid": p["nvMid"], "synced_at": p["scrapedAt"]}
        if no in known:
            q = urllib.request.Request(f"{URL}/rest/v1/melo_products?id=eq.{no}", json.dumps(row).encode(), {"apikey": KEY, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}, method="PATCH")
            urllib.request.urlopen(q, timeout=60)
        else:
            call("/rest/v1/melo_products", json.dumps(row | {"name": name, "short": short, "sort_order": order}).encode(), **{"Content-Type": "application/json"})
    snap = call("/rest/v1/melo_products?select=id,name,short,list_price,price,images&is_visible=eq.true&order=sort_order")
    (ROOT / "src/content/store-products.json").write_text(json.dumps(snap, ensure_ascii=False, indent=1) + "\n")
    print(len(items), "products,", len(jobs), "photos")
