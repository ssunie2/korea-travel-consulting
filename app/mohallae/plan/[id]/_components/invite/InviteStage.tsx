"use client";
/* eslint-disable @next/next/no-img-element -- 겹겹이 쌓아 움직이는 장식 그림이다. next/image 는 감싸는 칸을 만들어 겹침 · 가리기(mask)가 깨진다 */

import { useEffect, useRef, type CSSProperties } from "react";
import type { Lang } from "../../../../content";
import {
  REVEAL_STEP,
  STAGE_CLASS,
  STEPS,
  hintFor,
  inviteCopy,
  openLabel,
  type Design,
  type InviteCard,
} from "./designs";
import { RING, RING_VIEWBOX, WORDMARK, WORDMARK_VIEWBOX } from "./marks";
import "./invite.css";
import "./invite-site.css";

/**
 * 폰 무대 하나 (340×660). 시안 파일의 무대 마크업과 여는 순서를 그대로 옮겼다.
 *
 * 화면 어디를 눌러도(.trigger.all) 열린다. 열리는 동안 무대에 st1 → st4 가 차례로 붙고, 네 번째에 글이 나타난다.
 * 움직임 줄이기를 켠 기기에서는 펼치는 동작 없이 바로 열린 화면을 보여 준다.
 * 열린 초대장의 '초안 펼쳐 보기'를 누르면 onOpenDraft 를 부른다 — 받는 사람 화면(InviteGate)이 초대장을 걷어 낸다.
 */
export default function InviteStage({
  design,
  lang,
  from,
  card,
  onOpenDraft,
}: {
  design: Design;
  lang: Lang;
  from: string | null;
  card: InviteCard;
  onOpenDraft: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const opened = useRef(false);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  // 미닫이문: 눈송이. 자리를 무작위로 정하니 서버 그림과 어긋나지 않게 브라우저에서만 만든다
  useEffect(() => {
    if (design !== "door") return;
    const snow = stage.current?.querySelector(".snow");
    if (!snow || snow.childElementCount) return;
    for (let k = 0; k < 30; k++) {
      const f = document.createElement("i");
      f.className = "flake";
      f.style.left = Math.random() * 100 + "%";
      f.style.setProperty("--s", (2 + Math.random() * 3).toFixed(1) + "px");
      f.style.setProperty("--d", (6 + Math.random() * 6).toFixed(1) + "s");
      f.style.setProperty("--dl", (-Math.random() * 10).toFixed(1) + "s");
      f.style.setProperty("--sw", (Math.random() * 30 - 15).toFixed(0) + "px");
      snow.appendChild(f);
    }
  }, [design]);

  function open() {
    const st = stage.current;
    if (!st || opened.current) return;
    opened.current = true;
    const steps = STEPS[design];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.classList.add("rm", "reveal", ...steps.map((_, i) => "st" + (i + 1)));
      return;
    }
    steps.forEach((ms, i) =>
      timers.current.push(
        window.setTimeout(() => {
          st.classList.add("st" + (i + 1));
          if (i === REVEAL_STEP) {
            st.classList.add("reveal");
            // 글이 다 나타나면 카드의 단추로 바로 갈 수 있게
            window.setTimeout(() => st.querySelector<HTMLButtonElement>(".c-cta")?.focus({ preventScroll: true }), 700);
          }
          if (design === "bojagi" && i === 1) burst(st.querySelector(".confetti"), CONFETTI);
          if (design === "najeon" && i === 1) burst(st.querySelector(".sparks"), SPARKS, "spark");
        }, ms),
      ),
    );
  }

  const hint = hintFor(design, lang, from);
  const cardEl = <Card card={card} lang={lang} onOpenDraft={onOpenDraft} />;

  return (
    <div ref={stage} className={`stage ${STAGE_CLASS[design]}`}>
      {design === "bojagi" && (
        <>
          <div className="glow" />
          <div className="bjwrap" aria-hidden="true">
            <div className="bj">
              <img className="bjc" src="/invite/bojagi-closed.webp" alt="" />
              <img className="bjo" src="/invite/bojagi-open.webp" alt="" />
              <span className="bjs" />
              <span className="kglow" />
            </div>
          </div>
          <div className="bloom" />
          <div className="c1wrap">
            <div className="card c1">{cardEl}</div>
          </div>
          <div className="confetti" />
        </>
      )}

      {design === "door" && (
        <>
          <div className="scene" />
          <div className="scrim3" />
          <div className="moon3" aria-hidden="true" />
          <div className="moon3g" aria-hidden="true" />
          <div className="snow" />
          <div className="card c3">{cardEl}</div>
          <div className="house">
            <div className="plaque">{card.plaque}</div>
            <span className="frame" aria-hidden="true">
              {["dl", "dr"].map((side) => (
                <span key={side} className={`door ${side}`}>
                  <span className="ring">
                    <svg viewBox={RING_VIEWBOX} aria-hidden="true" dangerouslySetInnerHTML={{ __html: RING }} />
                  </span>
                </span>
              ))}
            </span>
            <div className="maru" />
          </div>
        </>
      )}

      {design === "lantern" && (
        <>
          <div className="alley" />
          <div className="warm" />
          <div className="lanternbox">
            <div className="lglow" />
            <span className="lantern" aria-hidden="true">
              <img src="/invite/lantern.webp" alt="" />
              <span className="lit" />
            </span>
          </div>
          <div className="scrim7" />
          <div className="card c7">{cardEl}</div>
        </>
      )}

      {design === "najeon" && (
        <>
          <div className="card c8">{cardEl}</div>
          <div className="boxwrap">
            <div className="burst" />
            <span className="box" aria-hidden="true">
              <img className="bc" src="/invite/box-closed.webp" alt="" />
              <span className="shine" />
              <img className="bo" src="/invite/box-open.webp" alt="" />
            </span>
            <div className="sparks" />
          </div>
        </>
      )}

      {design === "magpie" && (
        <>
          <div className="pine" />
          <div className="card c9">{cardEl}</div>
          <div className="bird" aria-hidden="true">
            <span className="full">
              <img className="wu" src="/invite/magpie-up.webp" alt="" />
              <img className="wm" src="/invite/magpie-mid.webp" alt="" />
              <img className="wd" src="/invite/magpie-down.webp" alt="" />
            </span>
            <span className="empty">
              <img className="wu" src="/invite/magpie-up-empty.webp" alt="" />
              <img className="wm" src="/invite/magpie-mid-empty.webp" alt="" />
              <img className="wd" src="/invite/magpie-down-empty.webp" alt="" />
            </span>
          </div>
          <div className="letter">
            <i />
          </div>
        </>
      )}

      <p className="hint">
        {hint.a && <b>{hint.a}</b>}
        <span className="tap">{hint.b}</span>
      </p>
      {/* 초대장 그림이 아니어도 화면 어디를 눌러도 열린다 (써니 2026-11-22) */}
      <button type="button" className="trigger all" aria-label={openLabel[design][lang]} onClick={open} />
    </div>
  );
}

/** 열린 초대장 카드 (다섯 초대장 공통 뼈대). 줄마다 조금씩 늦게 나타난다(--i) */
function Card({ card, lang, onOpenDraft }: { card: InviteCard; lang: Lang; onOpenDraft: () => void }) {
  let i = 0;
  const rv = () => ({ "--i": i++ }) as CSSProperties;
  return (
    <div className="card-in">
      <p className="c-from rv" style={rv()}>
        {card.fromLine}
      </p>
      <h3 className="c-head rv" style={rv()}>
        {card.head.split("\n").map((line) => (
          <span key={line} className="ln">
            {line}
          </span>
        ))}
      </h3>
      <p className="c-title rv" style={rv()}>
        {card.title}
      </p>
      <p className="c-meta rv" style={rv()}>
        {card.meta}
      </p>
      <ol className="c-days">
        {card.days.map((d) => (
          <li key={d.label} className="rv" style={rv()}>
            <b>{d.label}</b>
            <span>{d.text}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="c-cta rv" style={rv()} onClick={onOpenDraft}>
        {inviteCopy.cta[lang]}
      </button>
      <p className="c-made rv" style={rv()}>
        <svg className="wm" viewBox={WORDMARK_VIEWBOX} aria-hidden="true" dangerouslySetInnerHTML={{ __html: WORDMARK }} />
        <span>{inviteCopy.made[lang]}</span>
      </p>
    </div>
  );
}

// 보자기가 풀릴 때 매듭에서 흩날리는 빛 조각 · 자개함이 열릴 때 위로 흩어지는 자개 조각 (시안 색 그대로)
const CONFETTI = { count: 18, colors: ["#dff3ea", "#bfe6d8", "#f6f1e6", "#e9c870", "#c2392e", "#a3d8c7"] };
const SPARKS = { count: 16, colors: ["#d9eef8", "#f6d6ea", "#dcf3e2", "#fff1cf", "#ffffff"] };

function burst(box: Element | null, kind: { count: number; colors: string[] }, className?: string) {
  if (!box) return;
  for (let k = 0; k < kind.count; k++) {
    const p = document.createElement("i");
    if (className) p.className = className;
    // 자개 조각은 위쪽 부채꼴로, 빛 조각은 둥글게 퍼진다
    const a = className ? ((-160 + Math.random() * 140) * Math.PI) / 180 : (k / kind.count) * Math.PI * 2 + Math.random() * 0.4;
    const d = className ? 90 + Math.random() * 120 : 70 + Math.random() * 80;
    const lift = className ? 30 : 40;
    p.style.setProperty("--dx", (Math.cos(a) * d).toFixed(0) + "px");
    p.style.setProperty("--dy", (Math.sin(a) * d - lift).toFixed(0) + "px");
    if (!className) p.style.setProperty("--r", (Math.random() * 360 - 180).toFixed(0) + "deg");
    p.style.setProperty("--c", kind.colors[k % kind.colors.length]);
    p.style.animationDelay = (className ? k * 35 : Math.random() * 90) + "ms";
    box.appendChild(p);
  }
}
