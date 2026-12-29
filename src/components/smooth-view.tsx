"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** 화면에 처음 들어올 때 한 번만 부드럽게 올라오는 덩어리. 움직임은 globals.css 의 [data-wait] 가 맡는다 */
const ENTER = ".head, .products, .mains, .balloons, .cards, .points, .slides, .marquee, .ways, .sheet, .contact-panel, .prose > section";
/** 안에서 계속 흔들리는 그림이 있는 구역. 화면 밖에서는 [data-rest] 로 쉬게 한다 */
const ZONES = ".hero, .intro, .section, .contact-band, .site-footer";

/** 스크롤이 매끄럽게 보이도록 뒤에서 돕는다. 이 코드가 없어도 내용은 모두 제자리에 보인다 */
export function SmoothView() {
  const path = usePathname();
  useEffect(() => {
    const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
    const load = (img: HTMLImageElement) => { img.loading = "eager"; };
    const undo: (() => void)[] = [];
    const watch = (els: HTMLElement[], margin: string, fn: (e: IntersectionObserverEntry, io: IntersectionObserver) => void) => {
      const io = new IntersectionObserver((list) => list.forEach((e) => fn(e, io)), { rootMargin: margin });
      els.forEach((el) => io.observe(el));
      undo.push(() => io.disconnect());
    };

    // 사진은 화면에 오기 한참 전에 받아 둔다. 브라우저 기본값은 사파리에서 짧고, 옆으로 넘기는 목록에서는 닿아야 받기 시작한다
    const lazy = all('img[loading="lazy"]') as HTMLImageElement[];
    watch(lazy.filter((x) => !x.closest(".slides")), "1600px 0px", (e, io) => { if (e.isIntersecting) { load(e.target as HTMLImageElement); io.unobserve(e.target); } });
    watch(all(".slides"), "2600px 0px", (e, io) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const imgs = [...el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')];
      // 처음에는 두 화면 앞까지만(먼저 보일 것부터), 넘기려는 기색이 보이면 나머지도 받는다
      const left = new Map(imgs.map((x) => [x, x.getBoundingClientRect().left]));
      imgs.filter((x) => left.get(x)! < innerWidth).forEach((x) => { x.fetchPriority = "high"; load(x); });
      imgs.filter((x) => left.get(x)! < innerWidth * 3).forEach(load);
      const rest = () => { imgs.forEach(load); stop(); };
      const from = [el, el.previousElementSibling].filter((x) => x !== null);
      const stop = () => from.forEach((x) => { x.removeEventListener("pointerenter", rest); x.removeEventListener("touchstart", rest); el.removeEventListener("scroll", rest); });
      from.forEach((x) => { x.addEventListener("pointerenter", rest); x.addEventListener("touchstart", rest, { passive: true }); });
      el.addEventListener("scroll", rest, { passive: true });
      undo.push(stop);
    });

    watch(all(ZONES), "200px 0px", (e) => { (e.target as HTMLElement).toggleAttribute("data-rest", !e.isIntersecting); });

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // 이미 보이는 것은 건드리지 않고, 아직 화면 아래에 있는 것만 기다리게 한다
      const wait = all(ENTER).filter((el) => !el.parentElement?.closest(".sheet") && el.getBoundingClientRect().top > innerHeight);
      wait.forEach((el) => el.setAttribute("data-wait", ""));
      // 바닥글까지 단번에 내려왔을 때도 모두 풀리게 바닥글을 끝 표시로 함께 본다
      wait.push(...all(".site-footer"));
      watch(wait, "0px 0px -7% 0px", (e, io) => {
        if (!e.isIntersecting) return;
        // 건너뛰고 내려왔을 때 위로 되돌아가도 다시 움직이지 않게, 앞쪽 것도 함께 푼다
        wait.splice(0, wait.indexOf(e.target as HTMLElement) + 1).forEach((el) => { el.removeAttribute("data-wait"); io.unobserve(el); });
      });
      undo.push(() => wait.forEach((el) => el.removeAttribute("data-wait")));
    }
    return () => undo.forEach((f) => f());
  }, [path]);
  return null;
}
