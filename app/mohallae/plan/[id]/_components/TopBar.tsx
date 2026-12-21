import Link from "next/link";
import styles from "../plan.module.css";
import { draftCopy } from "../copy";
import type { Lang } from "../../../content";
import Wordmark from "../../../_components/Wordmark";

/**
 * 위 막대 (시안 ③). 왼쪽 글자 로고, 오른쪽 EN | 한국어 와 '무료 초안'(샘플이면 '샘플 초안') 표시. 다른 메뉴는 없다.
 * 로고는 새 첫 화면(/mohallae)으로, 언어 단추는 **지금 이 초안 주소**에서 ?lang= 만 바꾼다.
 */
export default function TopBar({
  lang,
  planId,
  isSample = false,
  full = false,
}: {
  lang: Lang;
  planId: string;
  isSample?: boolean;
  /** 유료 전체 일정 화면 (/mohallae/plan/[id]/full) — 언어 단추가 그 주소에 머물고, 오른쪽 표시가 '전체 일정'이 된다 */
  full?: boolean;
}) {
  const here = `/mohallae/plan/${planId}${full ? "/full" : ""}`;
  const item = (code: Lang, label: string) => (
    <Link
      href={`${here}?lang=${code}`}
      hrefLang={code}
      lang={code}
      aria-current={lang === code ? "true" : undefined}
      className={styles.langLink}
    >
      {label}
    </Link>
  );

  return (
    <header className={styles.topbar}>
      <div className={`${styles.wrap} ${styles.topbarInner}`}>
        {/* 로고는 <a> — 첫 화면을 새로 불러와 모션이 처음부터 돈다 (써니 2026-11-14, Hero.tsx 와 같음) */}
        <a
          href={`/mohallae${lang === "en" ? "?lang=en" : ""}`}
          className={styles.wordmark}
          aria-label={draftCopy.home[lang]}
        >
          <Wordmark label={null} className={styles.wordmarkSvg} />
        </a>
        <div className={styles.topbarRight}>
          <span className={styles.lang} role="group" aria-label={draftCopy.langLabel[lang]}>
            {item("en", "EN")}
            <span aria-hidden="true" className={styles.langBar} />
            {item("ko", "한국어")}
          </span>
          <p className={styles.freeDraft}>{(full ? draftCopy.fullPlanLabel : isSample ? draftCopy.sampleDraft : draftCopy.freeDraft)[lang]}</p>
        </div>
      </div>
    </header>
  );
}
