"use client";

import Image from "@/components/img";
import { useRef, useState } from "react";
import imageLoader from "@/lib/image-loader";
import { ReelVideo } from "./reel-video";
import { Slider } from "./slider";

export type ReviewCard = { id: string; from: string; title?: string; text: string; photos: { src: string; alt: string }[]; video?: string };

/** 카드에서 이미 받은 작은 사진. 큰 사진이 올 때까지 밑에 깔아 빈칸이 보이지 않게 한다 */
const small = (src: string) => imageLoader({ src, width: 480 });

/** 리뷰 카드 목록. 누르면 모달에서 사진 전체와 잘리지 않은 글을 크게 보여 준다 */
export function ReviewCards({ title, sub, cards }: { title: string; sub: string; cards: ReviewCard[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<ReviewCard | null>(null);
  const [shot, setShot] = useState(0);
  const open = (c: ReviewCard) => { setCard(c); setShot(0); dialog.current?.showModal(); };
  const close = () => dialog.current?.close();
  const photo = card?.photos[shot];

  return (
    <>
      <Slider title={title} sub={sub} className="reviews">
        {cards.map((c) => (
          <li key={c.id}>
            {(c.video || c.photos[0]) && (
              <div className="review-media">
                {c.video ? <ReelVideo src={c.video} title={c.title ?? c.from} /> : <Image src={c.photos[0].src} alt={c.photos[0].alt} width={480} height={480} sizes="150px" />}
              </div>
            )}
            <div className="review-body">
              <span className="review-from">{c.from}</span>
              {c.title && <h3>{c.title}</h3>}
              <p className={c.title ? undefined : "quote"}>{c.text}</p>
            </div>
            <button type="button" className="review-open" aria-haspopup="dialog" aria-label={`${c.title ?? c.from} 크게 보기`} onClick={() => open(c)} />
          </li>
        ))}
      </Slider>
      <dialog ref={dialog} className="review-modal" aria-label="리뷰 크게 보기" onClose={() => setCard(null)} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {card && (
          <div className={card.video || photo ? "review-sheet" : "review-sheet is-text"}>
            {(card.video || photo) && (
              <div className="review-view">
                {card.video
                  ? <video src={`/video/${card.video}.mp4`} poster={`/video/${card.video}-first.webp`} style={{ backgroundImage: `url(/video/${card.video}-first.webp)` }} controls autoPlay muted loop playsInline aria-label={card.title} />
                  : photo && <Image key={photo.src} src={photo.src} alt={photo.alt} width={960} height={1280} sizes="(max-width: 760px) 100vw, 560px" loading="eager" style={{ backgroundImage: `url("${small(photo.src)}")` }} />}
                {card.photos.length > 1 && (
                  <div className="review-thumbs">
                    {card.photos.map((p, i) => (
                      <button key={p.src} type="button" aria-label={`사진 ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)}><Image src={p.src} alt="" width={240} height={240} sizes="64px" /></button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="review-full">
              <span className="review-from">{card.from}</span>
              {card.title && <h3>{card.title}</h3>}
              <p>{card.text}</p>
            </div>
            <button type="button" className="review-close" onClick={close} aria-label="닫기"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
          </div>
        )}
      </dialog>
    </>
  );
}
