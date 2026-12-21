import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import styles from "../mohallae.module.css";
import { langFrom, planHref, withLang, type Lang, type Pair } from "../content";
import SubHeader from "../_components/SubHeader";
import { Footer } from "../_components/MoreSections";

/**
 * 문의 — 새 디자인 (/mohallae/contact, 써니 2026-12-05 "예전 디자인 남은 거 모두").
 *
 * 예전 화면(app/contact)의 글과 하는 일을 **그대로** 옮겼다 — 이메일·질문을 받아 inquiries 표에 넣는다.
 * 바꾼 것은 모양과, 언어를 주소(?lang=en)로 정하는 것뿐이다. 옛 주소 /contact 는 next.config.ts 에서 이리로 보낸다.
 */

const TITLE: Pair<string> = { ko: "무엇이든 물어보세요", en: "Ask us anything" };
const DESCRIPTION: Pair<string> = {
  ko: "한국 여행 계획에 대해 무엇이든 물어보세요.",
  en: "Ask us anything about planning your trip to Korea.",
};

export async function generateMetadata({ searchParams }: PageProps<"/mohallae/contact">): Promise<Metadata> {
  const lang = langFrom((await searchParams).lang);
  return { title: `${lang === "ko" ? "문의" : "Contact"} — mohallae`, description: DESCRIPTION[lang] };
}

/** 예전 화면과 같은 서버 액션 — 자바스크립트 없이도 문의가 들어온다. 결과 화면도 같은 언어로 돌려보낸다 */
async function submit(formData: FormData) {
  "use server";

  const lang = langFrom(String(formData.get("lang") ?? ""));
  const back = (q: string) => `${withLang("/mohallae/contact", lang)}${lang === "en" ? "&" : "?"}${q}`;
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000);

  // 화면에서만 막으면 서버를 직접 부르는 방법으로 뚫린다
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    redirect(back("error=1"));
  }

  const { error } = await supabaseServer().from("inquiries").insert({ email, message });

  if (error) {
    console.error("saving inquiry failed:", error);
    redirect(back("error=2"));
  }

  redirect(back("sent=1"));
}

const field =
  "mt-2 w-full rounded-[12px] border border-[#d5d9e1] bg-white px-4 py-3 text-[16px] text-[var(--m-ink)] focus:border-[var(--m-ink)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--m-ink)]";
const label = "text-[13px] font-semibold text-[var(--m-ink-2)]";

export default async function ContactPage({ searchParams }: PageProps<"/mohallae/contact">) {
  const query = await searchParams;
  const lang: Lang = langFrom(query.lang);
  const pick = <T,>(p: Pair<T>) => p[lang];
  const sent = query.sent;
  const error = typeof query.error === "string" ? query.error : undefined;

  return (
    <div lang={lang} className={`${styles.page} flex-1`}>
      <SubHeader lang={lang} path="/mohallae/contact" />

      <main className={`${styles.wrap} pt-14 pb-20 md:pt-20 md:pb-28`}>
        <div className="max-w-[640px]">
          {sent ? (
            <>
              <h1 className="text-[clamp(34px,4.2vw,56px)] leading-[1.1] font-extrabold tracking-[-0.02em]">
                {pick({ ko: "받았습니다.", en: "Thanks — we’ve got it." })}
              </h1>
              <p className="mt-5 text-[17px] leading-relaxed text-[var(--m-ink-2)] md:text-[18px]">
                {pick({
                  ko: "보내주신 내용은 전부 읽습니다. 답이 필요한 질문이면 이메일로 알려드리겠습니다.",
                  en: "We read everything. If your question needs an answer, we'll email you back.",
                })}
              </p>
              <p className="mt-8 text-[16px] leading-relaxed text-[var(--m-ink-2)]">
                {pick({ ko: "그동안", en: "In the meantime," })}{" "}
                <Link href={planHref(lang)} className={styles.textLink}>
                  {pick({ ko: "여행 초안을 무료로 받아보세요", en: "get a free draft of your trip" })}
                </Link>{" "}
                {pick({ ko: "— 2분이면 되고 값은 들지 않습니다.", en: "— it takes two minutes and costs nothing." })}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[clamp(34px,4.2vw,56px)] leading-[1.1] font-extrabold tracking-[-0.02em]">{TITLE[lang]}</h1>
              <p className="mt-5 text-[17px] leading-relaxed text-[var(--m-ink-2)] md:text-[18px]">
                {pick({
                  ko: (
                    <>
                      여행 정보를 다 적기엔 아직 이르신가요? <br className="md:hidden" />
                      그냥 물어보셔도 됩니다.
                      <br />
                      2월의 한국은 여행하기에 너무 추운지, <br className="md:hidden" />
                      서울과 부산 여행하는 데 나흘이면 가능한지, <br className="md:hidden" />
                      할랄이나 휠체어를 맞출 수 있는지 <br className="md:hidden" />— 무엇이든요.
                    </>
                  ),
                  en: (
                    <>
                      Not ready to fill in a form about your trip? Just ask. Whether Korea in February is a mistake,
                      whether four days is enough for Seoul and Busan, whether we can work around halal or a
                      wheelchair — anything.
                    </>
                  ),
                })}
              </p>

              {error && (
                <p role="alert" className="mt-8 rounded-[12px] border border-[var(--m-red)] px-4 py-3 text-[15px] text-[var(--m-red)]">
                  {error === "1"
                    ? pick({ ko: "답장받으실 이메일과 내용을 적어주세요.", en: "Please leave an email we can reply to, and a message." })
                    : pick({ ko: "보내지 못했습니다. 다시 시도해 주세요.", en: "We couldn't send that. Please try again." })}
                </p>
              )}

              <form action={submit} className={`${styles.panel} mt-10 flex flex-col gap-7 p-6 md:p-8`}>
                <input type="hidden" name="lang" value={lang} />
                <label className="block">
                  <span className={label}>{pick({ ko: "이메일 *", en: "Email *" })}</span>
                  <input type="email" name="email" required maxLength={200} autoComplete="email" className={field} />
                </label>

                <label className="block">
                  <span className={label}>{pick({ ko: "질문 *", en: "Your question *" })}</span>
                  <textarea name="message" required rows={6} maxLength={2000} className={field} />
                </label>

                <div>
                  <button type="submit" className={`${styles.pillDark} h-[50px] px-9 text-[16.5px]`}>
                    {pick({ ko: "보내기", en: "Send" })}
                  </button>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--m-ink-3)]">
                    {pick({ ko: "보내시면", en: "By sending this you agree to our" })}{" "}
                    <Link href={withLang("/mohallae/privacy", lang)} className={styles.textLink}>
                      {pick({ ko: "개인정보 처리방침", en: "privacy policy" })}
                    </Link>
                    {pick({ ko: "에 동의하시는 것으로 봅니다. 이메일은 답장에만 씁니다.", en: ". We only use your email to reply." })}
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer lang={lang} />
    </div>
  );
}
