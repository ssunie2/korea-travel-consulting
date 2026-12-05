import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import type { FullItinerary, PlaceRecommendation } from "@/lib/types";
import base from "../../../mohallae.module.css";
import styles from "../plan.module.css";
import f from "./full.module.css";
import { draftCopy } from "../copy";
import { fullCopy } from "./copy";
import { dayDate, keepNumberWithWord, placeName, tripDates } from "../format";
import { langFrom, type Lang } from "../../../content";
import TopBar from "../_components/TopBar";
import Facts from "../_components/Facts";
import LocalTip from "../_components/LocalTip";
import CopyLink from "../_components/CopyLink";

/**
 * 유료 전체 일정 — 새 디자인 (써니 2026-12-05 "무료 초안 화면과 같은 틀").
 *
 * 옛 화면(app/plan/[id]/full, 어두운 초록)의 **내용과 순서는 그대로** 두고 모양만 무료 초안 화면에 맞췄다:
 * 같은 위 막대·제목·사실 줄·흰 카드·점 이은 정거장·빨간 현지 팁. 옛 주소는 next.config.ts 에서 이리로 보낸다.
 *
 * 무료 초안과 다른 점 — 유료는 **모든 정거장에 팁**이 붙는다. 그래서 날짜를 세 칸으로 나란히 두지 않고
 * 하루를 한 장으로 넓게 쓴다: 왼쪽에 정거장, 오른쪽에 그 정거장의 팁 (폰에서는 정거장 아래).
 * 팁은 무료 초안처럼 써지듯 나타나게 하지 않는다 — 열몇 개가 차례로 움직이면 읽기 어렵다.
 *
 * 아직 만들지 않은 초안의 주소는 없는 것으로 친다(404) — 옛 화면과 같다.
 */

export const dynamic = "force-dynamic";

type FullRow = {
  id: string;
  start_date: string;
  duration_days: number;
  travelers: number;
  destinations: string[];
  full_itinerary: FullItinerary | null;
};

const getFull = cache(async (id: string) => {
  const { data, error } = await supabaseServer()
    .from("plans")
    .select("id, start_date, duration_days, travelers, destinations, full_itinerary")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as FullRow;
  return row.full_itinerary ? (row as FullRow & { full_itinerary: FullItinerary }) : null;
});

export async function generateMetadata({ params }: PageProps<"/mohallae/plan/[id]/full">): Promise<Metadata> {
  const plan = await getFull((await params).id);
  return plan ? { title: `${plan.full_itinerary.tripTitle} — mohallae` } : {};
}

export default async function FullPlanPage({ params, searchParams }: PageProps<"/mohallae/plan/[id]/full">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const lang = langFrom(query.lang);
  const plan = await getFull(id);
  if (!plan) notFound();

  const trip = plan.full_itinerary;
  const multiCity = new Set(trip.days.map((d) => d.city).filter(Boolean)).size > 1;

  const places = plan.destinations.map((d) => placeName(lang, d)).join(", ");
  const tripFacts = [
    { label: draftCopy.datesLabel[lang], value: tripDates(lang, plan.start_date, plan.duration_days) },
    { label: draftCopy.travelersLabel[lang], value: lang === "ko" ? `${plan.travelers}명` : String(plan.travelers) },
    ...(places ? [{ label: draftCopy.placesLabel[lang], value: places }] : []),
  ];

  const cost = trip.costBreakdown;
  const costs = [
    { label: fullCopy.total[lang], value: cost.totalEstimate },
    { label: fullCopy.stay[lang], value: cost.accommodation },
    { label: fullCopy.food[lang], value: cost.dining },
    { label: fullCopy.transport[lang], value: cost.transport },
    { label: fullCopy.activities[lang], value: cost.activities },
  ];

  return (
    <div lang={lang} className={`${base.page} flex flex-1 flex-col`}>
      <TopBar lang={lang} planId={plan.id} full />

      <main className="flex flex-1 flex-col">
        <div className={styles.wrap}>
          <div className={styles.head}>
            <div className={styles.headMain}>
              <h1 className={styles.title}>{keepNumberWithWord(trip.tripTitle)}</h1>
            </div>
            <p className={styles.summary}>{trip.summary}</p>
          </div>

          <Facts items={tripFacts} lang={lang} className={styles.tripFacts} />

          {/* ── 비용 — 우리가 파는 것 중 하나라 날짜보다 위에 (옛 화면과 같은 자리) ── */}
          <section className={f.money} aria-labelledby="full-money">
            <h2 id="full-money" className={f.h2}>
              {fullCopy.money[lang]}
            </h2>
            <p className={f.fit}>{cost.budgetFit}</p>
            <dl className={f.costs}>
              {costs.map((c) => (
                <div key={c.label} className={f.cost}>
                  <dt className={f.costLabel}>{c.label}</dt>
                  <dd className={f.costValue}>{c.value}</dd>
                </div>
              ))}
            </dl>
            {cost.valueMoves.length > 0 && (
              <>
                <h3 className={f.h3}>{fullCopy.valueMoves[lang]}</h3>
                <ul className={f.moves}>
                  {cost.valueMoves.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* ── 날짜별 ── */}
          <h2 className="sr-only">{draftCopy.daysHeading[lang]}</h2>
          <ol className={f.days}>
            {trip.days.map((day, i) => (
              <Day key={`${i}-${day.dayNumber}`} day={day} startDate={plan.start_date} showCity={multiCity} lang={lang} />
            ))}
          </ol>
        </div>

        {/* ── 묵을 곳 · 먹을 곳 · 카페 — 회색 띠 ── */}
        <section className={f.band} aria-label={`${fullCopy.whereStay[lang]} · ${fullCopy.whereEat[lang]} · ${fullCopy.cafes[lang]}`}>
          <div className={`${styles.wrap} ${f.picks}`}>
            <Picks title={fullCopy.whereStay[lang]} items={trip.picks.stay} />
            <Picks title={fullCopy.whereEat[lang]} items={trip.picks.dining} />
            <Picks title={fullCopy.cafes[lang]} items={trip.picks.cafes} />
          </div>
        </section>

        {/* ── 입을 것 · 챙길 것 ── */}
        <div className={`${styles.wrap} ${f.wearPack}`}>
          <section aria-labelledby="full-wear">
            <h2 id="full-wear" className={f.h2}>
              {fullCopy.wear[lang]}
            </h2>
            <p className={f.body}>{trip.clothing.weatherSummary}</p>
            <ul className={f.list}>
              {trip.clothing.outfits.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
            <p className={f.body}>{trip.clothing.advice}</p>
          </section>
          <section aria-labelledby="full-pack">
            <h2 id="full-pack" className={f.h2}>
              {fullCopy.pack[lang]}
            </h2>
            <ul className={f.list}>
              {trip.packingTips.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* ── 링크 보관 — 무료 초안 화면의 닫는 띠와 같은 버튼 ── */}
        <div className={`${styles.wrap} ${f.keep}`}>
          <div className={styles.buttons}>
            <CopyLink lang={lang} keep={fullCopy.keepLink[lang]} />
          </div>
        </div>
      </main>
    </div>
  );
}

type FullDay = FullItinerary["days"][number];

/** 하루 한 장. 위에 날짜·주제·지역·왜 이 순서인지, 아래에 정거장 — 정거장마다 오른쪽에 그 팁 */
function Day({ day, startDate, showCity, lang }: { day: FullDay; startDate: string; showCity: boolean; lang: Lang }) {
  return (
    <li className={f.day}>
      <header className={f.dayHead}>
        <h2 className={styles.dayHeading}>
          <span className={styles.dayLabel}>
            <b>{draftCopy.dayNumber[lang](day.dayNumber)}</b>
            <span aria-hidden="true" className={styles.sep}>
              ·
            </span>
            <span className="sr-only">, </span>
            {dayDate(lang, startDate, day.dayNumber)}
            {showCity && day.city && (
              <>
                <span aria-hidden="true" className={styles.sep}>
                  ·
                </span>
                <span className="sr-only">, </span>
                {day.city}
              </>
            )}
          </span>
          <span className={styles.dayTheme}>{keepNumberWithWord(day.theme)}</span>
        </h2>
        {/* 왜 이 순서인지 — 손님이 돈을 낸 이유 (옛 화면 설명 그대로) */}
        <div className={f.route}>
          <p className={f.area}>{day.area}</p>
          <p className={f.routeNote}>{day.routeNote}</p>
        </div>
      </header>

      <ol className={f.stops}>
        {day.activities.map((a, i) => (
          <li key={i} className={f.stop}>
            <div className={f.stopMain}>
              <p className={styles.time}>
                {a.time}
                {a.duration && (
                  <>
                    <span aria-hidden="true" className={styles.sep}>
                      ·
                    </span>
                    <span className="sr-only">{fullCopy.howLong[lang]} </span>
                    {a.duration}
                  </>
                )}
                {a.estimatedCost && (
                  <>
                    <span aria-hidden="true" className={styles.sep}>
                      ·
                    </span>
                    <span className="sr-only">{fullCopy.cost[lang]} </span>
                    {a.estimatedCost}
                  </>
                )}
              </p>
              <h3 className={styles.name}>{a.name}</h3>
              {a.gettingThere && (
                <p className={f.getting}>
                  <span aria-hidden="true">↳ </span>
                  {a.gettingThere}
                </p>
              )}
              <p className={styles.note}>{a.description}</p>
              {a.tips.reservationRequired && <p className={f.book}>{fullCopy.bookAhead[lang]}</p>}
            </div>
            <LocalTip
              tip={{
                activityName: a.name,
                highlight: a.tips.highlight,
                pitfall: a.tips.pitfall,
                insiderSecret: a.tips.insiderSecret,
              }}
              lang={lang}
              className={f.tip}
            />
          </li>
        ))}
      </ol>

      {day.photoSpot && (
        <p className={f.photo}>
          <b>
            {fullCopy.photo[lang]} · {day.photoSpot.name}
          </b>
          <span className={f.photoText}>
            {day.photoSpot.bestTime} — {day.photoSpot.advice}
          </span>
        </p>
      )}
    </li>
  );
}

/** 묵을 곳 · 먹을 곳 · 카페 한 칸 */
function Picks({ title, items }: { title: string; items: PlaceRecommendation[] }) {
  return (
    <section>
      <h2 className={f.h2}>{title}</h2>
      <ul className={f.pickList}>
        {items.map((p) => (
          <li key={p.name}>
            <p className={f.pickName}>{p.name}</p>
            <p className={f.pickMeta}>
              {p.area}
              {p.priceLevel && ` · ${p.priceLevel}`}
            </p>
            <p className={f.pickWhy}>{p.reason}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
