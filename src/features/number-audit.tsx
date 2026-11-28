import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { numberReading } from "@/data/skill-reading.functions";
import { factsOf, Sections } from "@/features/tuvi-life";
import { BirthTimeInput, TUVI_KEY } from "@/features/tuvi";
import { safeSet } from "@/data/api";
import type { NumberKind } from "@/lib/numbers/bacuc";
import { AltarInvite } from "@/features/incense";
import { ShareReading } from "@/features/share";
import { buildShareChapters } from "@/lib/shareSummary";

import { birthTimeReady, estimatedTime, type BirthTimeSource } from "@/lib/tuvi/birth-time";
import { birthTimeText } from "@/i18n/birth-time";

/** Home-page 4-digit number check. Birth details stay in the browser; only calculated chart facts are sent. */
export function NumberAudit() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const read = useServerFn(numberReading);
  const [kind, setKind] = useState<NumberKind>("phone");
  const [digits, setDigits] = useState("");
  const [f, setF] = useState({ name: "", gender: "female" as "male" | "female", date: "", time: "", timeSource: "exact" as BirthTimeSource, province: "ha-noi" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ title: string; lines: string[] } | null>(null);
  const last = useRef<Omit<Parameters<typeof read>[0]["data"], "lang"> | null>(null);
  const byLang = useRef<Partial<Record<"en" | "vi", { title: string; lines: string[] }>>>({});
  // Switching language re-writes the same number reading in the new language (cached per language).
  useEffect(() => {
    const req = last.current;
    if (!req) return;
    const hit = byLang.current[lang];
    if (hit) { setResult(hit); return; }
    let alive = true;
    setBusy(true); setError(null); setResult(null);
    read({ data: { ...req, lang } })
      .then((res) => { if (!alive) return; if (res.error) setError(res.error); else { byLang.current[lang] = res; setResult(res); } })
      .catch(() => alive && setError(lang === "vi" ? "Chưa xem được số này, vui lòng thử lại." : "The number check failed. Please try again."))
      .finally(() => alive && setBusy(false));
    return () => { alive = false; };
  }, [lang, read]);
  const kinds: [NumberKind, string][] = [["phone", vi ? "Sim điện thoại" : "Phone number"], ["car", vi ? "Biển số xe" : "Car plate"], ["home", vi ? "Số nhà / căn hộ" : "Home / unit no."]];

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!birthTimeReady(f.time, f.timeSource)) { setError("birth-time"); return; }
    if (!/^\d{4}$/.test(digits) || !f.date) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const p = PROVINCES.find((x) => x.id === f.province) ?? PROVINCES[0]!;
      const input = { ...f, name: f.name.trim(), province: p.id, lon: p.lon };
      const { buildChart } = await import("@/lib/tuvi/engine");
      const chart = buildChart(input);
      safeSet(TUVI_KEY, JSON.stringify(input));
      const req = { facts: factsOf(chart), digits, kind, year: new Date().getFullYear() };
      last.current = req; byLang.current = {};
      const res = await read({ data: { ...req, lang } });
      if (res.error) setError(res.error); else { byLang.current[lang] = res; setResult(res); }
    } catch { setError(vi ? "Chưa xem được số này, vui lòng thử lại." : "The number check failed. Please try again."); }
    finally { setBusy(false); }
  }
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  return (
    <div id="number-check" className="master-cta number-audit">
      <p className="label master-cta-badge">{vi ? "Xem phong thủy 4 số cuối" : "Lucky number check"}</p>
      <h2>{vi ? "4 số cuối của bạn hợp hay khắc?" : "Do your last 4 digits work for you?"}</h2>
      <p>{vi ? "Nhập 4 số cuối sim, biển số xe hoặc số nhà kèm ngày giờ sinh. Biết ngay số này giúp bạn giữ tiền, gặp quý nhân, êm ấm gia đạo — hay đang kéo xui, hao tài. Kèm gợi ý đuôi số hợp mệnh hơn." : "Enter the last 4 digits of your phone, car plate or home number with your birth details. See whether it brings money, career, love or trouble — and which endings suit you better."}</p>
      <form onSubmit={submit} className="stack">
        <div className="number-kinds" role="radiogroup" aria-label={vi ? "Loại số" : "Number type"}>
          {kinds.map(([k, label]) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? "number-kind is-on" : "number-kind"} onClick={() => setKind(k)}>{label}</button>
          ))}
        </div>
        <label>{vi ? "4 số cuối" : "Last 4 digits"}
          <input className="input number-digits" inputMode="numeric" pattern="\d{4}" maxLength={4} required placeholder="0000" value={digits} onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 4))} />
        </label>
        <div className="number-grid">
          <label>{vi ? "Tên" : "Name"}<input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label>{vi ? "Giới tính" : "Gender"}
            <select className="input" value={f.gender} onChange={(e) => set("gender", e.target.value as "male" | "female")}>
              <option value="female">{vi ? "Nữ" : "Female"}</option><option value="male">{vi ? "Nam" : "Male"}</option>
            </select>
          </label>
          <label>{vi ? "Ngày sinh" : "Birth date"}<input className="input" type="date" required value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
          <BirthTimeInput input={f} onChange={(time, timeSource) => { setF((x) => ({ ...x, time, timeSource })); last.current = null; byLang.current = {}; setResult(null); setError(null); }} />
          <label>{vi ? "Nơi sinh" : "Birthplace"}
            <select className="input" value={f.province} onChange={(e) => set("province", e.target.value)}>
              {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
        <Button type="submit" className="master-cta-btn" disabled={busy}>{busy ? (vi ? "Đang luận số…" : "Reading your number…") : (vi ? "Luận số ngay →" : "Check my number →")}</Button>
      </form>
      {error && <p role="alert">{error === "birth-time" ? birthTimeText(lang).missing : error}</p>}
      {result && (
        <div className="stack" role="status" lang={lang}>
          {estimatedTime(f.timeSource) && <p className="small muted">{birthTimeText(lang).estimate}</p>}
          <Sections sections={[{ id: "number", title: result.title, lines: result.lines }]} />
          <ShareReading key={result.title + result.lines.length} kind="number" prepare={async () => ({ tier: "number" as const, chapters: buildShareChapters([{ title: result.title, lines: result.lines }], 3) })} />
          <div className="number-bridge">
            <p className="label master-cta-badge">{vi ? "Số chỉ là trợ lực, gốc vẫn là lá số" : "A number is only a tool"}</p>
            <p>{vi ? "Lá số Tử Vi của bạn đã lập xong. Xem rõ công danh, tiền bạc, tình duyên theo giờ sinh bạn đã chọn." : "Your Tử Vi chart is already calculated. See your full career, money and love reading from your selected birth time."}</p>
            <Button asChild className="master-cta-btn cta-box"><Link to="/tu-vi/la-so">{vi ? "Xem trọn lá số →" : "View my full chart reading →"}</Link></Button>
          </div>
          <AltarInvite />
        </div>
      )}
    </div>
  );
}
