import type { RoutedLocale } from "@/i18n/routing";

/**
 * /videos 아래 코인별 "분석 영상 모아보기" 페이지.
 * 홈의 영상 목록은 브라우저가 불러와 검색엔진에는 비어 보이므로, 이 페이지들은 서버가 목록까지 그려서 내보낸다.
 * 코인마다 설명이 달라야 한다 (이름만 바꾼 페이지는 검색엔진이 중복으로 본다).
 */
export const COIN_VIDEO_SLUGS = ["bitcoin", "ethereum", "xrp", "solana", "bnb", "dogecoin", "cardano", "tron"] as const;
export type CoinVideoSlug = (typeof COIN_VIDEO_SLUGS)[number];

export function isCoinVideoSlug(value: string): value is CoinVideoSlug {
  return (COIN_VIDEO_SLUGS as readonly string[]).includes(value);
}

type Copy = {
  /** 화면·제목에 쓰는 이름 */
  name: string;
  /**
   * YouTube 검색어에 넣는 이름 (video 메시지의 presetAnalysis 등에 들어간다).
   * 이름이 흔한 낱말이면 다른 영상이 섞여서 "코인"·티커를 붙인다. 비트코인·이더리움은 홈과 같은 검색어라 캐시를 함께 쓴다.
   */
  searchName: string;
  metaTitle: string;
  description: string;
  lead: string;
  /** 이 코인 분석 영상을 볼 때 확인할 것 */
  points: Array<{ title: string; body: string }>;
  faq: Array<{ q: string; a: string }>;
  keywords: string[];
};

export type CoinVideoPage = Copy & { slug: CoinVideoSlug; ticker: string };

const TICKERS: Record<CoinVideoSlug, string> = {
  bitcoin: "BTC",
  ethereum: "ETH",
  xrp: "XRP",
  solana: "SOL",
  bnb: "BNB",
  dogecoin: "DOGE",
  cardano: "ADA",
  tron: "TRX",
};

const KO: Record<CoinVideoSlug, Copy> = {
  bitcoin: {
    name: "비트코인",
    searchName: "비트코인",
    metaTitle: "비트코인 분석 영상 모아보기 – 최신 전망·차트분석 유튜브",
    description:
      "여러 유튜버의 비트코인(BTC) 분석 영상을 최신순으로 모았습니다. 상승·하락 전망과 차트분석을 한 화면에서 비교하고, 긴 영상은 AI 요약으로 핵심만 확인하세요.",
    lead: "비트코인 전망은 같은 날에도 채널마다 정반대로 갈립니다. 여러 유튜버의 최신 비트코인 분석을 한곳에서 나란히 비교해 보세요.",
    points: [
      { title: "어느 봉을 기준으로 말하는지", body: "15분봉 단타 관점과 주봉 사이클 관점은 같은 차트에서도 결론이 다릅니다. 영상이 단기인지 장기인지부터 확인하세요." },
      { title: "현물 ETF 자금 흐름", body: "2024년 1월 미국 현물 ETF 승인 이후 순유입·순유출이 자주 근거로 쓰입니다. 하루치인지 몇 주 추세인지 구분해서 들으세요." },
      { title: "반감기와 도미넌스", body: "약 4년마다 채굴 보상이 절반이 되고, 최근 반감기는 2024년 4월이었습니다. 과거 사이클이 그대로 반복된다는 보장은 없습니다." },
    ],
    faq: [
      { q: "비트코인 분석 영상은 어떤 순서로 보여 주나요?", a: "기본은 최신순입니다. 필터에서 관련도순·조회수순으로 바꾸거나 업로드 날짜와 영상 길이로 거를 수 있습니다." },
      { q: "유튜버마다 전망이 다르면 어떻게 봐야 하나요?", a: "결론보다 근거를 비교하세요. 기준 시간대, 지지·저항으로 본 가격, 전망이 틀렸다고 판단할 조건을 말하는지 확인하면 차이가 분명해집니다." },
    ],
    keywords: ["비트코인 분석", "비트코인 전망", "비트코인 차트분석", "비트코인 유튜브", "BTC 전망", "비트코인 시황"],
  },
  ethereum: {
    name: "이더리움",
    searchName: "이더리움",
    metaTitle: "이더리움 분석 영상 모아보기 – ETH 최신 전망·차트분석",
    description:
      "이더리움(ETH) 분석 유튜브 영상을 최신순으로 모았습니다. ETH/BTC 비율, 스테이킹, 현물 ETF를 근거로 한 여러 채널의 전망을 비교하고 AI 요약으로 빠르게 확인하세요.",
    lead: "이더리움은 비트코인을 따라 움직이면서도 자체 이슈로 갈라질 때가 있습니다. 여러 채널의 최신 이더리움 분석을 모아 비교해 보세요.",
    points: [
      { title: "ETH/BTC 비율", body: "달러 가격이 올라도 비트코인보다 덜 오르면 상대적으로 약한 것입니다. 분석이 달러 기준인지 비트코인 대비인지 확인하세요." },
      { title: "스테이킹과 공급량", body: "2022년 9월 지분증명으로 바뀐 뒤 예치 물량과 수수료 소각이 공급 논리의 근거로 자주 나옵니다." },
      { title: "레이어2의 영향", body: "거래가 레이어2로 옮겨 가면 사용은 늘어도 메인넷 수수료는 줄 수 있습니다. 같은 사실을 호재로도 악재로도 해석합니다." },
    ],
    faq: [
      { q: "이더리움 영상에 비트코인 영상도 섞여 있는 이유는 뭔가요?", a: "두 코인을 한 영상에서 함께 다루는 채널이 많기 때문입니다. 목록은 '이더리움 분석' YouTube 검색 결과를 바탕으로 합니다." },
      { q: "긴 이더리움 분석 영상을 요약해서 볼 수 있나요?", a: "네. 영상을 누르고 AI 요약을 받으면 핵심 주장과 언급된 가격대를 영상 시각과 함께 보여 줍니다. 로그인이 필요합니다." },
    ],
    keywords: ["이더리움 분석", "이더리움 전망", "이더리움 차트분석", "이더리움 유튜브", "ETH 전망"],
  },
  xrp: {
    name: "리플(XRP)",
    searchName: "리플",
    metaTitle: "리플(XRP) 분석 영상 모아보기 – 최신 전망·차트분석",
    description:
      "리플 XRP 분석 유튜브 영상을 최신순으로 모았습니다. 소송 이후 이슈, ETF, 에스크로 물량, 차트 관점까지 여러 채널의 리플 전망을 비교하고 AI로 요약해 보세요.",
    lead: "리플은 국내 투자자가 많은 만큼 자극적인 제목의 영상도 많습니다. 여러 채널의 최신 XRP 분석을 모아 놓고 근거를 비교해 보세요.",
    points: [
      { title: "리플사와 XRP는 다릅니다", body: "리플은 회사이고 XRP는 코인입니다. 회사의 제휴·특허 소식이 XRP 수요로 이어지는 이유까지 설명하는지 확인하세요." },
      { title: "에스크로 물량", body: "리플사는 묶어 둔 XRP를 매월 풀고 상당량을 다시 묶어 왔습니다. 풀린 전체 수량을 그대로 매도 물량으로 말하면 과장일 수 있습니다." },
      { title: "'긴급'과 초고가 목표", body: "목표 가격에 전체 발행량을 곱한 시가총액을 계산해 보면 현실성을 가늠하기 쉽습니다." },
    ],
    faq: [
      { q: "리플과 XRP는 같은 건가요?", a: "국내에서는 XRP 코인을 흔히 리플이라고 부르지만, 정확히는 리플(Ripple)이 회사 이름이고 XRP가 코인 이름입니다." },
      { q: "리플 분석 영상은 얼마나 자주 바뀌나요?", a: "YouTube 검색 결과를 길어도 12시간 안에는 새로 받아 최신순으로 보여 줍니다. 방금 올라온 영상은 늦게 나타날 수 있습니다." },
    ],
    keywords: ["리플 분석", "리플 전망", "XRP 전망", "리플 차트분석", "리플 유튜브", "리플 코인"],
  },
  solana: {
    name: "솔라나",
    searchName: "솔라나",
    metaTitle: "솔라나 분석 영상 모아보기 – SOL 최신 전망·차트분석",
    description:
      "솔라나(SOL) 분석 유튜브 영상을 최신순으로 모았습니다. 네트워크 사용량, 밈코인 거래, 기관 자금 이슈와 차트분석까지 채널별 솔라나 전망을 비교해 보세요.",
    lead: "솔라나는 오르내림이 커서 며칠만 지나도 분석의 전제가 바뀝니다. 업로드 날짜를 보면서 최신 솔라나 분석부터 확인해 보세요.",
    points: [
      { title: "네트워크 사용량의 내용", body: "거래 건수와 탈중앙화 거래소 거래량이 자주 인용됩니다. 밈코인 유행에 따른 일시적 증가인지 함께 보세요." },
      { title: "안정성 이력", body: "솔라나는 과거 네트워크가 여러 번 멈춘 적이 있습니다. 장기 전망이라면 이 위험을 다루는지도 확인할 만합니다." },
      { title: "비트코인과의 연동", body: "하락장에서는 비트코인보다 크게 빠지는 일이 많습니다. 솔라나 차트만 보고 내린 결론인지 살펴보세요." },
    ],
    faq: [
      { q: "오래된 솔라나 영상은 빼고 볼 수 있나요?", a: "네. 필터의 업로드 날짜에서 오늘·이번 주·이번 달을 고르면 그 기간 영상만 남습니다." },
      { q: "특정 채널의 솔라나 분석만 볼 수 있나요?", a: "영상을 재생한 뒤 채널을 즐겨찾기하면 필터에서 그 채널의 최신 영상만 골라 볼 수 있습니다. 로그인이 필요합니다." },
    ],
    keywords: ["솔라나 분석", "솔라나 전망", "솔라나 차트분석", "솔라나 유튜브", "SOL 전망"],
  },
  bnb: {
    name: "BNB(바이낸스코인)",
    searchName: "BNB 코인",
    metaTitle: "BNB 바이낸스코인 분석 영상 모아보기 – 최신 전망",
    description:
      "BNB(바이낸스코인·비앤비코인) 분석 유튜브 영상을 최신순으로 모았습니다. 소각, BNB 체인, 바이낸스 관련 이슈를 다룬 채널별 전망과 차트분석을 비교해 보세요.",
    lead: "BNB는 바이낸스라는 거래소의 상황과 떼어 놓고 보기 어렵습니다. 코인 차트와 거래소 이슈를 함께 다룬 최신 분석을 모았습니다.",
    points: [
      { title: "정기 소각", body: "BNB는 분기마다 일정량을 소각해 공급을 줄입니다. 이미 예정된 일정이라, 새로운 호재처럼 말하는지 구분해서 들으세요." },
      { title: "거래소 리스크", body: "바이낸스의 규제·보안 뉴스는 BNB 가격에 바로 영향을 줄 수 있습니다. 차트만 다룬 영상이라면 이 부분을 따로 확인하세요." },
      { title: "BNB 체인 활동", body: "수수료로 BNB가 쓰이는 만큼 체인 사용량이 수요의 근거로 제시됩니다." },
    ],
    faq: [
      { q: "비앤비코인과 바이낸스코인은 같은 코인인가요?", a: "네. 예전 이름이 바이낸스코인이고 지금은 BNB로 부릅니다. 국내에서는 비앤비코인이라고도 씁니다." },
      { q: "BNB 영상이 비트코인보다 적은 이유는 뭔가요?", a: "BNB만 다루는 한국어 채널이 적기 때문입니다. 비트코인 모아보기에서 시장 전체 분석을 함께 보면 도움이 됩니다." },
    ],
    keywords: ["BNB 전망", "바이낸스코인 전망", "비앤비코인", "BNB 분석", "바이낸스코인 분석"],
  },
  dogecoin: {
    name: "도지코인",
    searchName: "도지코인",
    metaTitle: "도지코인 분석 영상 모아보기 – DOGE 최신 전망·차트분석",
    description:
      "도지코인(DOGE) 분석 유튜브 영상을 최신순으로 모았습니다. 일론 머스크 이슈부터 지지선·저항선 차트분석까지 여러 채널의 도지코인 전망을 비교해 보세요.",
    lead: "도지코인은 뉴스 한 줄에도 크게 흔들립니다. 분위기만 전하는 영상과 근거를 제시하는 영상을 나란히 놓고 비교해 보세요.",
    points: [
      { title: "발행량에 상한이 없습니다", body: "도지코인은 해마다 약 50억 개가 새로 발행됩니다. 비트코인식 희소성 논리를 그대로 적용한 전망은 걸러 들으세요." },
      { title: "화제성과 추세 구분", body: "유명인의 언급으로 급등한 뒤 되돌린 적이 많습니다. 이미 오른 뒤에 나온 영상인지 업로드 시각을 확인하세요." },
      { title: "밈코인 전체 흐름", body: "다른 밈코인과 함께 움직일 때가 많아, 도지코인만의 이유인지 살펴보면 좋습니다." },
    ],
    faq: [
      { q: "도지코인 1달러 전망은 믿을 만한가요?", a: "특정 가격 도달을 확신할 수 있는 사람은 없습니다. 영상이 필요한 시가총액과 조건을 설명하는지 먼저 확인하세요." },
      { q: "조회수가 많은 도지코인 영상만 볼 수 있나요?", a: "필터에서 정렬을 조회수로 바꾸면 많이 본 영상부터 나옵니다." },
    ],
    keywords: ["도지코인 분석", "도지코인 전망", "도지코인 차트분석", "도지코인 유튜브", "DOGE 전망"],
  },
  cardano: {
    name: "에이다(ADA)",
    searchName: "에이다 코인",
    metaTitle: "에이다(ADA) 코인 분석 영상 모아보기 – 카르다노 최신 전망",
    description:
      "에이다(ADA)·카르다노 분석 유튜브 영상을 최신순으로 모았습니다. 업그레이드 일정, 스테이킹, 지지선·저항선까지 여러 채널의 에이다 코인 전망을 비교해 보세요.",
    lead: "에이다는 개발 일정과 업그레이드 이야기가 많은 코인입니다. 예정된 계획과 이미 적용된 변화를 구분하면서 최신 분석을 살펴보세요.",
    points: [
      { title: "로드맵과 실제 적용", body: "카르다노는 개발 단계를 미리 공개합니다. 영상에서 말하는 업그레이드가 제안인지, 투표 중인지, 적용됐는지 확인하세요." },
      { title: "실제 사용량", body: "기술 설명은 많지만 가격 논리가 되려면 예치 자산이나 거래량 같은 수치가 뒷받침돼야 합니다." },
      { title: "오래된 원화 가격", body: "영상이 언급한 원화 가격은 몇 주만 지나도 지금과 크게 다를 수 있습니다. 업로드 날짜와 현재 시세를 함께 보세요." },
    ],
    faq: [
      { q: "에이다와 카르다노는 어떻게 다른가요?", a: "카르다노(Cardano)는 블록체인 이름이고, 에이다(ADA)는 그 위에서 쓰는 코인 이름입니다." },
      { q: "최신 에이다 분석이 적으면 어떻게 하나요?", a: "검색창에서 '에이다 전망'이나 '카르다노'처럼 검색어를 바꾸면 다른 영상도 찾을 수 있습니다." },
    ],
    keywords: ["에이다 전망", "에이다 코인 분석", "ADA 전망", "카르다노 전망", "에이다 차트분석"],
  },
  tron: {
    name: "트론(TRX)",
    searchName: "트론 코인",
    metaTitle: "트론(TRX) 코인 분석 영상 모아보기 – 최신 전망·차트",
    description:
      "트론(TRX) 코인 분석 유튜브 영상을 최신순으로 모았습니다. 테더 송금 수요, 소각, 저스틴 선 이슈를 다룬 채널별 트론 전망과 차트분석을 비교해 보세요.",
    lead: "트론은 테더(USDT) 송금에 많이 쓰이는 체인이라 다른 알트코인과 논리가 조금 다릅니다. 트론을 다룬 최신 분석을 모았습니다.",
    points: [
      { title: "테더 송금 수요", body: "트론 네트워크의 USDT 규모가 핵심 근거로 자주 나옵니다. 송금량이 TRX 가격으로 이어지는 과정까지 설명하는지 보세요." },
      { title: "수수료 정책", body: "수수료로 쓰인 TRX는 소각되므로, 수수료를 내리면 사용은 늘어도 소각은 줄 수 있습니다." },
      { title: "창업자 관련 뉴스", body: "창업자 저스틴 선의 행보가 가격 이슈가 되곤 합니다. 사실 보도와 추측을 구분해서 들으세요." },
    ],
    faq: [
      { q: "트론 영상은 왜 다른 코인보다 적나요?", a: "트론을 꾸준히 다루는 채널이 많지 않습니다. 그래서 조금 오래된 영상도 함께 보이니 업로드 날짜를 확인해 주세요." },
      { q: "트론 분석 영상도 AI 요약이 되나요?", a: "네. 목록의 영상을 누르면 다른 코인과 똑같이 AI 요약을 받을 수 있습니다. 로그인이 필요합니다." },
    ],
    keywords: ["트론 전망", "트론 코인 분석", "TRX 전망", "트론 차트분석", "트론 코인"],
  },
};

const EN: Record<CoinVideoSlug, Copy> = {
  bitcoin: {
    name: "Bitcoin",
    searchName: "Bitcoin",
    metaTitle: "Bitcoin Analysis Videos – Latest BTC Predictions in One Place",
    description:
      "The latest Bitcoin (BTC) analysis videos from many YouTubers, newest first. Compare bullish and bearish calls side by side and get AI summaries of the long ones.",
    lead: "On any given day, channels disagree about where Bitcoin goes next. See the latest BTC analysis from many YouTubers together and compare their reasoning.",
    points: [
      { title: "Which timeframe is it?", body: "A 15-minute scalp and a weekly cycle view can read the same chart in opposite ways. Check whether the video is short or long term first." },
      { title: "Spot ETF flows", body: "Since US spot ETFs were approved in January 2024, inflows and outflows are a common argument. One day of flows is not a multi-week trend." },
      { title: "Halving and dominance", body: "Mining rewards halve roughly every four years, most recently in April 2024. Past cycles are no guarantee of the next one." },
    ],
    faq: [
      { q: "How are the Bitcoin videos sorted?", a: "Newest first by default. Use Filters to sort by relevance or views, or to narrow by upload date and length." },
      { q: "What should I do when YouTubers disagree?", a: "Compare the reasoning, not the headline: the timeframe, the support and resistance levels used, and what would prove the call wrong." },
    ],
    keywords: ["bitcoin analysis", "bitcoin prediction", "BTC price analysis", "bitcoin youtube", "bitcoin chart analysis"],
  },
  ethereum: {
    name: "Ethereum",
    searchName: "Ethereum",
    metaTitle: "Ethereum Analysis Videos – Latest ETH Price Predictions",
    description:
      "The latest Ethereum (ETH) analysis videos from many YouTube channels, newest first. Compare views on ETH/BTC, staking and ETFs, with AI summaries for long videos.",
    lead: "Ethereum often follows Bitcoin, until its own story takes over. Browse the latest ETH analysis from many channels and compare the arguments.",
    points: [
      { title: "The ETH/BTC ratio", body: "ETH can rise in dollars and still lag Bitcoin. Check whether a video is measuring against the dollar or against BTC." },
      { title: "Staking and supply", body: "Since the move to proof of stake in September 2022, staked ETH and fee burning are standard supply arguments." },
      { title: "Layer 2 effects", body: "Activity moving to layer 2s can grow usage while shrinking mainnet fees. The same fact gets used by bulls and bears." },
    ],
    faq: [
      { q: "Why do some videos also cover Bitcoin?", a: "Many channels cover both coins in one video. This list is based on YouTube results for “Ethereum analysis”." },
      { q: "Can I get a summary of a long Ethereum video?", a: "Yes. Open a video and request an AI summary to see key claims and price levels with timestamps. Sign-in is required." },
    ],
    keywords: ["ethereum analysis", "ethereum price prediction", "ETH analysis", "ethereum youtube", "ethereum chart analysis"],
  },
  xrp: {
    name: "XRP",
    searchName: "XRP",
    metaTitle: "XRP Analysis Videos – Latest Ripple Price Predictions",
    description:
      "The latest XRP analysis videos from many YouTubers, newest first. Compare takes on Ripple news, ETFs, escrow and the chart, and summarize long videos with AI.",
    lead: "XRP attracts loyal holders and loud thumbnails in equal measure. Line up the latest XRP videos and compare what each one actually bases its call on.",
    points: [
      { title: "Ripple is not XRP", body: "Ripple is a company; XRP is the token. Look for an explanation of how company news would create demand for XRP itself." },
      { title: "Escrow releases", body: "Ripple has unlocked XRP monthly and typically re-locked much of it. Treating the full unlock as selling pressure can overstate it." },
      { title: "Extreme price targets", body: "Multiply the target by the token supply. The implied market cap is a quick reality check." },
    ],
    faq: [
      { q: "Are Ripple and XRP the same thing?", a: "No. Ripple is the company and XRP is the cryptocurrency, though people often use the names interchangeably." },
      { q: "How often is the XRP list updated?", a: "YouTube results shown here are at most about 12 hours old, newest first. A video uploaded minutes ago may take a while to appear." },
    ],
    keywords: ["XRP analysis", "XRP price prediction", "ripple analysis", "XRP youtube", "XRP chart analysis"],
  },
  solana: {
    name: "Solana",
    searchName: "Solana",
    metaTitle: "Solana Analysis Videos – Latest SOL Price Predictions",
    description:
      "The latest Solana (SOL) analysis videos from many YouTube channels, newest first. Compare views on network activity, memecoins, institutions and the SOL chart.",
    lead: "Solana moves fast enough that last week's setup may already be gone. Start with the newest SOL analysis and keep an eye on upload dates.",
    points: [
      { title: "What drives the activity", body: "Transaction counts and DEX volume are quoted often. Ask whether a spike is lasting usage or a memecoin wave." },
      { title: "Reliability history", body: "Solana has had several network outages in the past. A long-term thesis should address that risk." },
      { title: "Correlation with Bitcoin", body: "SOL has often fallen harder than BTC in sell-offs. Check whether the call looks at SOL in isolation." },
    ],
    faq: [
      { q: "Can I hide older Solana videos?", a: "Yes. In Filters, set the upload date to today, this week or this month." },
      { q: "Can I follow one channel's Solana analysis?", a: "Play a video and favorite its channel, then pick that channel in Filters. Sign-in is required." },
    ],
    keywords: ["solana analysis", "solana price prediction", "SOL analysis", "solana youtube", "solana chart analysis"],
  },
  bnb: {
    name: "BNB",
    searchName: "BNB coin",
    metaTitle: "BNB Analysis Videos – Latest Binance Coin Predictions",
    description:
      "The latest BNB (Binance Coin) analysis videos from YouTube, newest first. Compare channels on token burns, BNB Chain activity, exchange news and the chart.",
    lead: "BNB is hard to separate from Binance itself. These are the latest videos covering both the chart and the exchange behind it.",
    points: [
      { title: "Scheduled burns", body: "BNB supply is reduced every quarter. Because it is scheduled, be wary of videos that present a burn as a surprise catalyst." },
      { title: "Exchange risk", body: "Regulatory or security news about Binance can hit BNB directly. Chart-only videos may leave this out." },
      { title: "BNB Chain usage", body: "BNB pays for transaction fees on the chain, so activity there is a common demand argument." },
    ],
    faq: [
      { q: "Is Binance Coin the same as BNB?", a: "Yes. Binance Coin is the older name; the token is now simply called BNB." },
      { q: "Why are there fewer BNB videos than Bitcoin videos?", a: "Fewer channels cover BNB regularly. The Bitcoin page is useful for wider market context." },
    ],
    keywords: ["BNB analysis", "BNB price prediction", "binance coin analysis", "BNB youtube"],
  },
  dogecoin: {
    name: "Dogecoin",
    searchName: "Dogecoin",
    metaTitle: "Dogecoin Analysis Videos – Latest DOGE Price Predictions",
    description:
      "The latest Dogecoin (DOGE) analysis videos from many YouTubers, newest first. Compare hype with chart levels and get AI summaries of long videos.",
    lead: "A single headline can move Dogecoin. Put the latest DOGE videos side by side and separate the mood from the evidence.",
    points: [
      { title: "There is no supply cap", body: "About 5 billion new DOGE are issued every year, so Bitcoin-style scarcity arguments do not carry over directly." },
      { title: "Hype versus trend", body: "Celebrity mentions have caused spikes that later faded. Check whether the video came out after the move." },
      { title: "The wider memecoin market", body: "DOGE often moves with other memecoins, so look for reasons specific to Dogecoin." },
    ],
    faq: [
      { q: "Can Dogecoin reach $1?", a: "Nobody can know for certain. Check whether a video explains the market cap and conditions that price would require." },
      { q: "Can I see the most watched Dogecoin videos?", a: "Yes. Change the sort order to views in Filters." },
    ],
    keywords: ["dogecoin analysis", "dogecoin price prediction", "DOGE analysis", "dogecoin youtube"],
  },
  cardano: {
    name: "Cardano (ADA)",
    searchName: "Cardano",
    metaTitle: "Cardano (ADA) Analysis Videos – Latest Price Predictions",
    description:
      "The latest Cardano (ADA) analysis videos from YouTube, newest first. Compare channels on upgrades, staking, on-chain usage and key ADA price levels.",
    lead: "Cardano coverage is full of roadmaps and upgrades. Browse the latest ADA analysis while separating what is planned from what is live.",
    points: [
      { title: "Roadmap versus release", body: "Cardano publishes its plans early. Check whether an upgrade is proposed, being voted on or already live." },
      { title: "Actual usage", body: "Technology alone is not a price argument. Look for figures such as value locked or transaction volume." },
      { title: "Outdated price levels", body: "Levels quoted a few weeks ago may be far from today's price. Compare the upload date with the live chart." },
    ],
    faq: [
      { q: "What is the difference between Cardano and ADA?", a: "Cardano is the blockchain and ADA is the coin used on it." },
      { q: "What if there are few recent ADA videos?", a: "Try another search such as “ADA prediction” in the search box above the list." },
    ],
    keywords: ["cardano analysis", "cardano price prediction", "ADA analysis", "ADA price prediction", "cardano youtube"],
  },
  tron: {
    name: "TRON (TRX)",
    searchName: "TRON TRX",
    metaTitle: "TRON (TRX) Analysis Videos – Latest Price Predictions",
    description:
      "The latest TRON (TRX) analysis videos from YouTube, newest first. Compare channels on USDT transfers, fee burning, Justin Sun news and the TRX chart.",
    lead: "TRON is widely used to move USDT, so its story differs from most altcoins. Here are the latest videos that cover TRX.",
    points: [
      { title: "USDT transfer demand", body: "USDT on TRON is the headline argument. See whether the video explains how transfers turn into demand for TRX." },
      { title: "Fee policy", body: "TRX spent on fees is burned, so lower fees can raise usage while reducing the burn." },
      { title: "Founder headlines", body: "News about founder Justin Sun can move the price. Separate reporting from speculation." },
    ],
    faq: [
      { q: "Why are there fewer TRON videos?", a: "Not many channels follow TRX closely, so some older videos also appear. Check the upload date." },
      { q: "Do AI summaries work for TRON videos?", a: "Yes, the same way as for any other coin. Open a video and request a summary. Sign-in is required." },
    ],
    keywords: ["tron analysis", "TRX price prediction", "TRX analysis", "tron youtube"],
  },
};

export function getCoinVideoPage(slug: CoinVideoSlug, locale: RoutedLocale): CoinVideoPage {
  return { slug, ticker: TICKERS[slug], ...(locale === "en" ? EN : KO)[slug] };
}

export function getCoinVideoPages(locale: RoutedLocale): CoinVideoPage[] {
  return COIN_VIDEO_SLUGS.map((slug) => getCoinVideoPage(slug, locale));
}
