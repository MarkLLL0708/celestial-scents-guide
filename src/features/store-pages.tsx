import { PalmHomeCard } from "@/features/palm";
import { CoupleHome } from "@/features/couple";
import { WealthHome } from "@/features/wealth";
import { useEffect, useState, useTransition } from "react";
import { useAccount } from "@/data/auth";
import { supabase } from "@/integrations/supabase/client";
import { isOwnerEmail } from "@/lib/owner";
import * as cloud from "@/data/cloud.functions";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, useQuery } from "@tanstack/react-query";
import { StarField, ShootingStar } from "@/components/scent/cosmos";
import {
  ArrowRight,
  ChevronDown,
  Minus,
  Plus,
  Trash2,
  SlidersHorizontal,
  ArrowUpDown,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useStore } from "@/data/context";
import * as api from "@/data/api";
import { perfumeQuery, productQuery, cartQuery, savedQuery } from "@/data/queries";
import { ProductCard, Notes, AddButton } from "@/components/scent/product";
import { LipArchive, LipArtwork } from "@/components/scent/lip-archive";
import { Bottle } from "@/components/scent/artwork";
import { UnderlineInput, Skeleton, SectionHeader } from "@/components/scent/controls";
import { ScentDialog } from "@/components/scent/dialog";
import { StateMessage, ProductSkeletons } from "./shared";
import * as Tabs from "@radix-ui/react-tabs";
import { MembershipCard } from "./membership-card";
import type { Perfume } from "@/data/types";
import { PerfumePrice, PerfumeStory, perfumeName } from "@/components/scent/catalogue-details";
import { membershipText } from "@/i18n/membership";
import { MasterCta } from "@/features/master-cta";
import { ReadingFaq } from "@/features/faq";
import { NumberAudit } from "@/features/number-audit";
import { BirthSettings } from "./sanctuary-controls";
import oraIdle from "@/assets/ora_mystical_idle.png.asset.json";
export function Landing({ state = "" }: { state?: string }) {
  const { t, lang } = useLanguage();
  const m = membershipText(lang);
  void state;
  return (
    <>
      <div className="landing-hero-wrap">
      <StarField parallax />
      <ShootingStar className="shooting-star-1" />
      <ShootingStar className="shooting-star-2" />
      <div className="wide landing-hero archive-hero">
        <section className="landing-intro">
          <p className="hero-flagship">
            <span aria-hidden="true">✦</span> {t.heroFlagship}
          </p>
          <h1 className="xl">{t.hero}</h1>
          <p className="subline muted">{t.subline}</p>
          <Button asChild className="hero-cta">
            <Link to="/tu-vi">
              <span>✦ {t.readChart}</span>
              <ArrowRight size={18} />
            </Link>
          </Button>
          <ul className="hero-pills" aria-label={t.heroMicro}>
            {[t.heroPill1, t.heroPill2, t.heroPill3].map((pill) => (
              <li key={pill}>{pill}</li>
            ))}
          </ul>
        </section>
        <figure className="ora-medallion">
          <div className="ora-frame">
            <img src={oraIdle.url} alt={t.oraAlt} width={1920} height={1920} fetchPriority="high" />
          </div>
          <figcaption>
            <strong>Ora</strong>
            <span>{t.oraCaption}</span>
          </figcaption>
        </figure>
      </div>
      </div>

      <div className="wide"><PalmHomeCard /></div>
      <div className="wide"><CoupleHome /></div>
      <div className="wide"><WealthHome /></div>

      <section className="landing-dark" data-theme="dark">
        <StarField />
        <ShootingStar className="shooting-star-3" />
        <div className="wide landing-how">
          <div>
            <h2 className="question">{t.how}</h2>
            <p className="archive-body muted">{t.palacesIntro}</p>
            <ol className="how-list">
              {[t.how1, t.how2, t.how3].map((text, i) => (
                <li key={text}>
                  <span className="label muted">0{i + 1}</span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="wide archive-section" id="lucky-number">
        <NumberAudit />
      </section>

      <section className="wide archive-section">
        <MasterCta />
      </section>

      <section className="wide archive-section">
        <ReadingFaq limit={5} />
      </section>

    </>
  );
}
export function LoginPage({ state = "" }: { state?: string }) {
  const { t } = useLanguage();
  const store = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(state === "error");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState(false);
  const [expired, setExpired] = useState(false);
  const [mode, setMode] = useState<"pw" | "code">("pw");
  const [password, setPassword] = useState("");
  const [signUp, setSignUp] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [gErr, setGErr] = useState(false);
  useEffect(() => {
    const h = window.location.hash + window.location.search;
    if (/error_code=otp_expired|error=access_denied|error_description=/.test(h)) setExpired(true);
  }, []);
  useEffect(() => {
    if (!store.user) return;
    void (async () => {
      try {
        if (sessionStorage.getItem("natal-notes:save-after-login")) {
          await api.saveChart(api.currentChartId());
          sessionStorage.removeItem("natal-notes:save-after-login");
        }
        const ritual = sessionStorage.getItem("natal-notes:ritual-after-login");
        if (ritual) {
          await api.saveRitual(ritual);
          sessionStorage.removeItem("natal-notes:ritual-after-login");
        }
        const back = sessionStorage.getItem("star-notes:after-login");
        sessionStorage.removeItem("star-notes:after-login");
        const { data: u } = await supabase.auth.getUser();
        const dest = isOwnerEmail(u.user?.email) ? "/admin" : back && back.startsWith("/") && !back.startsWith("//") ? back : "/you";
        await navigate({ to: dest, replace: true });
      } catch {
        setError(true);
      }
    })();
  }, [store.user, navigate]);
  return (
    <div className="narrow flow">
      <h1 className="xl login-title">{t.navLogin}</h1>
      {expired && !sent && (
        <p className="small" role="alert">{t.linkExpired}</p>
      )}
      <Button
        variant="secondary"
        onClick={async () => {
          setGErr(false);
          const r = await api.loginWithGoogle();
          if (!r.ok) setGErr(true);
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
          </svg>
          {t.googleBtn}
        </span>
      </Button>
      {gErr && <p className="small" role="alert">{t.googleError}</p>}
      <p className="label muted login-or">{t.orDivider}</p>
      <div className="chips login-tabs" role="tablist">
        <Button size="sm" variant="secondary" aria-pressed={mode === "pw"} onClick={() => setMode("pw")}>
          {t.pwTab}
        </Button>
        <Button size="sm" variant="secondary" aria-pressed={mode === "code"} onClick={() => setMode("code")}>
          {t.codeTab}
        </Button>
      </div>
      {mode === "pw" ? (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setPwMsg("");
            if (password.length < 8) return setPwMsg(t.pwShort);
            setBusy(true);
            try {
              if (signUp) {
                const r = await api.signUpWithPassword(email, password);
                setPwMsg(r.ok ? (r.signedIn ? "" : t.pwConfirmSent) : t.emailError);
              } else {
                const r = await api.loginWithPassword(email, password);
                if (!r.ok) setPwMsg(t.pwError);
              }
            } finally {
              setBusy(false);
            }
          }}
        >
          <UnderlineInput question={false}
            type="email"
            label={t.email}
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <UnderlineInput question={false}
            type="password"
            label={t.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={signUp ? "new-password" : "current-password"}
            required
          />
          {pwMsg && <p className="small" role="status">{pwMsg}</p>}
          <Button type="submit" loading={busy}>
            {signUp ? t.pwSignUp : t.pwSignIn}
          </Button>
          <Button type="button" variant="text" onClick={() => setSignUp(!signUp)}>
            {signUp ? t.pwToggleIn : t.pwToggleUp}
          </Button>
          {!signUp && (
            <Button
              type="button"
              variant="text"
              onClick={async () => {
                if (!email) return setPwMsg(t.emailError);
                const r = await api.sendPasswordReset(email);
                setPwMsg(r.ok ? t.pwResetSent : t.emailError);
              }}
            >
              {t.pwForgot}
            </Button>
          )}
        </form>
      ) : (
      <>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const result = await api.login(email);
            if (!result.ok) {
              setError(true);
              return;
            }
            setSent(true);
          } catch {
            setError(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        <UnderlineInput question={false}
          type="email"
          label={t.email}
          placeholder={t.emailPlaceholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(false);
          }}
          error={error ? t.emailError : undefined}
          autoComplete="email"
          required
        />
        <Button type="submit" loading={busy || state === "loading"}>
          {t.login}
        </Button>
      </form>
      {sent && (
        <p className="small muted" role="status">
          {t.magicSent}
        </p>
      )}
      {sent && (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              const r = await api.verifyLoginCode(email, code.trim());
              if (!r.ok) setCodeErr(true);
            } finally {
              setBusy(false);
            }
          }}
        >
          <UnderlineInput question={false}
            className="login-code"
            label={t.codeLabel}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ""));
              setCodeErr(false);
            }}
            error={codeErr ? t.codeError : undefined}
          />
          <Button type="submit" loading={busy} disabled={code.length < 6}>
            {t.codeVerify}
          </Button>
        </form>
      )}
      </>
      )}
    </div>
  );
}
export function ResetPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="narrow flow">
      <h1 className="xl login-title">{t.newPwTitle}</h1>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (password.length < 8) return setMsg(t.pwShort);
          setBusy(true);
          const r = await api.setNewPassword(password);
          setBusy(false);
          if (!r.ok) return setMsg(t.linkExpired);
          setMsg(t.newPwDone);
          await navigate({ to: "/you", replace: true });
        }}
      >
        <UnderlineInput question={false}
          type="password"
          label={t.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        {msg && <p className="small" role="status">{msg}</p>}
        <Button type="submit" loading={busy}>{t.newPwSave}</Button>
      </form>
    </div>
  );
}
export function SavedList({ state = "" }: { state?: string }) {
  const { t, word } = useLanguage();
  const { user } = useStore();
  const { data } = useSuspenseQuery(savedQuery());
  const [forced, setForced] = useState(state);
  return (
    <div>
      {forced === "loading" ? (
        <div className="section">
          <Skeleton />
        </div>
      ) : forced === "error" ? (
        <StateMessage message={t.savedError} retry={() => setForced("")} />
      ) : !user || forced === "guest" ? (
        <StateMessage message={t.guest}>
          <Button asChild>
            <Link to="/login">{t.login}</Link>
          </Button>
        </StateMessage>
      ) : forced === "empty" || !data.length ? (
        <StateMessage message={t.savedEmpty}>
          <Button asChild>
            <Link to="/tu-vi">
              {t.readChart}
            </Link>
          </Button>
        </StateMessage>
      ) : (
        <div className="mt-8">
          {data.map((r) => (
            <Link key={r.id} to="/chart/result/$id" params={{ id: r.id }} className="plain-row">
              <div className="saved-chart-text">
                <p className="saved-chart-name">{r.name}</p>
                <p className="small muted">{r.date}</p>
              </div>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
export function YouPage({ state = "" }: { state?: string }) {
  const { t, lang } = useLanguage();
  const { user, notify } = useStore();
  const account = useAccount();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const info = useQuery({
    queryKey: ["account", account.user?.id],
    queryFn: () => cloud.accountInfo(),
    enabled: user,
  });
  useEffect(() => {
    if (info.data) setDisplayName(info.data.profile.display_name);
  }, [info.data]);
  const [tab, setTab] = useState(state ? "settings" : "saved");
  const handle = account.user?.email?.split("@")[0];
  const panels = (
    <div className="narrow">
      {user && (
        <form
          className="section stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await cloud.saveProfile({ data: { display_name: displayName, language: lang } });
              notify(t.saved);
            } catch {
              notify(t.accountError, "error");
            } finally {
              setBusy(false);
            }
          }}
        >
          <UnderlineInput
            label={t.profileName}
            value={displayName}
            maxLength={60}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <Button variant="secondary" loading={busy}>
            {t.saveChanges}
          </Button>
        </form>
      )}
      <BirthSettings />
      <section className="section stack">
        <p className="small muted">{user ? t.signedIn : t.signedOut}</p>
        {user ? (
          <Button
            variant="secondary"
            onClick={async () => {
              await client.cancelQueries();
              client.clear();
              await supabase.auth.signOut();
              await navigate({ to: "/", replace: true });
            }}
          >
            {t.logout}
          </Button>
        ) : (
          <Button asChild>
            <Link to="/login">{t.login}</Link>
          </Button>
        )}
      </section>
      {user && (
        <section className="section stack you-danger">
          <Button variant="text" onClick={() => setConfirm(true)}>
            {t.deleteMyData}
          </Button>
        </section>
      )}
      <ScentDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={t.deleteMyData}
        description={t.deleteDataConfirm}
      >
        <Button
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await cloud.deleteMyData();
              api.clearChart();
              await client.invalidateQueries();
              setConfirm(false);
              notify(t.dataDeleted);
            } catch {
              notify(t.accountError, "error");
            } finally {
              setBusy(false);
            }
          }}
        >
          {t.deleteMyData}
        </Button>
      </ScentDialog>
    </div>
  );
  return (
    <div className="narrow you-page">
      <header className="you-header">
        <div className="you-id">
          <h1 className="xl you-name">
            {info.data?.profile.display_name || t.youTitle.replace(".", "")}
            {handle && <span className="muted you-handle"> @{handle}</span>}
          </h1>
          {user && <Button variant="text" onClick={async () => { await client.cancelQueries(); client.clear(); await supabase.auth.signOut(); await navigate({ to: "/", replace: true }); }}>{t.logout}</Button>}
        </div>
      </header>
      <Tabs.Root value={tab} onValueChange={setTab}>
        <Tabs.List className="you-tabs" aria-label={t.youTabs}>
          <Tabs.Trigger value="saved" className="you-tab">{t.youTabSaved}</Tabs.Trigger>
          <Tabs.Trigger value="settings" className="you-tab">{t.youTabSettings}</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="saved" className="you-panel">
          <section className="section"><MembershipCard /></section>
          <section className="section">
            <SectionHeader>{t.myCharts}</SectionHeader>
            <SavedList state={state} />
          </section>
        </Tabs.Content>
        <Tabs.Content value="settings" className="you-panel">
          {panels}
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
