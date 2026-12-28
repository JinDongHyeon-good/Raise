import { STORIES } from "@/content/reviews";
import { getStoreReviews } from "@/lib/store";
import { ReviewCards, type ReviewCard } from "./review-cards";

/** 스마트스토어 리뷰(슈퍼베이스)와 인스타그램 이야기를 세 줄로 보여 준다. 영상을 맨 왼쪽에 모으고, 나머지는 리뷰 두 개마다 이야기 하나를 끼운다 */
export async function ReviewSlider() {
  const cards: ReviewCard[] = (await getStoreReviews()).map((r) => ({ id: String(r.id), from: `스토어 리뷰 · ${r.reviewer}`, text: r.content, photos: r.images.map((x) => ({ src: x.url, alt: x.alt })) }));
  const stories: ReviewCard[] = STORIES.map((s) => ({ id: s.title, from: s.from, title: s.title, text: s.text, video: s.video, photos: s.photo ? [{ src: `/img/${s.photo.src}`, alt: s.photo.alt }] : [] }));
  stories.filter((s) => !s.video).forEach((s, i) => cards.splice(Math.min(i * 3 + 2, cards.length), 0, s));
  return <ReviewCards title="풍선을 받은 그날의 이야기" sub="스토어에 남겨 주신 리뷰와 보내 주신 영상, 실제 주문 이야기를 모았어요." cards={[...stories.filter((s) => s.video), ...cards]} />;
}
