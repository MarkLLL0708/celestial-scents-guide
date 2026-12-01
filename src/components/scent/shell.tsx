import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, HelpCircle, Orbit, User, X, Menu } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import * as api from "@/data/api";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useStore } from "@/data/context";
import { Logo } from "./artwork";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/data/auth";
function AuthLink() {
  const { t } = useLanguage();
  const router = useRouter();
  const [signed, setSigned] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSigned(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSigned(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!signed) return <Link to="/login" className="label header-auth">{t.login}</Link>;
  return <Button variant="text" className="label header-auth" onClick={async () => { await supabase.auth.signOut(); void router.navigate({ to: "/", replace: true }); }}>{t.logout}</Button>;
}
export function PageBack() {
  const router = useRouter();
  const { t } = useLanguage();
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path === "/" || path === "/chart/new" || path.includes("/read/")) return null;
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1100px] px-6 py-3">
      <Button
        variant="text"
        aria-label={t.back}
        title={t.back}
        onClick={() => {
          if (router.history.canGoBack()) router.history.back();
          else void router.navigate({ to: "/" });
        }}
      >
        <ArrowLeft size={20} aria-hidden="true" /> {t.back}
      </Button>
    </div>
  );
}
export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div className="language" role="group" aria-label={t.language}>
      <Button
        variant="text"
        className="lang-button"
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        EN
      </Button>
      <span className="small muted" aria-hidden="true">
        /
      </span>
      <Button
        variant="text"
        className="lang-button"
        aria-pressed={lang === "vi"}
        onClick={() => setLang("vi")}
      >
        VI
      </Button>
    </div>
  );
}
const tabs = [
  { to: "/tu-vi", key: "tabChart", nav: "navChart", match: "/tu-vi", Icon: Orbit },
  { to: "/qa", key: "tabRituals", nav: "navRituals", match: "/qa", Icon: HelpCircle },
] as const;
function useNav() {

  const path = useRouterState({ select: (s) => s.location.pathname });
  return tabs.map((tab) => ({
    ...tab,
    href: tab.to,
    active: path.startsWith(tab.match),
  }));
}
export function Header() {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [path]);
  const vi = lang === "vi";
  const { user } = useAccount();
  const owner = user?.email?.toLowerCase() === "marklyy0708@gmail.com";
  const links = [
    { href: "/tu-vi", label: vi ? "Lá Số Tử Vi" : "Tử Vi Birth Chart", sub: vi ? "Luận giải lá số của bạn" : "Your chart, read plainly" },
    { href: "/xem-chi-tay", label: vi ? "Xem Chỉ Tay" : "Palm Reading", sub: vi ? "Chụp ảnh bàn tay, luận vận khí" : "Snap your palm, read your luck" },
    { href: "/#number-check", label: vi ? "Phong Thủy 4 Số Cuối" : "Lucky Number Check", sub: vi ? "Sim, biển số xe, số nhà" : "Phone, car plate, home number" },
    { href: "/master", label: vi ? "Đại Sư Vương Lộ" : "Grand Master Wang Lu", sub: vi ? "Đặt lịch tư vấn riêng" : "Book a private session" },
    { href: "/qa", label: vi ? "Hỏi & Đáp" : "Questions & Answers", sub: vi ? "Phương pháp, Đại Sư, thanh toán" : "Method, masters, payment" },
    { href: "/contact", label: vi ? "Liên Hệ" : "Contact Us", sub: vi ? "Trả lời ngay, hỗ trợ qua email" : "Instant answer, email follow-up" },
    // Menu visibility only; the dashboard itself verifies the admin role on the server.
    owner
      ? { href: "/admin", label: "Admin Dashboard", sub: vi ? "Đơn hàng, hoàn tiền, link bán hàng" : "Orders, refunds, sales links" }
      : { href: "/you", label: vi ? "Tài Khoản" : "My Account", sub: vi ? "Lá số đã lưu, gói thành viên" : "Saved charts and membership" },
  ];
  return (
    <header className="site-header">
      <Link to="/" className="wordmark">
        <Logo />
        {t.brand}
      </Link>
      <Link to="/" className="label mobile-wordmark">
        {t.brand}
      </Link>
      <div className="header-tools">
        <LanguageToggle />
        <AuthLink />
        <Link to={owner ? "/admin" : "/you"} className="cart-link" aria-label={owner ? "Admin Dashboard" : t.navYou}>
          <User size={19} />
        </Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button type="button" className="menu-trigger" aria-label={vi ? "Mở menu" : "Open menu"}>
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="menu-overlay" />
            <Dialog.Content className="menu-drawer" aria-describedby={undefined}>
              <div className="menu-drawer-head">
                <Dialog.Title className="label">{t.brand}</Dialog.Title>
                <Dialog.Close className="menu-trigger" aria-label={t.close}>
                  <X size={22} strokeWidth={1.5} />
                </Dialog.Close>
              </div>
              <nav aria-label={t.tabsLabel} className="menu-links">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    to={l.href.split("#")[0] || "/"}
                    hash={l.href.includes("#") ? l.href.split("#")[1] : undefined}
                    preload="intent"
                    onClick={() => setOpen(false)}
                    aria-current={path === l.href ? "page" : undefined}
                  >
                    <span className="menu-link-title">{l.label}</span>
                    <span className="menu-link-sub">{l.sub}</span>
                  </Link>
                ))}
                <a
                  href="#assistant"
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    try { localStorage.removeItem("sn:chat-fab"); } catch { /* ignore */ }
                    window.dispatchEvent(new Event("sn:open-chat"));
                  }}
                >
                  <span className="menu-link-title">{vi ? "Trợ lý AI Star Notes" : "Star Notes AI Assistant"}</span>
                  <span className="menu-link-sub">{vi ? "Hỏi nhanh về lá số, thanh toán" : "Quick help with chart and payment"}</span>
                </a>
              </nav>
              <div className="menu-drawer-foot">
                <LanguageToggle />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
export function TabBar() {
  const { t } = useLanguage();
  const nav = useNav();
  return (
    <nav className="tab-bar" aria-label={t.tabsLabel}>
      {nav.map((n) => (
        <Link
          key={n.to}
          to={n.href}
          className={`label tab ${n.active ? "tab-active" : ""}`}
          aria-current={n.active ? "page" : undefined}
        >
          <n.Icon size={24} strokeWidth={1.25} aria-hidden="true" />
          <span>{t[n.key]}</span>
        </Link>
      ))}
    </nav>
  );
}
export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <p className="muted">{t.disclaimer}</p>
      <LanguageToggle />
    </footer>
  );
}
export function Toast() {
  const { notice, dismiss } = useStore();
  const { t } = useLanguage();
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismiss, 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  return notice ? (
    <div className="toast-stack">
      <div className="toast-item" role={notice.kind === "error" ? "alert" : "status"}>
        <p className="small">{notice.text}</p>
        <Button variant="text" size="icon" aria-label={t.close} onClick={dismiss}>
          <X size={18} />
        </Button>
      </div>
    </div>
  ) : null;
}

/** Diagnostics shown only with ?debug=1. Shows no birth details, only ids, timings and errors. */
export function DebugPanel() {
  const href = useRouterState({ select: (s) => s.location.href });
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const [start] = useState(() => (typeof performance === "undefined" ? 0 : performance.now()));
  const [nav, setNav] = useState<string[]>([]);
  useEffect(() => {
    setOpen(new URLSearchParams(window.location.search).get("debug") === "1" || sessionStorageFlag());
    setNav((n) => [`${Math.round(performance.now() - start)}ms ${window.location.pathname}`, ...n].slice(0, 6));
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [href, start]);
  if (!open) return null;
  return (
    <aside className="debug-panel small" aria-label="Debug">
      <p>chart: {api.currentChartId()}</p>
      <p>storage: {api.storageEngine}</p>
      {nav.map((n) => <p key={n}>{n}</p>)}
      {api.debugLog.map((l) => <p key={l.at + l.msg}>{l.at} {l.msg}</p>)}
    </aside>
  );
}
function sessionStorageFlag() {
  if (new URLSearchParams(window.location.search).get("debug") === "1") api.safeSet("natal-notes:debug", "1");
  return api.safeGet("natal-notes:debug") === "1";
}

/** Small dismissible tip on phones: the full chart reads best on a computer. */
export function DesktopTip() {
  const { lang } = useLanguage();
  const [show, setShow] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => { setShow(api.safeGet("sn:desktop-tip") !== "off"); }, []);
  // Only relevant where the full chart grid is shown; elsewhere it just pushes content down.
  if (!show || !path.startsWith("/tu-vi")) return null;
  return (
    <div className="desktop-tip" role="note">
      <p>{lang === "vi" ? "Khuyên dùng máy tính để xem lá số chi tiết và trọn vẹn nhất." : "Desktop view recommended for the most detailed chart viewing experience."}</p>
      <button type="button" aria-label={lang === "vi" ? "Đóng" : "Close"} onClick={() => { api.safeSet("sn:desktop-tip", "off"); setShow(false); }}><X size={16} /></button>
    </div>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
/** Add-to-home-screen card: native prompt on Android, Share-menu steps on iPhone. */
export function InstallPrompt() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    if (standalone || api.safeGet("sn:install") === "off" || window.innerWidth > 900) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIos(isIos);
    if (isIos) setHidden(false);
    const on = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); setHidden(false); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (hidden) return null;
  const close = () => { api.safeSet("sn:install", "off"); setHidden(true); };
  return (
    <div className="install-card" role="dialog" aria-label={vi ? "Thêm vào màn hình chính" : "Add to Home Screen"}>
      <div>
        <p className="install-title">{vi ? "Cài Star Notes lên điện thoại" : "Add Star Notes to your phone"}</p>
        <p className="install-sub">
          {ios
            ? vi ? "Chạm nút Chia sẻ ⎋ rồi chọn “Thêm vào MH chính”." : "Tap the Share button ⎋, then “Add to Home Screen”."
            : vi ? "Mở nhanh từ màn hình chính, không cần tải từ cửa hàng ứng dụng." : "Open it from your home screen — no app store needed."}
        </p>
      </div>
      <div className="install-actions">
        {evt && (
          <Button onClick={async () => { await evt.prompt(); await evt.userChoice; close(); }}>
            {vi ? "Cài đặt" : "Install"}
          </Button>
        )}
        <button type="button" className="install-ok" onClick={close}>{vi ? "Đã hiểu" : "Got it"}</button>
      </div>
      <button type="button" className="install-close" aria-label={vi ? "Đóng" : "Close"} onClick={close}><X size={18} /></button>
    </div>
  );
}
