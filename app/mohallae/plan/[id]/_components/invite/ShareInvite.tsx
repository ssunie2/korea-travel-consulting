"use client";

import { useId, useRef, useState } from "react";
import type { Lang } from "../../../../content";
import { DESIGNS, NAME_MAX, designName, type Design } from "./designs";
import styles from "./share.module.css";

/**
 * 무료 초안을 만든 사람이 친구에게 초대장으로 보내는 창 (써니 2026-11-23 · 24).
 *
 * 1. 초대장 다섯 가지 중 하나를 고른다.
 * 2. 보내는 사람 이름을 적는다 — 우리는 누가 보내는지 알 수 없으니 본인이 적는다. 비워도 된다.
 * 3. '보내기'를 누르면 폰의 공유창(카톡 등)이 뜬다. 공유창이 없는 컴퓨터에서는 링크를 복사한다.
 *
 * 보내는 링크 = 지금 이 초안 주소 + `?inv=<초대장>&from=<이름>` (+ 영어로 보고 있으면 `&lang=en`).
 * DB 에 아무것도 적지 않는다. 받는 사람이 링크를 열면 page.tsx 가 초대장(InviteGate)을 먼저 덮는다.
 * '미리 보기'는 같은 링크를 새 탭으로 열어 받는 사람이 볼 화면을 그대로 보여 준다.
 */
export default function ShareInvite({ planId, lang, tripTitle }: { planId: string; lang: Lang; tripTitle: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [design, setDesign] = useState<Design>("bojagi");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"" | "copied" | "shared" | "failed">("");
  const nameId = useId();
  const t = copy(lang);

  function link() {
    const q = new URLSearchParams({ inv: design });
    const from = [...name.replace(/\s+/g, " ").trim()].slice(0, NAME_MAX).join("");
    if (from) q.set("from", from);
    if (lang === "en") q.set("lang", "en");
    return `${window.location.origin}/mohallae/plan/${planId}?${q}`;
  }

  async function send() {
    const url = link();
    // 폰: 공유창(카톡 · 문자 등). 손님이 창을 닫으면(AbortError) 아무 말도 하지 않는다
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: tripTitle, text: t.shareText, url });
        setStatus("shared");
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    // 컴퓨터 등 공유창이 없을 때: 링크 복사
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.open}
        onClick={() => {
          setStatus("");
          dialog.current?.showModal();
        }}
      >
        {t.open}
      </button>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${nameId}-h`} lang={lang}>
        <form method="dialog" className={styles.close}>
          <button aria-label={t.close}>×</button>
        </form>
        <h2 id={`${nameId}-h`} className={styles.title}>
          {t.title}
        </h2>
        <p className={styles.lead}>{t.lead}</p>

        <fieldset className={styles.pickset}>
          <legend className={styles.label}>{t.pick}</legend>
          <div className={styles.picks}>
            {DESIGNS.map((d) => (
              <label key={d} className={styles.pick}>
                <input type="radio" name="invite-design" value={d} checked={design === d} onChange={() => setDesign(d)} />
                {/* 고르는 칸의 작은 그림 — 초대장이 열리기 전 모습 */}
                {/* eslint-disable-next-line @next/next/no-img-element -- 작은 고정 그림이라 next/image 의 크기 계산이 필요 없다 */}
                <img src={`/invite/thumb-${d}.webp`} alt="" width={120} height={233} />
                <span>{designName[d][lang]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor={nameId} className={styles.label}>
          {t.name}
        </label>
        <input
          id={nameId}
          className={styles.name}
          value={name}
          maxLength={NAME_MAX}
          placeholder={t.namePlaceholder}
          autoComplete="nickname"
          onChange={(e) => setName(e.target.value)}
        />
        <p className={styles.note}>{t.nameNote}</p>

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={() => window.open(link(), "_blank", "noopener")}>
            {t.preview}
          </button>
          <button type="button" className={styles.send} onClick={send}>
            {t.send}
          </button>
        </div>
        <p aria-live="polite" className={styles.status}>
          {status === "copied" ? t.copied : status === "shared" ? t.shared : status === "failed" ? t.failed : ""}
        </p>
      </dialog>
    </>
  );
}

function copy(lang: Lang) {
  return lang === "ko"
    ? {
        open: "초대장으로 보내기",
        title: "친구에게 초대장으로 보내기",
        lead: "받는 사람은 초대장을 먼저 열고, 이 초안을 보게 돼요.",
        pick: "초대장 고르기",
        name: "보내는 사람 이름 (선택)",
        namePlaceholder: "예: 민지",
        nameNote: "초대장에 ‘From. 이름’으로 나와요. 비워 두면 이름 없이 보내요.",
        preview: "미리 보기",
        send: "보내기",
        shareText: "모할래로 만든 여행 초안이에요. 열어 보세요!",
        copied: "링크를 복사했어요. 카톡이나 메시지에 붙여 넣어 보내세요.",
        shared: "보냈어요.",
        failed: "복사하지 못했어요. 미리 보기를 연 뒤 주소창의 링크를 보내 주세요.",
        close: "닫기",
      }
    : {
        open: "Send as an invitation",
        title: "Send it to a friend as an invitation",
        lead: "They’ll open the invitation first, then see this draft.",
        pick: "Choose an invitation",
        name: "Your name (optional)",
        namePlaceholder: "e.g. Minji",
        nameNote: "It shows as ‘From. name’ on the invitation. Leave it empty to send without a name.",
        preview: "Preview",
        send: "Send",
        shareText: "Here’s our trip draft from mohallae. Open it!",
        copied: "Link copied. Paste it into a chat or message.",
        shared: "Sent.",
        failed: "Couldn’t copy. Open the preview and send the link from the address bar.",
        close: "Close",
      };
}
