import "./pretendard.css";
import styles from "./landing.module.css";
import type { Metadata } from "next";
import { langFrom, meta } from "./content";
import { photo } from "./photos";
import Hero from "./_components/Hero";
import Samples from "./_components/Samples";
import { HowItWorks, LandingFooter, Plans } from "./_components/MoreSections";

/**
 * 새 랜딩 — https://korea-travel-consulting.vercel.app/mohallae (이슈 #86)
 *
 * 시안 21-5 '결과 미리보기' + 날짜별 가격 막대 (캔버스 '21 업그레이드', 2026-10-20 써니 결정).
 * 순서: ① 첫 화면(제목 · 결과 미리보기 · 가격 막대) → ② 초안은 이렇게 생겼습니다(샘플 4 + 1일차 예시)
 * → ③ 무료로 보고, 원하는 날만 열어요 → ④ 이용 방법 + 먼저 물어보기 → 꼬리말.
 *
 * 글꼴은 이 화면만 Pretendard(시안 글꼴). 입력 흐름·결과·자주 묻는 것 화면은 아직 이전 글꼴이다.
 * 기존 첫 화면(/)은 그대로 두고 나란히 비교한다.
 */
/**
 * 링크 미리보기 사진 주소의 앞부분. mohallae.com 은 www 로 넘어가므로 처음부터 www 로 적는다 (2026-12-16 도메인 연결).
 * PR 미리보기 배포에서는 그 배포 자신의 주소를 쓴다 — 아니면 미리보기의 카드가 아직 머지 안 된 사진 대신 사이트 사진을 가리킨다 (뮤조 리뷰 2026-12-21).
 * VERCEL_ENV · VERCEL_BRANCH_URL 은 Vercel 이 배포마다 넣어 주는 값이다.
 */
const SITE =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL
    ? new URL(`https://${process.env.VERCEL_BRANCH_URL}`)
    : new URL("https://www.mohallae.com");

/**
 * 탭 제목 · 설명 · 링크 미리보기 카드 — 보는 언어(?lang=)를 따라간다 (써니 2026-12-16).
 * 전에는 바깥 틀의 고정 값이라 영어 화면에서도 한국어 제목이 떴다.
 * 카톡 미리보기 로봇도 <head> 에서 바로 읽도록 next.config.ts 의 htmlLimitedBots 에 넣어 두었다.
 */
export async function generateMetadata({ searchParams }: PageProps<"/mohallae">): Promise<Metadata> {
  const lang = langFrom((await searchParams).lang);
  const card = photo("meta.og", lang);
  return {
    metadataBase: SITE,
    title: meta.title[lang],
    description: meta.description[lang],
    openGraph: {
      type: "website",
      siteName: "mohallae",
      title: meta.title[lang],
      description: meta.description[lang],
      url: lang === "en" ? "/mohallae?lang=en" : "/mohallae",
      locale: lang === "en" ? "en_US" : "ko_KR",
      images: [{ url: card.src.src, width: card.src.width, height: card.src.height, alt: card.alt }],
    },
    // X(트위터)에서도 큰 사진 카드로 (뮤조 리뷰 2026-12-21)
    twitter: {
      card: "summary_large_image",
      title: meta.title[lang],
      description: meta.description[lang],
      images: [{ url: card.src.src, alt: card.alt }],
    },
  };
}

export default async function MohallaePage({ searchParams }: PageProps<"/mohallae">) {
  const lang = langFrom((await searchParams).lang);

  return (
    <div lang={lang} className={`${styles.page} flex-1`}>
      <Hero lang={lang} />
      <main>
        <Samples lang={lang} />
        <Plans lang={lang} />
        <HowItWorks lang={lang} />
      </main>
      <LandingFooter lang={lang} />
    </div>
  );
}
