import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { palmText } from "@/i18n/palm";
import { PALM_TEST_OPEN } from "@/lib/palm/test-mode";
import { vnd } from "@/i18n/membership";
import { useAccount } from "@/data/auth";
import { analyzePalm, palmAccess, palmFullReading, palmTestReading, startPalmCheckout } from "@/data/palm.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { PALM_PRICE_VND } from "@/lib/membership";
import palmPhoto from "@/assets/palm-photo.jpg";
import { isEstimate, mirrorPath, tracePath, visibleTrace, type Anchors, type AnchorKey, type Traces } from "@/lib/palm/traces";
import { freeReading, fullReading, type PalmScan } from "@/lib/palm/engine";
import { photoIssue, type PhotoIssue } from "@/lib/palm/quality";
import { crossCheck } from "@/lib/palm/crosscheck";
import { TUVI_KEY } from "@/features/tuvi";
import { ShareReading } from "@/features/share";
import type { TuviInput } from "@/lib/tuvi/types";

const clipText = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const SCAN_KEY = "tuvi12:palm-scan";
const MIN_SCAN_MS = 5200;

/** Shrinks the photo in the browser (max 1280px JPEG) so only a small image is sent for scanning. */
/** Samples the shrunk photo's centre in greyscale to warn about dark, blown-out or flat shots before scanning. */
async function checkLight(dataUrl: string): Promise<PhotoIssue> {
  const img = await new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = dataUrl; });
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d")!;
  g.drawImage(img, img.width * 0.2, img.height * 0.2, img.width * 0.6, img.height * 0.6, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data;
  const lum: number[] = [];
  for (let i = 0; i < d.length; i += 4) lum.push(0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!);
  return photoIssue(lum);
}

/** Classical meaning shown when a crease is too faint to trace: the mount is read instead of drawing a guessed line. */
const FAINT_NOTE = {
  vi: "Đường chỉ mảnh/mờ: khí huyết thiên về linh hoạt, nghĩ nhiều chiều nhưng dễ hao tâm. Phần này luận theo độ đầy của gò và sắc khí lòng bàn tay.",
  en: "Fine/faint crease: a flexible, many-sided mind that tires easily. This part is read from the fullness of the mount and the palm's colour instead.",
} as const;

async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = url; });
    const k = Math.min(1, 1280 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally { URL.revokeObjectURL(url); }
}

/** Real palm photo used as the guide and the fallback map backdrop. */
function PalmPhoto({ className }: { className?: string }) {
  return <img src={palmPhoto} alt="" width={768} height={1024} loading="lazy" className={className} />;
}

type LineKey = "heart" | "head" | "life" | "fate";
/** Overlay paths in % of a 3:4 frame, traced on the reference palm photo. */
const LINE_PATHS: Record<LineKey, string> = {
  heart: "M20 52 C 32 48, 46 47, 62 47",
  head: "M68 53 C 52 55, 36 58, 22 62",
  life: "M67 54 C 54 60, 50 70, 55 79",
  fate: "M48 79 C 47 68, 46 57, 46 46",
};
const LINE_ORDER: LineKey[] = ["heart", "fate", "head", "life"];
const LINE_INFO: Record<LineKey, { vi: [string, string, string]; en: [string, string, string] }> = {
  heart: { vi: ["Tình Cảm", "Đường Tâm Đạo", "Chủ về tình duyên, hôn nhân và cách bạn yêu."], en: ["Love", "Heart line", "Governs romance, marriage and the way you love."] },
  fate: { vi: ["Sự Nghiệp", "Đường Định Mệnh", "Chủ về công danh, bước ngoặt nghề nghiệp và tiền tài."], en: ["Career", "Fate line", "Governs career, turning points and wealth."] },
  head: { vi: ["Trí Tuệ", "Đường Trí Đạo", "Chủ về tư duy, quyết đoán và tài mưu lược."], en: ["Wisdom", "Head line", "Governs thinking, judgement and strategy."] },
  life: { vi: ["Sinh Mệnh", "Đường Sinh Đạo", "Chủ về sức khỏe, sinh lực và những lần đổi đời."], en: ["Life", "Life line", "Governs health, vitality and life changes."] },
};

const ANCHOR_LABELS: Record<AnchorKey, { vi: string; en: string }> = {
  venus: { vi: "Gò Kim Tinh", en: "Venus mount" },
  fork: { vi: "Giao Trí – Sinh", en: "Head–Life fork" },
  xun: { vi: "Cung Tốn", en: "Xun palace" },
  li: { vi: "Cung Ly", en: "Li palace" },
};
const ANCHOR_FOR: Record<LineKey, AnchorKey> = { heart: "li", fate: "xun", head: "fork", life: "venus" };
const DEPTH_LABEL = { deep: { vi: "Sâu", en: "Deep" }, medium: { vi: "Vừa", en: "Medium" }, faint: { vi: "Mờ", en: "Faint" } } as const;

/** Interactive overlay: glowing lines over the palm photo, auto-playing until the reader taps one. */
function PalmMap({ photo, lang, texts, traces, anchors, hand }: { photo: string | null; lang: "vi" | "en"; texts: Partial<Record<LineKey, string>>; traces?: Traces; anchors?: Anchors; hand?: string }) {
  const [active, setActive] = useState<LineKey>("heart");
  const [ratio, setRatio] = useState<string | undefined>(undefined);
  // Traces only apply to the photo they were detected on; low-confidence lines are hidden instead of drawn off the crease.
  const own = Boolean(photo && traces);
  const guide = (k: LineKey) => (own && hand === "right" ? mirrorPath(LINE_PATHS[k]) : LINE_PATHS[k]);
  const traceOf = (k: LineKey) => (own ? visibleTrace(traces?.[k]) : undefined);
  const pathFor = (k: LineKey) => { const t = traceOf(k); return t ? tracePath(t.points) : own ? "" : guide(k); };
  const activeTrace = traceOf(active);
  const hidden = own && !activeTrace;
  const estimate = !own || (activeTrace ? isEstimate(activeTrace) : false);
  const anchor = own ? anchors?.[ANCHOR_FOR[active]] : undefined;
  const depth = activeTrace?.depth;
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActive((a) => LINE_ORDER[(LINE_ORDER.indexOf(a) + 1) % LINE_ORDER.length]), 3200);
    return () => clearInterval(id);
  }, [auto]);
  const info = LINE_INFO[active][lang];
  return (
    <section className="palm-map" aria-label={lang === "vi" ? "Bản đồ chỉ tay" : "Palm map"}>
      <div className="palm-map-tabs" role="tablist">
        {LINE_ORDER.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={active === k} data-line={k} className="palm-map-tab" onClick={() => { setAuto(false); setActive(k); }}>
            {LINE_INFO[k][lang][0]}
          </button>
        ))}
      </div>
      <div className="palm-map-frame" data-active={active} style={own && ratio ? { aspectRatio: ratio } : undefined}>
        <img src={photo ?? palmPhoto} alt="" className="palm-map-photo" onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth) setRatio(`${i.naturalWidth} / ${i.naturalHeight}`); }} />
        <svg className="palm-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {LINE_ORDER.map((k) => { const d = pathFor(k); return d ? <path key={k + (active === k ? "-on" : "")} d={d} data-line={k} className={[active === k ? "on" : "", own && isEstimate(traceOf(k)) ? "est" : ""].join(" ").trim()} /> : null; })}
        </svg>
        {anchor && (
          <div key={active} className="palm-anchor" data-line={active} style={{ left: `${anchor[0]}%`, top: `${anchor[1]}%` }}>
            <span className="palm-anchor-ring" /><span className="palm-anchor-label">{ANCHOR_LABELS[ANCHOR_FOR[active]][lang]}</span>
          </div>
        )}
        <span className="palm-map-tag" data-line={active}>{info[1]}{depth ? ` · ${DEPTH_LABEL[depth][lang]}` : ""}</span>
        {hidden ? <span className="palm-map-est" role="note">{lang === "vi" ? "Chỉ mờ · luận theo gò bàn tay" : "Faint crease · read from the mount"}</span>
          : estimate && <span className="palm-map-est" role="note">{lang === "vi" ? (own ? "≈ Ước tính · đường chỉ hơi mờ" : "≈ Vị trí minh họa") : (own ? "≈ Estimate · crease slightly faint" : "≈ Illustrative position")}</span>}
      </div>
      <div className="palm-map-copy" data-line={active} aria-live="polite">
        <p className="label">✦ {info[1]} · {info[0]}</p>
        <p className="muted small">{info[2]}</p>
        {hidden && <p className="palm-map-text">{FAINT_NOTE[lang]}</p>}
        {texts[active] && <p className="palm-map-text">{texts[active]}</p>}
      </div>
    </section>
  );
}

/** The cinematic scan: laser sweep, glowing crease traces, mount reticles and a live ticker. */
function ScanStage({ photo, lang }: { photo: string; lang: "vi" | "en" }) {
  const p = palmText(lang);
  const [step, setStep] = useState(0);
  useEffect(() => { const id = setInterval(() => setStep((s) => Math.min(s + 1, p.ticker.length - 1)), 1300); return () => clearInterval(id); }, [p.ticker.length]);
  const reticles = [
    { x: 30, y: 30, left: false, label: lang === "vi" ? "Cung Tốn · Tài Bạch" : "Xun · Wealth" },
    { x: 70, y: 44, left: true, label: lang === "vi" ? "Cung Ly · Danh Vọng" : "Li · Fame" },
    { x: 34, y: 74, left: false, label: lang === "vi" ? "Gò Kim Tinh · Sinh Khí" : "Venus · Vitality" },
  ];
  return (
    <div className="palm-scan" role="status" aria-live="polite">
      <div className="palm-scan-frame">
        <img src={photo} alt="" className="palm-scan-photo" />
        <div className="palm-scan-grid" />
        <svg className="palm-scan-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="ln ln-life" d={LINE_PATHS.life} />
          <path className="ln ln-head" d={LINE_PATHS.head} />
          <path className="ln ln-heart" d={LINE_PATHS.heart} />
          <path className="ln ln-fate" d={LINE_PATHS.fate} />
        </svg>
        {reticles.map((r, i) => (
          <div key={r.label} className="palm-reticle" data-side={r.left ? "left" : "right"} style={{ left: `${r.x}%`, top: `${r.y}%`, animationDelay: `${1.2 + i * 0.6}s` }}>
            <span className="palm-reticle-ring" /><span className="palm-reticle-label">{r.label}</span>
          </div>
        ))}
        <div className="palm-laser" />
      </div>
      <p className="label palm-scan-title">{p.scanning}</p>
      <ol className="palm-ticker">
        {p.ticker.map((t, i) => <li key={t} data-state={i < step ? "done" : i === step ? "now" : "next"}>{i < step ? "✓ " : i === step ? "◉ " : "○ "}{t}</li>)}
      </ol>
    </div>
  );
}

export function PalmPage() {
  const { lang } = useLanguage();
  const p = palmText(lang);
  const { user } = useAccount();
  const analyze = useServerFn(analyzePalm);
  const access = useServerFn(palmAccess);
  const full = useServerFn(palmFullReading);
  const testFull = useServerFn(palmTestReading);
  const checkoutFn = useServerFn(startPalmCheckout);
  const camRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scan, setScan] = useState<PalmScan | null>(null);
  const [error, setError] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [paid, setPaid] = useState<ReturnType<typeof fullReading> | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [pending, setPending] = useState<{ img: string; key?: string; issue: Exclude<PhotoIssue, null> } | null>(null);
  const [cross, setCross] = useState<ReturnType<typeof crossCheck> | "none" | null>(null);

  // The scan (no photo) is kept on this device so sign-in and payment never lose the reading.
  useEffect(() => { try { const s = localStorage.getItem(SCAN_KEY); if (s) setScan(JSON.parse(s)); } catch { /* ignore */ } }, []);
  useEffect(() => {
    if (!user) { setUnlocked(false); return; }
    void access().then((r) => setUnlocked(r.unlocked)).catch(() => setUnlocked(false));
  }, [user, access]);
  const loadFull = useCallback(async () => {
    if (!scan) return;
    const r = await (PALM_TEST_OPEN ? testFull : full)({ data: { scan, lang } }).catch(() => null);
    if (r && !r.locked) setPaid(r.reading);
  }, [scan, lang, full, testFull]);
  useEffect(() => { if ((PALM_TEST_OPEN || unlocked) && scan) void loadFull(); else setPaid(null); }, [unlocked, scan, loadFull]);

  const onFile = async (file?: File) => {
    if (!file) return;
    setError(""); setPaid(null);
    const img = await shrink(file).catch(() => null);
    const key = await file.arrayBuffer().then((b) => crypto.subtle.digest("SHA-256", b)).then((h) => Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, "0")).join("")).catch(() => undefined);
    if (!img) { setError(p.errFailed); return; }
    const issue = await checkLight(img).catch(() => null);
    if (issue) { setPending({ img, key, issue }); return; }
    await runScan(img, key);
  };
  const runScan = async (img: string, key?: string) => {
    setPending(null);
    setPhoto(img); setScanning(true); setScan(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    const started = Date.now();
    const r = await analyze({ data: { image: img, lang, key } }).catch(() => ({ error: "failed" as const, scan: null }));
    await new Promise((ok) => setTimeout(ok, Math.max(0, MIN_SCAN_MS - (Date.now() - started))));
    setScanning(false);
    if (r.error || !r.scan) { setError(r.error === "limit" ? p.errLimit : r.error === "not-palm" ? p.errNotPalm : p.errFailed); setPhoto(null); return; }
    setScan(r.scan);
    try { localStorage.setItem(SCAN_KEY, JSON.stringify(r.scan)); } catch { /* ignore */ }
  };
  // Tướng Mệnh Hợp Nhất: if a Tử Vi chart was made on this device, compare its Cục element with the palm.
  useEffect(() => {
    if (!scan) { setCross(null); return; }
    let raw: string | null = null;
    try { raw = sessionStorage.getItem(TUVI_KEY) ?? localStorage.getItem(TUVI_KEY); } catch { /* ignore */ }
    if (!raw) { setCross("none"); return; }
    let alive = true;
    void import("@/lib/tuvi/engine").then(({ buildChart }) => {
      const chart = buildChart(JSON.parse(raw!) as TuviInput);
      if (alive) setCross(crossCheck(freeReading(scan, lang).element.key, chart.bureau, lang) ?? "none");
    }).catch(() => alive && setCross("none"));
    return () => { alive = false; };
  }, [scan, lang]);
  const reset = () => { setScan(null); setPhoto(null); setPaid(null); try { localStorage.removeItem(SCAN_KEY); } catch { /* ignore */ } };
  const unlock = async () => { const c = await checkoutFn().catch(() => null); if (c) setCheckout(c); };

  // Phones open the camera directly; desktops only get a single upload button.
  const [mobile, setMobile] = useState(false);
  useEffect(() => { setMobile(window.matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)); }, []);
  const rememberReturn = () => { try { sessionStorage.setItem("star-notes:after-login", "/xem-chi-tay"); } catch { /* ignore */ } };
  const bridges = (
    <>
      <section className="palm-card palm-bridge">
        <h2 className="palm-h2">{p.bridgeTitle}</h2>
        <p className="muted">{p.bridgeBody}</p>
        <Button asChild className="cta-box"><Link to="/tu-vi">{p.bridgeCta}</Link></Button>
      </section>
      <section className="palm-card palm-bridge">
        <h2 className="palm-h2">{p.masterTitle}</h2>
        <p className="muted">{p.masterBody}</p>
        <Button asChild variant="outline"><Link to="/master">{p.masterCta}</Link></Button>
      </section>
    </>
  );

  const inputs = (
    <>
      <input ref={camRef} id="palm-camera" type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={albumRef} id="palm-album" type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
    </>
  );

  const ISSUE = {
    dark: { vi: "Ảnh hơi thiếu sáng nên đường chỉ khó thấy.", en: "The photo is a bit dark, so creases are hard to see." },
    bright: { vi: "Ảnh bị chói (đèn flash/nắng gắt) làm mất đường chỉ.", en: "The photo is blown out (flash or harsh light), hiding the creases." },
    flat: { vi: "Ảnh mờ hoặc thiếu tương phản, đường chỉ không rõ.", en: "The photo is blurry or flat, so the creases are unclear." },
  } as const;
  if (pending) return (
    <div className="page palm-page">{inputs}
      <section className="palm-card palm-bridge" role="alertdialog" aria-labelledby="palm-q-h">
        <img src={pending.img} alt="" style={{ position: "static", display: "block", width: "100%", maxHeight: 260, objectFit: "contain", borderRadius: "var(--radius)" }} />
        <h2 id="palm-q-h" className="palm-h2">{lang === "vi" ? "Kiểm tra ánh sáng" : "Light check"}</h2>
        <p className="muted">{ISSUE[pending.issue][lang]} {lang === "vi" ? "Chụp lại dưới ánh sáng trực diện để luận chính xác nhất, hoặc vẫn tiếp tục với ảnh này." : "Retake in direct, even light for the most accurate reading, or continue with this photo."}</p>
        <div className="palm-actions">
          <Button asChild className="cta-box"><label htmlFor={mobile ? "palm-camera" : "palm-album"}>{lang === "vi" ? "Chụp lại" : "Retake"}</label></Button>
          <Button type="button" variant="outline" onClick={() => void runScan(pending.img, pending.key)}>{lang === "vi" ? "Vẫn tiếp tục" : "Continue anyway"}</Button>
        </div>
      </section>
    </div>
  );

  if (scanning && photo) return <div className="page palm-page">{inputs}<ScanStage photo={photo} lang={lang} /></div>;

  if (!scan) {
    return (
      <div className="page palm-page">
        {inputs}
        <section className="palm-intro">
          <p className="label muted">{p.eyebrow}</p>
          <h1 className="palm-title">{p.title}</h1>
          <p className="muted">{p.lead}</p>
          <div className="palm-guide">
            <div className="palm-guide-frame">
              <PalmPhoto className="palm-guide-art" />
              <span className="palm-guide-hint">{lang === "vi" ? "Đặt lòng bàn tay vào khung, ngón tay xoè, đủ sáng" : "Fit your palm in the frame, fingers spread, good light"}</span>
            </div>
            <ol className="palm-tips"><li>{p.tip1}</li><li>{p.tip2}</li></ol>
          </div>
          {error && <p role="alert" className="palm-error">{error}</p>}
          {true ? (
            <div className="palm-actions">
              {mobile ? (
                <>
                  <Button asChild className="cta-box"><label htmlFor="palm-camera">{p.camera}</label></Button>
                  <Button asChild variant="outline"><label htmlFor="palm-album">{p.album}</label></Button>
                </>
              ) : (
                <Button type="button" className="cta-box" onClick={() => albumRef.current?.click()}>{p.upload}</Button>
              )}
            </div>
          ) : (
            <div className="palm-card palm-bridge">
              <h2 className="palm-h2">{p.gateTitle}</h2>
              <p className="muted">{p.gateBody}</p>
              <Button asChild className="cta-box"><Link to="/login" onClick={rememberReturn}>{p.gateCta}</Link></Button>
            </div>
          )}
          <p className="small muted">🔒 {p.privacy}</p>
        </section>
        {bridges}
      </div>
    );
  }

  const r = freeReading(scan, lang);
  const verdict = (k: string) => r.verdicts.find((v) => v.key === k)?.text;
  const paidLine = (k: LineKey) => paid?.lines.find((l) => l.id === k)?.items[0]?.text;
  const mapTexts: Partial<Record<LineKey, string>> = {
    heart: paidLine("heart") ?? verdict("love"),
    fate: paidLine("fate") ?? verdict("wealth"),
    head: paidLine("head"),
    life: paidLine("life") ?? verdict("health"),
  };
  return (
    <div className="page palm-page">
      {inputs}
      <PalmMap photo={photo} lang={lang} texts={mapTexts} traces={scan.traces} anchors={scan.anchors} hand={scan.hand} />
      <section className="palm-slip" aria-labelledby="palm-slip-h">
        <p className="label muted">{p.slip}</p>
        <h1 id="palm-slip-h" className="palm-slip-title">{r.slip}</h1>
        <p className="muted">{p.handType(r.element.main, r.element.second)} — {r.element.nature}.</p>
        <dl className="palm-verdicts">
          {r.verdicts.map((v) => <div key={v.key}><dt className="label">{v.label}</dt><dd>{v.text}</dd></div>)}
        </dl>
      </section>

      <section className="palm-card" aria-labelledby="palm-g-h">
        <h2 id="palm-g-h" className="palm-h2">{p.gauges}</h2>
        <ul className="palm-gauges">
          {r.scores.map((s) => (
            <li key={s.key} data-grade={s.grade}>
              <div className="palm-gauge-head"><span>{s.label}</span><span className="palm-badge">{s.gradeLabel}</span><strong>{s.score}</strong></div>
              <div className="palm-bar" aria-hidden="true"><span style={{ width: `${((s.score - 40) / 60) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        <p className="small muted">{p.legible(r.legible)}</p>
      </section>

      {paid ? (
        <>
          {paid.focus.length > 0 && <section className="palm-card"><h2 className="palm-h2">{p.focus}</h2><p>{paid.focus.join(" · ")}</p></section>}
          <section className="palm-card" aria-labelledby="palm-m-h">
            <h2 id="palm-m-h" className="palm-h2">{p.months}</h2>
            <ul className="palm-months">
              {paid.months.map((m) => (
                <li key={m.month} data-grade={m.grade}>
                  <div className="palm-gauge-head"><strong>{m.label}</strong><span className="palm-badge">{m.title}</span></div>
                  <p className="small muted">{p.from(m.from)} · {m.element}</p>
                  <p>{m.text}</p>
                  <p className="small"><b>{p.doIt}:</b> {m.good} · <b>{p.avoid}:</b> {m.avoid}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="palm-card">
            <h2 className="palm-h2">{p.stages}</h2>
            <ol className="palm-stages">{paid.stages.map((s) => <li key={s.span}><span className="label muted">{s.span}</span><strong>{s.title}</strong><p>{s.text}</p></li>)}</ol>
          </section>
          <section className="palm-card">
            <h2 className="palm-h2">{p.lines}</h2>
            <div className="palm-lines">
              {paid.lines.map((l) => (
                <details key={l.id} open={l.items.length > 0}>
                  <summary>{l.name}{l.items[0] ? ` — ${l.items[0].short}` : ""}</summary>
                  {l.items.length ? l.items.map((it) => <p key={it.id}>{it.text}</p>) : <p className="muted">{p.notSeen}</p>}
                </details>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="palm-lock rx-lock">
          <h2 className="palm-h2">{p.lockTitle}</h2>
          <p className="muted">{p.lockBody}</p>
          <ul className="palm-lock-list">{p.lockList.map((x) => <li key={x}>{x}</li>)}</ul>
          {user ? <Button type="button" className="cta-box rx-lock-cta" onClick={() => void unlock()}>{p.unlock(vnd(PALM_PRICE_VND))}</Button>
            : <Button asChild className="cta-box rx-lock-cta"><Link to="/login" onClick={rememberReturn}>{p.signIn}</Link></Button>}
        </section>
      )}

      {cross && (
        <section className="palm-card palm-bridge" aria-labelledby="palm-x-h">
          <p className="label muted">{lang === "vi" ? "Tướng Mệnh Hợp Nhất" : "Palm × Destiny"}</p>
          <h2 id="palm-x-h" className="palm-h2">{cross === "none" ? (lang === "vi" ? "Bàn tay định khí chất hiện tại · Lá số định vận mệnh cả đời" : "Your palm shows your present build · Your chart shows your lifelong course") : cross.title}</h2>
          {cross === "none" ? <>
            <p className="muted">{lang === "vi" ? "Nhập ngày giờ sinh để đối chiếu cốt tướng bàn tay với bản mệnh Tử Vi — xem hai thứ thuận hay nghịch nhau. Lập lá số xong, quay lại trang này là thấy kết quả." : "Enter your birth date and time to compare your hand with your Tử Vi destiny — whether they support or fight each other. After making your chart, come back here to see it."}</p>
            <Button asChild className="cta-box"><Link to="/tu-vi">{lang === "vi" ? "Nhập ngày giờ sinh để đối chiếu →" : "Add birth details to compare →"}</Link></Button>
          </> : <>
            <p className="small muted">{lang === "vi" ? `Cốt tướng ${cross.palm} · Bản mệnh (Cục) ${cross.chart}` : `Palm ${cross.palm} · Chart (Bureau) ${cross.chart}`}</p>
            <p>{cross.text}</p>
            <Button asChild variant="outline"><Link to="/tu-vi/la-so">{lang === "vi" ? "Xem toàn bộ Lá Số Tử Vi →" : "See your full Tử Vi chart →"}</Link></Button>
          </>}
        </section>
      )}

      <ShareReading kind="palm" prepare={async () => ({
        tier: "palm",
        chapters: [
          { title: clipText(r.slip, 80), bullets: r.verdicts.slice(0, 3).map((v) => clipText(`${v.label}: ${v.text}`, 180)), anchor: clipText(r.element.nature, 200) },
          { title: clipText(p.gauges, 80), bullets: [clipText(r.scores.map((s) => `${s.label} ${s.score}`).join(" · "), 180)], anchor: "" },
        ],
      })} />

      {bridges}

      <div className="palm-actions">
        <Button type="button" variant="outline" onClick={reset}>{p.again}</Button>
      </div>
      <p className="small muted palm-foot">{p.footer} {p.credit}</p>
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={() => { setCheckout(null); setUnlocked(true); }} />
    </div>
  );
}

/** Home page teaser card linking to the palm reading. */
export function PalmHomeCard() {
  const { lang } = useLanguage();
  const p = palmText(lang);
  return (
    <section className="palm-home" aria-labelledby="palm-home-h">
      <div className="palm-home-art">
        <PalmPhoto className="palm-home-photo" />
        <svg className="palm-map-lines palm-home-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {LINE_ORDER.map((k) => <path key={k} d={LINE_PATHS[k]} data-line={k} />)}
        </svg>
        <div className="palm-laser" />
      </div>
      <div className="palm-home-copy">
        <p className="label muted">{p.eyebrow}</p>
        <h2 id="palm-home-h" className="palm-h2">{p.homeTitle}</h2>
        <p className="muted">{p.title}</p>
        <Button asChild className="cta-box"><Link to="/xem-chi-tay">{p.homeCta}</Link></Button>
      </div>
    </section>
  );
}
