"use client";

import { absoluteUrl } from "@/lib/site";
import { copyText } from "@/lib/toast";

/**
 * 공유하기. 휴대폰에서는 기본 공유창(카카오톡·문자 등)이 열리고,
 * 공유창이 없는 브라우저에서는 링크를 복사한다. 미리보기 그림은 각 페이지의 OG 이미지가 뜬다.
 */
export function Share({ title, path, label = "공유하기" }: { title: string; path: string; label?: string }) {
  const url = absoluteUrl(path);
  const q = encodeURIComponent;
  const copy = () => copyText(url, "링크를 복사했어요");
  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url });
    } catch (e) {
      if ((e as Error).name !== "AbortError") await copy();
    }
  };

  return (
    <div className="share">
      <button type="button" className="share-main" onClick={share}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>
        {label}
      </button>
      <button type="button" onClick={copy}>링크 복사</button>
      <a href={`https://share.naver.com/web/shareView?url=${q(url)}&title=${q(title)}`} target="_blank" rel="noopener">네이버</a>
      <a href={`https://band.us/plugin/share?body=${q(`${title}\n${url}`)}&route=${q(url)}`} target="_blank" rel="noopener">밴드</a>
    </div>
  );
}
