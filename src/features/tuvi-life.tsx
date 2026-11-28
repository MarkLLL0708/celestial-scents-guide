import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MasterCta } from "@/features/master-cta";
import { ShareReading } from "@/features/share";
import { buildShareChapters } from "@/lib/shareSummary";
import { AltarInvite } from "@/features/incense";
import { ReadingGuarantee } from "@/features/reading-guarantee";
import { Prescription } from "@/features/prescription";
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

import { BirthTimeInput } from "@/features/tuvi";
import { birthTimeReady, estimatedTime, type BirthTimeSource } from "@/lib/tuvi/birth-time";
import { birthTimeText } from "@/i18n/birth-time";

interface Section { id: string; title: string; lines: string[] }

/** Calculated chart facts only — no name, birth date or place leaves the browser. */
export function factsOf(c: TuviChart) {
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

export function Sections({ sections }: { sections: Section[] }) {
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
  { id: "siblings", paid: true, en: "Siblings & partnerships", vi: "Huynh đệ & hợp tác làm ăn" },
  { id: "children", paid: true, en: "Children", vi: "Con cái" },
  { id: "travel", paid: true, en: "Travel & relocation", vi: "Xuất hành & định cư" },
  { id: "network", paid: true, en: "Benefactors & social circle", vi: "Quý nhân & bạn bè" },
  { id: "property", paid: true, en: "Property & real estate", vi: "Nhà đất" },
  { id: "inner", paid: true, en: "Inner peace & wellbeing", vi: "Phúc đức & tinh thần" },
  { id: "parents", paid: true, en: "Parents & mentors", vi: "Cha mẹ & bề trên" },
  { id: "match", paid: true, en: "Partner compatibility", vi: "Độ hợp với người ấy" },
];
const CTX = { rel: "unspecified", work: "unspecified", health: "unspecified" };
type Same = { birthOrder?: string; father?: string; mother?: string; spouse?: string };
const SAME_KEY = "star-notes:same-birth";
const cacheKey = (c: TuviChart, lang: string, id: string, same: Same = {}) => `star-notes:reading:v9:${JSON.stringify(c.input)}|${JSON.stringify(same)}|${lang}|${id}`;
const ZODIAC: [string, string, string][] = [["rat","Rat","Tý"],["ox","Ox","Sửu"],["tiger","Tiger","Dần"],["cat","Cat / Rabbit","Mão"],["dragon","Dragon","Thìn"],["snake","Snake","Tỵ"],["horse","Horse","Ngọ"],["goat","Goat","Mùi"],["monkey","Monkey","Thân"],["rooster","Rooster","Dậu"],["dog","Dog","Tuất"],["pig","Pig","Hợi"]];
const ORDER: [string, string, string][] = [["only","Only child","Con một"],["eldest","Eldest","Con cả"],["middle","Middle","Con giữa"],["youngest","Youngest","Con út"],["elder-twin","Elder twin","Song sinh – anh/chị"],["younger-twin","Younger twin","Song sinh – em"]];
function SameBirthForm({ value, onSave }: { value: Same; onSave: (v: Same) => void }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const [v, setV] = useState<Same>(value);
  useEffect(() => setV(value), [value]);
  const pick = (k: keyof Same, label: string, opts: [string, string, string][]) => (
    <label className="same-field"><span className="small">{label}</span>
      <select className="input" value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value || undefined })}>
        <option value="">{vi ? "Không rõ / bỏ qua" : "Not sure / skip"}</option>
        {opts.map(([id, en, vn]) => <option key={id} value={id}>{vi ? vn : en}</option>)}
      </select>
    </label>
  );
  return (
    <details className="same-birth">
      <summary>{vi ? "Trùng ngày giờ sinh với người khác? Thêm chi tiết (không bắt buộc)" : "Share a birth time with someone? Add details (optional)"}</summary>
      <p className="small muted">{vi ? "Hai người sinh cùng giờ, cùng nơi có lá số giống nhau. Các chi tiết này giúp tách hai người. Bỏ trống nếu không rõ – chúng tôi sẽ không đoán." : "Two people born at the same time and place share one chart. These details tell them apart. Leave blank if unsure – we never guess."}</p>
      <div className="same-grid">
        {pick("birthOrder", vi ? "Thứ tự sinh" : "Birth order", ORDER)}
        {pick("father", vi ? "Tuổi của bố" : "Father's zodiac", ZODIAC)}
        {pick("mother", vi ? "Tuổi của mẹ" : "Mother's zodiac", ZODIAC)}
        {pick("spouse", vi ? "Tuổi vợ/chồng" : "Spouse's zodiac", ZODIAC)}
      </div>
      <Button type="button" variant="secondary" onClick={() => onSave(Object.fromEntries(Object.entries(v).filter(([, x]) => x)) as Same)}>{vi ? "Cập nhật bài luận" : "Update my reading"}</Button>
    </details>
  );
}
function cached(key: string): Section | null { try { const r = sessionStorage.getItem(key); return r ? JSON.parse(r) as Section : null; } catch { return null; } }

function ChapterTabs({ lang, tab, setTab, isPremium }: { lang: string; tab: string; setTab: (id: string) => void; isPremium: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = track.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);
  useEffect(() => { const el = track.current; if (!el) return; measure(); if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect(); }, [measure]);
  const move = (dir: number) => { const el = track.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" }); };
  const free = TABS.filter((x) => !x.paid).length;
  const vi = lang === "vi";
  return (
    <div className="chapter-nav">
      <p className="reading-hint muted">{vi ? `${TABS.length} phần: ${free} miễn phí, ${TABS.length - free} chuyên sâu. Bấm mũi tên để xem thêm.` : `${TABS.length} chapters: ${free} free, ${TABS.length - free} in-depth. Use the arrows to see more.`}</p>
      <div className="chapter-track" data-start={edge.start || undefined} data-end={edge.end || undefined}>
        <button type="button" className="chapter-arrow prev" aria-label={vi ? "Xem các phần trước" : "Previous chapters"} disabled={edge.start} onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
        <div ref={track} onScroll={measure} role="tablist" aria-label={vi ? "Chọn phần muốn xem" : "Choose a part to read"} className="reading-tabs">
          {TABS.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className="reading-tab" data-locked={(x.paid && !isPremium) || undefined}
              onClick={(e) => { setTab(x.id); e.currentTarget.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" }); }}>
              <span className="tier">{x.paid && !isPremium && <span aria-hidden="true" className="reading-lock">🔒</span>}{x.paid ? (vi ? "Trả phí" : "Paid") : (vi ? "Miễn phí" : "Free")}</span>
              <span>{vi ? x.vi : x.en}</span>
            </button>
          ))}
        </div>
        <button type="button" className="chapter-arrow next" aria-label={vi ? "Xem thêm các phần" : "More chapters"} disabled={edge.end} onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}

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
  const [same, setSame] = useState<Same>({});
  useEffect(() => { try { const r = sessionStorage.getItem(SAME_KEY); if (r) setSame(JSON.parse(r)); } catch { /* ignore */ } }, []);
  const saveSame = useCallback((v: Same) => { setSame(v); try { sessionStorage.setItem(SAME_KEY, JSON.stringify(v)); } catch { /* ignore */ } }, []);

  useEffect(() => {
    if (!user) { setIsPremium(false); return; }
    void membership().then((r) => setIsPremium(r.premium)).catch(() => setIsPremium(false));
  }, [user, membership]);

  // Readings are kept per chart + language in this browser tab, so they never vanish on refresh or sign-in.
  useEffect(() => {
    const found: Record<string, Section> = {};
    for (const x of TABS) { const c = cached(cacheKey(chart, lang, x.id, same)); if (c) found[x.id] = c; }
    setDone(found); setErrors({});
  }, [chart, lang, same]);

  const langRef = useRef(lang);
  langRef.current = lang;
  const load = useCallback(async (id: string) => {
    const t = TABS.find((x) => x.id === id);
    const bk = `${lang}:${id}`;
    if (!t || id === "match" || done[id] || busy[bk]) return;
    if (t.paid && !isPremium) return;
    setBusy((b) => ({ ...b, [bk]: true })); setErrors((e) => ({ ...e, [id]: "" }));
    try {
      const payload = { data: { facts: factsOf(chart), ctx: { ...CTX, year, same }, lang, topic: id } };
      const res = await (t.paid ? readPremium(payload) : read(payload));
      const sec = res.sections[0];
      if (sec) {
        const s: Section = { ...sec, title: lang === "vi" ? t.vi : t.en };
        try { sessionStorage.setItem(cacheKey(chart, lang, id, same), JSON.stringify(s)); } catch { /* storage full */ }
        if (langRef.current === lang) setDone((d) => ({ ...d, [id]: s }));
      } else setErrors((e) => ({ ...e, [id]: res.error ?? "" }));
    } catch {
      setErrors((e) => ({ ...e, [id]: lang === "vi" ? "Chưa viết được bài luận, vui lòng thử lại." : "The reading could not be written. Please try again." }));
    } finally { setBusy((b) => ({ ...b, [bk]: false })); }
  }, [chart, lang, year, same, done, busy, isPremium, read, readPremium]);

  useEffect(() => { void load(tab); }, [tab, load]);

  /** Start writing the other free chapters at the same time as the open one, so switching tabs is instant. */
  const prefetched = useRef("");
  useEffect(() => {
    const sig = `${lang}|${year}|${JSON.stringify(same)}|${JSON.stringify(factsOf(chart)).length}`;
    if (prefetched.current === sig) return;
    prefetched.current = sig;
    for (const x of TABS) if (!x.paid && x.id !== "match" && x.id !== tab && !done[x.id]) void load(x.id);
  }, [done, tab, load, lang, year, same, chart]);

  const onPaid = useCallback(() => { setIsPremium(true); setCheckout(null); }, []);

  /** Free shares cover the 4 free chapters (written now if missing); premium shares add every unlocked chapter. */
  const prepareShare = useCallback(async () => {
    // Instant: share only chapters already written on screen (never wait for the writer).
    const all: Record<string, Section> = { ...done };
    const want = TABS.filter((x) => x.id !== "match" && (!x.paid || isPremium));
    const secs = want.map((x) => all[x.id]).filter((s): s is Section => Boolean(s));
    return { tier: isPremium ? "premium" as const : "free" as const, chapters: buildShareChapters(secs, isPremium ? 1 : 2) };
  }, [done, isPremium]);
  async function unlock() {
    try { setCheckout(await checkoutFn()); } catch { setErrors((e) => ({ ...e, [tab]: m.payNotReady })); }
  }

  const active = TABS.find((x) => x.id === tab) ?? TABS[0]!;
  const locked = active.paid && !isPremium;
  const section = done[tab];

  return (
    <section className="tuvi-reading" aria-labelledby="life-h">
      <h2 id="life-h" className="sr-only">{lang === "vi" ? "Bài luận của bạn" : "Your reading"}</h2>
      <SameBirthForm value={same} onSave={saveSame} />
      <ChapterTabs lang={lang} tab={tab} setTab={setTab} isPremium={isPremium} />

      <div role="tabpanel" lang={lang} aria-live="polite" className="reading-panel">
        {locked ? (
          <div className="paywall">
            <h3>{lang === "vi" ? active.vi : active.en}</h3>
            <p>{m.premiumPitch}</p>
            <p className="small muted">{m.priceLine(vnd(PREMIUM_PRICE_VND))}</p>
            <p className="small muted">{m.guaranteeLine}</p>
            {user ? <Button type="button" className="cta-box" onClick={unlock}>{m.unlock}</Button> : <Button asChild className="cta-box"><Link to="/login" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{m.signInFirst}</Link></Button>}
          </div>
        ) : tab === "match" ? (
          <MatchForm chart={chart} year={year} />
        ) : section ? (
          <><Sections sections={[section]} /><AltarInvite />{done["self"] && <><Prescription chart={chart} unlocked={isPremium} onUnlock={() => { const p = TABS.find((x) => x.paid); if (p) { setTab(p.id); window.scrollTo({ top: 0, behavior: "smooth" }); } }} />{isPremium ? <ReadingGuarantee /> : <MasterCta />}</>}<ShareReading prepare={prepareShare} /></>
        ) : errors[tab] ? (
          <div className="stack"><p role="alert">{errors[tab]}</p><Button type="button" variant="outline" onClick={() => void load(tab)}>{lang === "vi" ? "Thử lại" : "Try again"}</Button></div>
        ) : (
          <ReadingWait vi={lang === "vi"} />
        )}
      </div>

      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={onPaid} />
      {done["self"] && after}
    </section>
  );
}

export function MatchForm({ chart, year }: { chart: TuviChart; year: number }) {
  const { t, lang } = useLanguage();
  const match = useServerFn(skillMatch);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [timeSource, setTimeSource] = useState<BirthTimeSource>("exact");
  const [gender, setGender] = useState<"male" | "female">(chart.input.gender === "male" ? "female" : "male");
  const [result, setResult] = useState<{ title: string; lines: string[]; score: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  type MatchPayload = { a: ReturnType<typeof factsOf>; b: ReturnType<typeof factsOf>; year: number };
  type MatchResult = { title: string; lines: string[]; score: number | null };
  const last = useRef<MatchPayload | null>(null);
  const byLanguage = useRef<Partial<Record<"en" | "vi", MatchResult>>>({});
  const sequence = useRef(0);
  const currentLanguage = useRef(lang);
  currentLanguage.current = lang;
  const readMatch = useCallback(async (payload: MatchPayload, language: "en" | "vi") => {
    const request = ++sequence.current;
    const hit = byLanguage.current[language];
    setError(null); setResult(hit ?? null); setBusy(!hit);
    if (hit) return;
    try {
      const res = await match({ data: { ...payload, lang: language } });
      if (request !== sequence.current || language !== currentLanguage.current) return;
      if (res.error) setError(res.error);
      else { byLanguage.current[language] = res; setResult(res); }
    } catch {
      if (request === sequence.current) setError(language === "vi" ? "Chưa xem được độ hợp, vui lòng thử lại." : "The compatibility check failed. Please try again.");
    } finally { if (request === sequence.current) setBusy(false); }
  }, [match]);
  useEffect(() => {
    sequence.current++; last.current = null; byLanguage.current = {};
    setResult(null); setError(null); setBusy(false);
  }, [date, time, timeSource, gender, chart, year]);
  useEffect(() => {
    if (last.current) void readMatch(last.current, lang);
  }, [lang, readMatch]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!birthTimeReady(time, timeSource)) { setError("birth-time"); return; }
    if (!date) return;
    setBusy(true); setError(null); setResult(null);
    const request = ++sequence.current;
    try {
      const { buildChart } = await import("@/lib/tuvi/engine");
      const other = await buildChart({ name: "", gender, date, time, province: chart.input.province, lon: chart.input.lon, tz: chart.input.tz });
      if (request !== sequence.current) return;
      last.current = { a: factsOf(chart), b: factsOf(other), year }; byLanguage.current = {};
      await readMatch(last.current, currentLanguage.current);
    } catch {
      if (request === sequence.current) { setError(lang === "vi" ? "Chưa xem được độ hợp, vui lòng thử lại." : "The compatibility check failed. Please try again."); setBusy(false); }
    }
  }
  return (
    <div className="stack" aria-labelledby="match-h">
      <h2 id="match-h">{t.matchTitle}</h2>
      <p className="muted">{t.matchIntro}</p>
      <form onSubmit={submit} className="stack">
        <label>{t.matchDate}<input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <BirthTimeInput input={{ ...chart.input, name: "", date, time, timeSource, gender }} onChange={(next, source) => { setTime(next); setTimeSource(source); }} />
        <Choice label={t.matchGender} value={gender} set={setGender} options={[["male", t.tuviMale], ["female", t.tuviFemale]]} />
        <Button type="submit" disabled={busy}>{busy ? (lang === "vi" ? "Đang xem…" : "Checking…") : t.matchGo}</Button>
      </form>
      {error && <p role="alert">{error === "birth-time" ? birthTimeText(lang).missing : error}</p>}
      {result && (
        <div lang={lang} role="status">
          {(estimatedTime(timeSource) || estimatedTime(chart.input.timeSource)) && <p className="small muted">{birthTimeText(lang).estimate}</p>}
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
