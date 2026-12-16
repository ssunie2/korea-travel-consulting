import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 링크 미리보기 로봇에게는 제목·설명(og 태그)을 <head> 에 처음부터 넣어서 준다.
  // Next.js 기본 목록(node_modules/next/dist/shared/lib/router/utils/html-bots.js)에 카카오가 없어서
  // 기본 목록을 그대로 옮기고 끝에 카카오 둘을 더했다 (써니 2026-12-16 링크 미리보기).
  // 카카오 스크랩 로봇 이름: https://devtalk.kakao.com/t/scrap/33984
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|kakaotalk-scrap|kakaostory-og-reader/i,
  // 첫 화면을 새 디자인(/mohallae)으로 (써니 2026-11-10 "사이트에 디자인을 적용").
  // 옛 첫 화면(app/page.tsx)은 지우지 않고 남겨 둔다 — 되돌릴 때는 이 redirects 만 지우면 된다.
  // permanent: false (307) — 브라우저·검색엔진이 영구로 기억하지 않게. ?lang=en 같은 값은 그대로 따라간다.
  async redirects() {
    return [{ source: "/", destination: "/mohallae", permanent: false }];
  },
};

export default nextConfig;
