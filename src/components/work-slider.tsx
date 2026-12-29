import Image from "@/components/img";
import { getStoreProducts } from "@/lib/store";
import { Slider } from "./slider";

/** 화분만 크게 찍었거나, 옆 풍선이 잘려 나왔거나, 거의 같은 사진은 뺀다 */
const SKIP = ["13615948370/4", "13438172082/2", "13438172082/3", "13594237454/4"];

/** 스토어 상품 상세 사진을 상품이 번갈아 나오게 섞는다. 바로 위 상품 목록에 나온 대표 사진은 뒤로 보낸다 */
export async function WorkSlider() {
  const store = await getStoreProducts();
  const shots = store.map((p) => p.images.filter((x) => !SKIP.some((s) => x.url.endsWith(`/${s}.webp`))));
  const rounds = Array.from({ length: Math.max(...shots.map((s) => s.length)) }, (_, i) => shots.flatMap((s) => s[i] ?? []));
  const photos = [...rounds.slice(1).flat(), { url: "/img/real-yangmal", alt: "H, B, D를 한 글자씩 적은 검은 풍선과 반려견 생일" }, ...rounds[0]];
  return (
    <Slider title="직접 만들어 보내 드린 풍선" sub="멜로벌룬이 만든 실제 풍선이에요. 옆으로 넘기며 구경해 보세요." className="works">
      {photos.map((x) => <li key={x.url}><Image src={x.url} alt={x.alt} width={960} height={960} sizes="(max-width: 760px) 33vw, 275px" /></li>)}
    </Slider>
  );
}
