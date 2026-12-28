/**
 * 배포한 뒤 실행: pnpm indexnow
 * 사이트맵의 모든 주소를 네이버와 Bing 에 바로 알린다 (IndexNow). 구글은 서치콘솔에서 사이트맵을 제출한다.
 */
const KEY = "11b2ee600959d3f05a30318347a31c1a";
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://jjindong.com").replace(/\/$/, "");
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error("사이트맵에서 주소를 찾지 못했습니다.");
const body = JSON.stringify({ host: new URL(site).host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList });
for (const api of ["https://searchadvisor.naver.com/indexnow", "https://www.bing.com/indexnow"]) {
  const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body });
  console.log(new URL(api).host, r.status, r.ok ? `${urlList.length}개 주소 전달` : await r.text());
}
