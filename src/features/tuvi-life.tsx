import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useAccount } from "@/data/auth";
import { membershipText, vnd } from "@/i18n/membership";
import { PREMIUM_PRICE_VND } from "@/lib/membership";
import { myMembership, startPremiumCheckout } from "@/data/membership.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import type { TuviChart } from "@/lib/tuvi/types";
import { premiumReading, skillMatch, skillReading } from "@/data/skill-reading.functions";

interface Section { id: string; title: string; lines: string[] }

/** Calculated chart facts only — no name, birth date or place leaves the browser. */
function factsOf(c: TuviChart) {
  return {
    gender: c.input.gender, birthYear: c.birthYear, pillars: c.pillars, bureau: c.bureau, soul: c.soul, body: c.body,
    palaces: c.palaces.map((p) => ({
      name: p.name, stem: p.stem, branch: p.branch, isBody: p.isBody, decade: p.decade,
      major: p.major.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : "")),
      minor: p.minor.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : "")),
      stars: [...p.major, ...p.minor],
    })),
  };
}

function Choice<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <fieldset className="life-choice">
      <legend className="label">{label}</legend>
      <div role="radiogroup" aria-label={label} className="tuvi-tabs">
        {options.map(([v, text]) => (
          <Button key={v} variant="text" type="button" role="radio" aria-checked={value === v} aria-selected={value === v} onClick={() => set(v)}>{text}</Button>
        ))}
      </div>
    </fieldset>
  );
}

/** First sentence becomes the bold hook, the rest flows after it. */
function splitHook(text: string): [string, string] {
  const m = text.match(/^(.+?[.!?。])\s+(.*)$/s);
  return m ? [m[1] ?? text, m[2] ?? ""] : [text, ""];
}

function Sections({ sections }: { sections: Section[] }) {
  const { t } = useLanguage();
  return (
    <>
      {sections.map((s) => (
        <article key={s.id} className="tuvi-article">
          <h3>{s.title}</h3>
          {s.lines.map((l) => {
            const i = l.indexOf("|");
            const kind = i > 0 ? l.slice(0, i) : "";
            const text = i > 0 ? l.slice(i + 1) : l;
            if (kind === "anchor") return (
              <blockquote key={l} className="tuvi-anchor"><span className="label">{t.lifeAnchor}</span><p>{text}</p></blockquote>
            );
            const [hook, rest] = splitHook(text);
            return <p key={l} className="tuvi-para"><b>{hook}</b> {rest}</p>;
          })}
        </article>
      ))}
    </>
  );
}

const TABS: { id: string; paid: boolean; en: string; vi: string }[] = [
  { id: "self", paid: false, en: "Destiny overview", vi: "Tổng quan bản mệnh" },
  { id: "career", paid: false, en: "Career", vi: "Sự nghiệp" },
  { id: "wealth", paid: false, en: "Money", vi: "Tài vận" },
  { id: "love", paid: false, en: "Love & marriage", vi: "Tình cảm & hôn nhân" },
  { id: "window", paid: true, en: "Turning points to mid-2027", vi: "Bước ngoặt đến giữa 2027" },
  { id: "health", paid: true, en: "Health & risks", vi: "Sức khỏe & rủi ro" },
  { id: "timing", paid: true, en: "Timeline to 2028", vi: "Lộ trình đến 2028" },
  { id: "match", paid: true, en: "Partner compatibility", vi: "Độ hợp với người ấy" },
];
const CTX = { rel: "unspecified", work: "unspecified", health: "unspecified" };
const cacheKey = (c: TuviChart, lang: string, id: string) => `star-notes:reading:v4:${c.pillars}|${c.input.gender}|${c.birthYear}|${lang}|${id}`;
function cached(key: string): Section | null { try { const r = sessionStorage.getItem(key); return r ? JSON.parse(r) as Section : null; } catch { return null; } }

export function LifeQuestions({ chart, year, after }: { chart: TuviChart; year: number; after?: ReactNode }) {
  const { lang } = useLanguage();
  const m = membershipText(lang);
  const { user } = useAccount();
  const read = useServerFn(skillReading);
  const readPremium = useServerFn(premiumReading);
  const membership = useServerFn(myMembership);
  const checkoutFn = useServerFn(startPremiumCheckout);
  const [tab, setTab] = useState("self");
  const [done, setDone] = useState<Record<string, Section>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPremium, setIsPremium] = useState(false);
  const [checkout, setCheckout] = useState<Checkout | null>(null);

  useEffect(() => {
    if (!user) { setIsPremium(false); return; }
    void membership().then((r) => setIsPremium(r.premium)).catch(() => setIsPremium(false));
  }, [user, membership]);

  // Readings are kept per chart + language in this browser tab, so they never vanish on refresh or sign-in.
  useEffect(() => {
    const found: Record<string, Section> = {};
    for (const x of TABS) { const c = cached(cacheKey(chart, lang, x.id)); if (c) found[x.id] = c; }
    setDone(found); setErrors({});
  }, [chart, lang]);

  const load = useCallback(async (id: string) => {
    const t = TABS.find((x) => x.id === id);
    if (!t || id === "match" || done[id] || busy[id]) return;
    if (t.paid && !isPremium) return;
    setBusy((b) => ({ ...b, [id]: true })); setErrors((e) => ({ ...e, [id]: "" }));
    try {
      const payload = { data: { facts: factsOf(chart), ctx: { ...CTX, year }, lang, topic: id } };
      const res = await (t.paid ? readPremium(payload) : read(payload));
      const sec = res.sections[0];
      if (sec) {
        const s: Section = { ...sec, title: lang === "vi" ? t.vi : t.en };
        setDone((d) => ({ ...d, [id]: s }));
        try { sessionStorage.setItem(cacheKey(chart, lang, id), JSON.stringify(s)); } catch { /* storage full */ }
      } else setErrors((e) => ({ ...e, [id]: res.error ?? "" }));
    } catch {
      setErrors((e) => ({ ...e, [id]: lang === "vi" ? "Chưa viết được bài luận, vui lòng thử lại." : "The reading could not be written. Please try again." }));
    } finally { setBusy((b) => ({ ...b, [id]: false })); }
  }, [chart, lang, year, done, busy, isPremium, read, readPremium]);

  useEffect(() => { void load(tab); }, [tab, load]);

  const onPaid = useCallback(() => { setIsPremium(true); setCheckout(null); }, []);
  async function unlock() {
    try { setCheckout(await checkoutFn()); } catch { setErrors((e) => ({ ...e, [tab]: m.payNotReady })); }
  }

  const active = TABS.find((x) => x.id === tab) ?? TABS[0]!;
  const locked = active.paid && !isPremium;
  const section = done[tab];

  return (
    <section className="tuvi-reading" aria-labelledby="life-h">
      <h2 id="life-h" className="sr-only">{lang === "vi" ? "Bài luận của bạn" : "Your reading"}</h2>
      <p className="reading-hint muted">{lang === "vi" ? "Vuốt sang để chọn phần bạn muốn xem →" : "Swipe to choose the part you want to read →"}</p>
      <div role="tablist" aria-label={lang === "vi" ? "Chọn phần muốn xem" : "Choose a part to read"} className="reading-tabs">
        {TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className="reading-tab" data-locked={(x.paid && !isPremium) || undefined} onClick={() => setTab(x.id)}>
            <span className="tier">{x.paid && !isPremium && <span aria-hidden="true" className="reading-lock">🔒</span>}{x.paid ? (lang === "vi" ? "Trả phí" : "Paid") : (lang === "vi" ? "Miễn phí" : "Free")}</span>
            <span>{lang === "vi" ? x.vi : x.en}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" lang={lang} aria-live="polite" className="reading-panel">
        {locked ? (
          <div className="paywall">
            <h3>{lang === "vi" ? active.vi : active.en}</h3>
            <p>{m.premiumPitch}</p>
            <p className="small muted">{m.priceLine(vnd(PREMIUM_PRICE_VND))}</p>
            <p className="small muted">{m.guaranteeLine}</p>
            {user ? <Button type="button" onClick={unlock}>{m.unlock}</Button> : <Button asChild><Link to="/login" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{m.signInFirst}</Link></Button>}
          </div>
        ) : tab === "match" ? (
          <MatchForm chart={chart} year={year} />
        ) : section ? (
          <Sections sections={[section]} />
        ) : errors[tab] ? (
          <div className="stack"><p role="alert">{errors[tab]}</p><Button type="button" variant="outline" onClick={() => void load(tab)}>{lang === "vi" ? "Thử lại" : "Try again"}</Button></div>
        ) : (
          <ReadingWait vi={lang === "vi"} />
        )}
      </div>

      {done["self"] && (
        <div className="master-cta">
          <p className="label master-cta-badge">{lang === "vi" ? "Thỉnh ý trực tiếp 1:1" : "Private 1-on-1 consultation"}</p>
          <h2>{lang === "vi" ? "Luận giải trực tiếp 1:1 cùng Đại Sư Vương Lộc" : "Direct consultation with Master Wang Lu"}</h2>
          <p className="small muted">{lang === "vi" ? "Đệ tử đời thứ 80 dòng Mao Sơn Thượng Thanh · Truyền nhân Manh Phái Bát Tự" : "80th-generation Maoshan Shangqing lineage · Inheritor of Traditional Mang Pai BaZi"}</p>
          <p>{lang === "vi" ? "Đứng trước ngã rẽ lớn về sự nghiệp, hôn nhân, tiền bạc hay gia đình? Mang 5 câu hỏi quan trọng nhất đến gặp Đại Sư và nhận câu trả lời rõ ràng cho chính lá số của bạn." : "Facing a big decision in career, marriage, money or family? Bring your 5 most important questions to the Master and get clear answers for your own chart."}</p>
          <ul className="master-cta-points">
            <li>{lang === "vi" ? "Gọi video riêng 60 phút" : "60-minute private video call"}</li>
            <li>{lang === "vi" ? "Có phiên dịch tiếng Việt suốt buổi" : "Vietnamese interpreter included — no Chinese needed"}</li>
            <li>{lang === "vi" ? "Lời khuyên cụ thể cho đúng hoàn cảnh của bạn" : "Concrete advice for your real situation"}</li>
          </ul>
          <Button asChild className="master-cta-btn"><Link to="/master">{lang === "vi" ? "Đặt lịch luận giải 1:1 cùng Đại Sư →" : "Book my private 1-on-1 session →"}</Link></Button>
        </div>
      )}
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
      {done["self"] && after}
    </section>
  );
}

function MatchForm({ chart, year }: { chart: TuviChart; year: number }) {
  const { t, lang } = useLanguage();
  const match = useServerFn(skillMatch);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [gender, setGender] = useState<"male" | "female">(chart.input.gender === "male" ? "female" : "male");
  const [result, setResult] = useState<{ title: string; lines: string[]; score: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!date) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const { buildChart } = await import("@/lib/tuvi/engine");
      const other = await buildChart({ name: "", gender, date, time, province: chart.input.province, lon: chart.input.lon, tz: chart.input.tz });
      const res = await match({ data: { a: factsOf(chart), b: factsOf(other), year, lang } });
      if (res.error) setError(res.error); else setResult(res);
    } catch { setError(lang === "vi" ? "Chưa xem được độ hợp, vui lòng thử lại." : "The compatibility check failed. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="stack" aria-labelledby="match-h">
      <h2 id="match-h">{t.matchTitle}</h2>
      <p className="muted">{t.matchIntro}</p>
      <form onSubmit={submit} className="stack">
        <label>{t.matchDate}<input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>{t.matchTime}<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <Choice label={t.matchGender} value={gender} set={setGender} options={[["male", t.tuviMale], ["female", t.tuviFemale]]} />
        <Button type="submit" disabled={busy}>{busy ? (lang === "vi" ? "Đang xem…" : "Checking…") : t.matchGo}</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <div lang={lang} role="status">
          {result.score !== null && <p><strong>{t.matchScore}: {result.score}/100.</strong></p>}
          <Sections sections={[{ id: "match", title: result.title, lines: result.lines }]} />
        </div>
      )}
    </div>
  );
}

const WAIT_STEPS = {
  en: ["Calculating your palaces…", "Consulting the rulebooks…", "Writing your reading…"],
  vi: ["Đang tính các cung…", "Đang tra sách luận giải…", "Đang viết bài luận…"],
};
function ReadingWait({ vi }: { vi: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => Math.min(n + 1, 2)), 5000); return () => clearInterval(t); }, []);
  const steps = vi ? WAIT_STEPS.vi : WAIT_STEPS.en;
  return (
    <div className="reading-wait" role="status" aria-live="polite">
      <span className="reading-ring" aria-hidden="true" />
      <p className="reading-step">{steps[i]}</p>
      <ol className="reading-dots" aria-hidden="true">{steps.map((_, n) => <li key={n} data-on={n <= i || undefined} />)}</ol>
    </div>
  );
}
