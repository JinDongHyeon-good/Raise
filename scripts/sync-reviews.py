"""스마트스토어 리뷰 JSON 을 슈퍼베이스 melo_reviews 와 melo-reviews 저장소에 넣는다.
사용: python3 scripts/sync-reviews.py 리뷰.json
네이버 가격비교 자료에는 같은 상품을 파는 다른 가게 리뷰가 섞여 오므로 멜로벌룬(MALL) 것만 넣는다.
사진은 얼굴이 드러난 것을 뺀 뒤 PICK 에 적은 것만 올린다. PICK 에 없는 새 리뷰는 글만 들어간다."""
import html, importlib.util, io, json, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageOps

spec = importlib.util.spec_from_file_location("store", Path(__file__).with_name("sync-store.py"))
store = importlib.util.module_from_spec(spec); spec.loader.exec_module(store)
MALL, BUCKET = "ncp_i6y26l_01", "melo-reviews"
# 리뷰 번호: (순서, [(사진 번호, 설명[, 남길 영역 왼·위·오른·아래 비율])])
PICK = {
    4962909809: (10, [(1, "반지 그림과 문구를 적은 투명 레터링풍선을 손에 든 모습"), (2, "예식장에서 아이들이 풍선을 들고 입장하는 뒷모습")]),
    4942930056: (20, [(5, "축 칠순 문구를 적은 금빛 레터링풍선"), (1, "칠순 상차림 옆에 띄운 레터링풍선"), (2, "금색과 아이보리 풍선을 채운 레터링풍선")]),
    4916471950: (30, [(1, "네 살 생일 문구와 핑크 풍선을 채운 레터링풍선"), (2, "핑크 술을 단 네 살 생일 레터링풍선")]),
    4910462911: (40, [(2, "쌍둥이 이름과 첫돌 문구를 적고 핑크 리본을 단 레터링풍선")]),
    4982344686: (50, [(1, "컨페티 반지풍선과 핑크 하트풍선"), (2, "예식장 버진로드에서 띄운 반지풍선")]),
    4914307663: (60, [(1, "첫돌 문구를 적은 마카롱풍선", (.04, .27, .86, .9))]),
    4963604194: (70, [(2, "핑크 다발풍선과 1st Birthday 마카롱풍선"), (1, "야외에 띄운 마카롱풍선과 다발풍선")]),
    4920150818: (80, [(2, "돌상 꽃장식 옆 숫자 1 풍선과 마카롱풍선"), (3, "1st Happy Birthday 문구를 적은 흰 마카롱풍선")]),
    4914272074: (90, [(1, "Happy Birthday 문구와 빨간 리본을 단 흰 마카롱풍선"), (3, "생일 케이크 옆에 띄운 흰 마카롱풍선")]),
    4920153629: (100, [(1, "투명 풍선과 숫자 1 풍선을 띄운 돌잔치 장식"), (3, "크기가 다른 투명 풍선과 흰 마카롱풍선")]),
    4930199918: (110, [(1, "첫돌 문구와 검은 리본을 단 블랙 앤 화이트 레터링풍선")]),
    5035540979: (120, [(1, "생일상 옆에 띄운 캐릭터 스티커 레터링풍선"), (2, "Happy Birthday 스티커를 붙인 레터링풍선")]),
    5103264430: (130, [(1, "Happy Birthday 문구를 적은 펄화이트 코팅풍선")]),
    4936674208: (140, [(1, "하객 감사 문구를 적은 투명 레터링풍선")]),
    4947666912: (150, []),
}


def upload(job):
    no, i, src, box = job
    if not src.startswith("https://phinf.pstatic.net/"):
        sys.exit(f"네이버 리뷰 사진 주소가 아닙니다: {src}")
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(urllib.request.urlopen(src, timeout=60).read()))).convert("RGB")
    if box:
        im = im.crop(tuple(round(v * s) for v, s in zip(box, im.size * 2)))
    for suffix, w in (("-480", 480), ("-960", 960), ("", 1536)):
        out, o = io.BytesIO(), im.copy()
        o.thumbnail((w, w * 2), Image.LANCZOS)
        o.save(out, "WEBP", quality=84, method=6)
        store.call(f"/storage/v1/object/{BUCKET}/{no}/{i}{suffix}.webp", out.getvalue(), **{"Content-Type": "image/webp", "x-upsert": "true", "cache-control": "max-age=604800"})
    return f"{store.URL}/storage/v1/object/public/{BUCKET}/{no}/{i}.webp"


if __name__ == "__main__":
    rows, jobs, others = [], [], 0
    for r in json.loads(Path(sys.argv[1]).read_text()):
        if r["reviewSource"] == "catalog" and r["mallId"] != MALL:
            others += 1
            continue
        no = int(str(r["reviewId"]).split("-")[0])
        order, pick = PICK.get(no, (200, []))
        srcs = r.get("images") or [a["attachUrl"] for a in r.get("reviewAttaches", []) if a["reviewAttachmentType"] == "I"]
        jobs += [(no, p[0], srcs[p[0] - 1], p[2] if len(p) > 2 else None) for p in pick]
        text = html.unescape(re.sub(r"<br\s*/?>", "\n", r["reviewText"]))
        rows.append({"id": no, "product_id": int(r["productId"]), "reviewer": r["reviewerId"], "rating": r["reviewRating"], "content": re.sub(r" *\n *", "\n", text).strip(),
                     "product_option": r.get("buyOption") or r.get("productOptionContent") or "", "written_on": r["reviewDate"][:10], "sort_order": order, "images": [(p[0], p[1]) for p in pick]})
    with ThreadPoolExecutor(6) as ex:
        urls = dict(zip([j[:2] for j in jobs], ex.map(upload, jobs)))
    for row in rows:
        row["images"] = [{"url": urls[row["id"], i], "alt": alt} for i, alt in row["images"]]
    store.call("/rest/v1/melo_reviews?on_conflict=id", json.dumps(rows).encode(), **{"Content-Type": "application/json", "Prefer": "resolution=merge-duplicates"})
    snap = store.call("/rest/v1/melo_reviews?select=id,product_id,reviewer,content,images&is_visible=eq.true&order=sort_order")
    (store.ROOT / "src/content/store-reviews.json").write_text(json.dumps(snap, ensure_ascii=False, indent=1) + "\n")
    print(len(rows), "reviews,", len(jobs), "photos,", others, "from other shops skipped")
