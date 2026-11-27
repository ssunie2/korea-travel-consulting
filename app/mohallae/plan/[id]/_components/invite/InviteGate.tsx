"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../../../content";
import InviteStage from "./InviteStage";
import { EDGE, inviteCopy, type Design, type InviteCard } from "./designs";
import { hahmlet } from "./fonts";

/**
 * 받는 사람 화면: 초대장 링크(?inv=…)로 들어오면 초안 위에 초대장을 먼저 덮는다.
 *
 * - 폰 무대(340×660)를 화면에 꽉 차게 키운다(zoom). 남는 자리는 무대 바탕과 같은 색으로 칠한다.
 * - 초대장의 '초안 펼쳐 보기'나 '초안 바로 보기'를 누르면 초대장이 걷히고 밑에 있던 초안이 보인다.
 * - 초안은 처음부터 밑에 그려져 있다 — 초대장은 덮개일 뿐이라, 화면 낭독기나 검색 봇이 읽는 내용은 그대로다.
 */
export default function InviteGate({
  design,
  lang,
  from,
  card,
}: {
  design: Design;
  lang: Lang;
  from: string | null;
  card: InviteCard;
}) {
  const [state, setState] = useState<"shown" | "leaving" | "gone">("shown");
  // 0 = 아직 화면 크기를 모름(서버 그림). 크기를 잰 뒤에 무대를 보여 준다 — 작은 무대가 커지며 튀지 않게
  const [zoom, setZoom] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // 무대를 화면에 맞춘다. 위아래 여백 조금(넓은 화면에서는 무대가 카드처럼 떠 보이게)
  useEffect(() => {
    function fit() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const roomy = w >= 520;
      const z = Math.min((w - (roomy ? 48 : 0)) / 340, (h - (roomy ? 48 : 0)) / 660);
      setZoom(Math.max(0.5, Math.min(z, roomy ? 1.25 : 2)));
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // 초대장이 덮고 있는 동안 밑의 초안이 스크롤되지 않게
  useEffect(() => {
    if (state === "gone") return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    box.current?.focus({ preventScroll: true });
    return () => {
      html.style.overflow = before;
    };
  }, [state]);

  function close() {
    if (state !== "shown") return;
    setState("leaving");
    window.scrollTo(0, 0);
    window.setTimeout(() => setState("gone"), 520);
  }

  if (state === "gone") return null;

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={inviteCopy.dialog[lang]}
      className={`mhinv gate ${hahmlet.variable}${state === "leaving" ? " leaving" : ""}${zoom ? " fitted" : ""}`}
      style={{ background: EDGE[design] }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div className="gate-fit" style={{ zoom: zoom || 1 }}>
        <InviteStage design={design} lang={lang} from={from} card={card} onOpenDraft={close} />
      </div>
      <button type="button" className={`gate-skip${design === "magpie" ? " on-light" : ""}`} onClick={close}>
        {inviteCopy.skip[lang]}
      </button>
    </div>
  );
}
