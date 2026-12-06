import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import type { FullItinerary } from "@/lib/types";
import { langFrom } from "../../../content";
import FullPlan, { type FullPlanRow } from "./FullPlan";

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

type FullRow = Omit<FullPlanRow, "full_itinerary"> & { full_itinerary: FullItinerary | null };

const getFull = cache(async (id: string) => {
  const { data, error } = await supabaseServer()
    .from("plans")
    .select("id, start_date, duration_days, travelers, destinations, full_itinerary")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as FullRow;
  return row.full_itinerary ? (row as FullPlanRow) : null;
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
  return <FullPlan plan={plan} lang={lang} />;
}
