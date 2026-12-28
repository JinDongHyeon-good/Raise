import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://xkgrclhvjettrtfysqxe.supabase.co",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // public/img 에 미리 만들어 둔 240~1536px webp 를 그대로 쓴다 (서버 변환 없음)
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 720, 960, 1536],
    imageSizes: [240],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // 이미지와 영상은 일주일 동안 다시 받지 않는다. 바꿀 때는 파일 이름도 바꾸는 편이 빠르게 반영된다
      { source: "/:dir(img|decor|video|og|detail)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
  async redirects() {
    // 예전 영어 주소로 들어온 사람은 한국어 첫 화면으로 보낸다
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/make", destination: "/phrases", permanent: true }, // 없앤 문구 미리보기
    ];
  },
};

export default nextConfig;
