import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import type { FreeItinerary } from "@/lib/types";
import base from "../../mohallae.module.css";
import styles from "./plan.module.css";
import { draftCopy } from "./copy";
import { keepNumberWithWord, placeName, tripDates } from "./format";
import { langFrom, planHref, samples } from "../../content";
import TopBar from "./_components/TopBar";
import DayColumn from "./_components/DayColumn";
import LocalTip from "./_components/LocalTip";
import ClosingBand from "./_components/ClosingBand";
import TipReveal from "./_components/TipReveal";
import Facts from "./_components/Facts";
import { fixSlips } from "@/lib/slips";
import InviteGate from "./_components/invite/InviteGate";
import { designFrom, nameFrom, type InviteCard } from "./_components/invite/designs";
import type { Lang } from "../../content";

/**
 * 새 결과 화면 — 무료 초안 (이슈 #86, 승인 시안 result-comp-3 "날짜별 기둥").
 *
 * 예전 결과 화면(app/plan/[id])은 그대로 두고, **같은 초안을 새 모양으로** 보여 준다.
 * DB·AI·신청 화면은 바꾸지 않는다. 새 랜딩의 샘플 카드가 여기로 온다.
 */

// 주소를 열 때마다 DB에서 최신을 읽는다 (예전 화면과 같다)
export const dynamic = "force-dynamic";

type DraftRow = {
  id: string;
  start_date: string;
  duration_days: number;
  travelers: number;
  destinations: string[];
  itinerary: FreeItinerary | null;
};

/**
 * 초안 한 줄을 읽는다. **이 화면에 필요한 칸만** 읽는다 — 손님이 적은 다른 정보(식단 등)는 여기서 쓰지 않는다.
 * 제목(메타데이터)과 화면이 같은 요청 안에서 두 번 읽지 않도록 cache 로 묶었다.
 * 아이디를 찍어 맞춰 들어온 경우, DB가 잠든 경우(#71)도 null 이 되어 404 로 간다.
 */
const getDraft = cache(async (id: string) => {
  const { data, error } = await supabaseServer()
    .from("plans")
    .select("id, start_date, duration_days, travelers, destinations, itinerary")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as DraftRow;
  // 이미 저장된 초안에 남은 실수(한복 ↔ 한옥)도 화면에서는 바로잡아 보인다 — lib/slips.ts
  return row.itinerary ? { ...row, itinerary: fixSlips(row.itinerary) } : row;
});

export async function generateMetadata({ params, searchParams }: PageProps<"/mohallae/plan/[id]">): Promise<Metadata> {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const draft = await getDraft(id);
  if (!draft?.itinerary) return {};
  const design = designFrom(query.inv);
  if (!design) return { title: `${draft.itinerary.tripTitle} — mohallae` };

  // 초대장 링크: 카톡 · 메시지 미리보기에 뜨는 제목과 그림 (public/invite/og-*.jpg — 초대장 닫힌 모습)
  const lang = langFrom(query.lang);
  const from = nameFrom(query.from);
  const title =
    lang === "ko"
      ? from ? `${from}님이 여행 초안을 보냈어요` : "여행 초안이 도착했어요"
      : from ? `${from} sent you a trip draft` : "A trip draft for you";
  const description = draft.itinerary.tripTitle;
  const image = { url: `/invite/og-${design}.jpg`, width: 1200, height: 630 };
  return {
    title,
    description,
    openGraph: { title, description, images: [image], type: "website", siteName: "mohallae" },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/**
 * 받는 사람이 여는 초대장 카드의 내용. 초안에서 만든다 — 지어낸 말은 머리말("같이 갈래?") 한 줄뿐이다.
 * 날짜별 줄은 앞의 사흘만 (카드 크기가 정해져 있다).
 */
function inviteCard(lang: Lang, draft: DraftRow, trip: NonNullable<DraftRow["itinerary"]>, from: string | null): InviteCard {
  const ko = lang === "ko";
  const city = draft.destinations[0] ? placeName(lang, draft.destinations[0]) : ko ? "한국" : "Korea";
  const n = draft.duration_days;
  const dayWord = n === 1 ? "day" : "days";
  return {
    fromLine: from ? `From. ${from}` : ko ? "여행 초안이 도착했어요" : "A trip draft for you",
    head: ko ? `${city}에서 ${n}일,\n같이 갈래?` : `${n} ${dayWord} in ${city}.\nComing with me?`,
    title: keepNumberWithWord(trip.tripTitle),
    meta: `${tripDates(lang, draft.start_date, n)} · ${ko ? `${draft.travelers}명` : `${draft.travelers} ${draft.travelers === 1 ? "traveler" : "travelers"}`}`,
    days: trip.days.slice(0, 3).map((d) => ({ label: draftCopy.dayNumber[lang](d.dayNumber), text: d.theme })),
    plaque: ko ? `${city} ${n}일` : `${city} · ${n} ${dayWord}`,
  };
}

export default async function DraftPage({ params, searchParams }: PageProps<"/mohallae/plan/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const lang = langFrom(query.lang);
  const draft = await getDraft(id);
  if (!draft) notFound();

  const trip = draft.itinerary;

  // 랜딩의 샘플 카드로 들어온 남의 초안인지. 그렇다면 '무료 초안'·링크 보관·$25 버튼 대신
  // '샘플 초안' 표시와 '무료 초안 받기'(내 여행으로)를 보여 준다 — 남의 여행으로 신청이 들어가지 않게.
  const isSample = samples.items.some((s) => s.id === draft.id);

  // 초대장 링크로 들어온 사람(받는 사람). 초대장을 먼저 덮고, 아래 띠에서는 '링크 복사 · 결제' 대신
  // 샘플처럼 '무료 초안 받기'(내 여행으로)를 보여 준다 — 남의 초안으로 신청이 들어가지 않게.
  const invite = designFrom(query.inv);
  const from = nameFrom(query.from);

  // AI 생성이 실패한 채 저장된 경우. 빈 화면 대신 다시 해 볼 길을 준다 (예전 화면과 같은 글).
  if (!trip) {
    return (
      <div lang={lang} className={`${base.page} flex flex-1 flex-col`}>
        <TopBar lang={lang} planId={draft.id} isSample={isSample} />
        <main className={`${styles.wrap} ${styles.failed}`}>
          <h1>{draftCopy.failedTitle[lang]}</h1>
          <p>{draftCopy.failedBody[lang]}</p>
          <Link href={planHref(lang)} className={`${base.pillDark} mt-8 h-[46px] px-7 text-[16px]`}>
            {draftCopy.startOver[lang]}
          </Link>
        </main>
      </div>
    );
  }

  /*
    팁이 걸린 날을 먼저 찾아 둔다: 그날 기둥 안에 한 번, 못 찾으면 기둥들 아래에 한 번.
    날짜 번호(dayNumber)로 찾고, 번호가 없거나 틀리면(옛 초안, 4일 여행에 dayNumber: 5) 팁이 말하는 장소가 있는 날로 찾는다 —
    다른 날들은 팁 자리가 가려져 있으니, 진짜 팁이 그 장소의 날을 두고 맨 아래로 빠지면 어색하다.
    찾아낸 날 자체를 비교하므로 dayNumber 가 겹쳐도 두 번 그려지지 않는다. 정거장이 없는 날에는 걸지 않는다.
  */
  const tipDay =
    trip.days.find((d) => d.dayNumber === trip.sampleTip.dayNumber && d.activities.length > 0) ??
    trip.days.find((d) => d.activities.some((a) => a.name === trip.sampleTip.activityName));

  // 도시가 실제로 바뀌는 여행에서만 날마다 도시를 적는다 (빈 값은 세지 않는다)
  const multiCity = new Set(trip.days.map((d) => d.city).filter(Boolean)).size > 1;

  // 써니 요청: 칸을 줄이지 않는다. 1일=한 칸, 2·4일=두 칸씩(4일은 2×2), 그 밖=세 칸씩
  const count = trip.days.length;
  const cols = count === 1 ? "1" : count === 2 || count === 4 ? "2" : "3";

  // 여행 날짜·인원·여행지 — 제목 위에 붙여 쓰지 않고 제목 아래 사실 줄로 따로 (써니 요청 2026-10-11)
  const places = draft.destinations.map((d) => placeName(lang, d)).join(", ");
  const tripFacts = [
    { label: draftCopy.datesLabel[lang], value: tripDates(lang, draft.start_date, draft.duration_days) },
    { label: draftCopy.travelersLabel[lang], value: lang === "ko" ? `${draft.travelers}명` : String(draft.travelers) },
    ...(places ? [{ label: draftCopy.placesLabel[lang], value: places }] : []),
  ];

  return (
    <div lang={lang} className={`${base.page} flex flex-1 flex-col`}>
      {invite && <InviteGate design={invite} lang={lang} from={from} card={inviteCard(lang, draft, trip, from)} />}
      <TopBar lang={lang} planId={draft.id} isSample={isSample} />

      <main className="flex flex-1 flex-col">
        <div className={styles.wrap}>
          <div className={styles.head}>
            <div className={styles.headMain}>
              <h1 className={styles.title}>{keepNumberWithWord(trip.tripTitle)}</h1>
            </div>
            <p className={styles.summary}>{trip.summary}</p>
          </div>

          <Facts items={tripFacts} lang={lang} className={styles.tripFacts} />

          <ol className={styles.days} data-cols={cols}>
            {trip.days.map((day, i) => (
              <DayColumn
                key={`${i}-${day.dayNumber}`}
                day={day}
                startDate={draft.start_date}
                showCity={multiCity}
                lang={lang}
                tip={day === tipDay ? trip.sampleTip : undefined}
                // 팁이 없는 날은 팁 자리를 모자이크로 가려 보여 준다 (써니 요청 2026-10-11)
                locked={day !== tipDay}
              />
            ))}
          </ol>

          {/* 걸릴 날을 못 찾은 팁 — 옛 초안, 그리고 엉뚱한 날짜 */}
          {!tipDay && (
            <TipReveal>
              <LocalTip
                tip={trip.sampleTip}
                lang={lang}
                place={trip.sampleTip.activityName}
                className={`${styles.looseTip} ${styles.tipReveal}`}
              />
            </TipReveal>
          )}
        </div>

        <ClosingBand planId={draft.id} trip={trip} lang={lang} isSample={isSample} isGuest={!!invite} />
      </main>
    </div>
  );
}
