import { useEffect, useState, useTransition } from "react";
import { useAccount } from "@/data/auth";
import { supabase } from "@/integrations/supabase/client";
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
import { LanguageToggle } from "@/components/scent/shell";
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
import { SavedCapsules, BirthSettings } from "./sanctuary-controls";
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
        <div className="landing-lang">
          <LanguageToggle />
        </div>
        <section className="landing-intro">
          <p className="label muted">{t.heroEyebrow}</p>
          <h1 className="xl">{t.hero}</h1>
          <p className="subline muted">{t.subline}</p>
          <p className="subline muted">{t.heroSupport}</p>
          <Button asChild>
            <Link to="/tu-vi">
              {t.readChart}
              <ArrowRight size={16} />
            </Link>
          </Button>
          <p className="small muted">{t.heroMicro}</p>
        </section>
      </div>
      </div>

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

      <section className="wide archive-section">
        <p className="label archive-eyebrow">{t.depthEyebrow}</p>
        <h2>{t.depthTitle}</h2>
        <p className="archive-body muted">{t.depthIntro}</p>
        <Button asChild variant="outline"><Link to="/tu-vi/la-so">{t.depthCta}<ArrowRight size={16} /></Link></Button>
      </section>

      <section className="wide archive-section">
        <p className="label archive-eyebrow">{m.masterTitle}</p>
        <h2>{m.masterTitle}</h2>
        <p className="archive-body muted">{m.masterIntro}</p>
        <Button asChild variant="outline"><Link to="/master">{m.masterCta}<ArrowRight size={16} /></Link></Button>
      </section>

    </>
  );
}
export function Shop({ state = "" }: { state?: string }) {
  const { t, word } = useLanguage();
  const [family, setFamily] = useState("");
  const [style, setStyle] = useState("");
  const [price, setPrice] = useState(220);
  const [open, setOpen] = useState(false);
  const [forced, setForced] = useState(state);
  const [filterPending, startFilterTransition] = useTransition();
  const { data } = useSuspenseQuery(perfumeQuery({ family, style, maxPrice: price }));
  useEffect(() => setForced(state), [state]);
  return (
    <div className="wide">
      <h1 className="xl">{t.shop}</h1>
      <p className="archive-body muted">{t.shopIntro}</p>
      <div className="shop-layout">
        <aside>
          <Button
            variant="secondary"
            className="filter-toggle"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {t.filters}
            <SlidersHorizontal size={16} />
          </Button>
          <div className={`mobile-filter-content ${open ? "open" : ""}`}>
            <div className="shop-filters">
              <div className="filter-group">
                <h2 className="label">{t.family}</h2>
                <div className="chips">
                  {[
                    "",
                    "Citrus",
                    "Floral",
                    "Woody",
                    "Oriental",
                    "Fresh",
                    "Gourmand",
                    "Aromatic",
                    "Musk",
                    "Leather",
                    "Green",
                  ].map((f) => (
                    <Button
                      key={f}
                      variant="secondary"
                      size="sm"
                      aria-pressed={family === f}
                      onClick={() => startFilterTransition(() => setFamily(f))}
                    >
                      {f ? word(f) : t.all}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="filter-group">
                <h2 className="label">{t.style}</h2>
                <div className="chips">
                  {["", "feminine", "masculine", "unisex"].map((s) => (
                    <Button
                      key={s}
                      variant="secondary"
                      size="sm"
                      aria-pressed={style === s}
                      onClick={() => startFilterTransition(() => setStyle(s))}
                    >
                      {s ? word(s) : t.all}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="filter-group">
                <label htmlFor="price-filter" className="label">
                  {t.maxPrice} · ${price}
                </label>
                <input
                  id="price-filter"
                  className="price-slider"
                  type="range"
                  min={40}
                  max={220}
                  step={5}
                  value={price}
                  onChange={(e) => startFilterTransition(() => setPrice(Number(e.target.value)))}
                />
              </div>
              <Button
                variant="text"
                onClick={() => {
                  startFilterTransition(() => {
                    setFamily("");
                    setStyle("");
                    setPrice(220);
                  });
                  setForced("");
                }}
              >
                {t.clear}
              </Button>
            </div>
          </div>
        </aside>
        <section aria-busy={filterPending}>
          {forced === "loading" ? (
            <ProductSkeletons />
          ) : forced === "error" ? (
            <StateMessage message={t.shopError} retry={() => setForced("")} />
          ) : forced === "empty" || !data.length ? (
            <StateMessage message={t.shopEmpty} />
          ) : (
            <>
              <p className="label muted mb-6">
                {t.resultsCount.replace("{count}", String(data.length))}
              </p>
              <div className="products">
                {data.map((p) => (
                  <ProductCard perfume={p} key={p.id} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
      <LipArchive />
    </div>
  );
}
export function ProductDetail({ id, state = "" }: { id: string; state?: string }) {
  const { t, word, lang } = useLanguage();
  const { data } = useSuspenseQuery(productQuery(id));
  const [forced, setForced] = useState(state);
  useEffect(() => setForced(state), [id, state]);
  if (forced === "loading")
    return (
      <div className="wide">
        <div className="detail-layout">
          <Skeleton product />
          <Skeleton />
        </div>
      </div>
    );
  if (forced === "error")
    return (
      <div className="narrow">
        <StateMessage message={t.shopError} retry={() => setForced("")} />
      </div>
    );
  if (!data || forced === "empty")
    return (
      <div className="narrow">
        <StateMessage message={t.productMissing} />
      </div>
    );
  const p = {
    ...data,
    sold_out: forced === "sold-out" || data.sold_out,
    name: forced === "long-name" ? t.longName : data.name,
  };
  return (
    <div className="wide">
      <Button asChild variant="text">
        <Link to="/shop">{t.back}</Link>
      </Button>
      <div className="detail-layout">
        <div className="product-image">
          <Bottle family={p.scent_family} name={perfumeName(p, lang)} />
        </div>
        <div className="stack">
          <p className="label muted">{p.brand}</p>
          <h1>{perfumeName(p, lang)}</h1>
          <p>
            <PerfumePrice perfume={p} />
          </p>
          <p className="small muted">
            {word(p.scent_family)} / {word(p.style)}
          </p>
          <PerfumeStory perfume={p} />
          <p className="small muted">{t.productIntro}</p>
          <Notes perfume={p} />
          <div className="chips">
            {p.mood_tags.map((m) => (
              <span className="label" key={m}>
                {word(m)}
              </span>
            ))}
          </div>
          <AddButton perfume={p} forceInCart={state === "in-cart"} />
        </div>
      </div>
    </div>
  );
}
export function CartPage({ state = "" }: { state?: string }) {
  const { t } = useLanguage();
  const store = useStore();
  const { data } = useSuspenseQuery(cartQuery());
  const [forced, setForced] = useState(state);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    store.setCartItems(data);
  }, [data]);
  const items = store.cartItems;
  const update = async (id: string, n: number) => {
    setBusy(id);
    store.setCartItems(await api.updateQty(id, n));
    setBusy(null);
  };
  return (
    <div className="narrow">
      <h1 className="xl">{t.navCart}</h1>
      {forced === "loading" ? (
        <div className="section">
          <Skeleton />
        </div>
      ) : forced === "error" ? (
        <StateMessage message={t.cartError} retry={() => setForced("")} />
      ) : forced === "empty" || !items.length ? (
        <StateMessage message={t.cartEmpty}>
          <Button asChild variant="secondary">
            <Link to="/shop">{t.browse}</Link>
          </Button>
        </StateMessage>
      ) : (
        <>
          <div className="mt-8">
            {items.map((item) => (
              <div className="cart-item" key={item.perfume.id}>
                <div className="product-image">
                  <Bottle family={item.perfume.scent_family} name={item.perfume.name} />
                </div>
                <div>
                  <Link to="/shop/$id" params={{ id: item.perfume.id }} className="product-name">
                    {item.perfume.name}
                  </Link>
                  <p className="small muted">
                    ${item.perfume.price} · {item.perfume.size_ml} ml
                  </p>
                  <div className="cart-actions">
                    <div className="quantity" aria-label={t.quantity}>
                      <Button
                        size="icon"
                        variant="text"
                        disabled={item.quantity === 1 || busy === item.perfume.id}
                        aria-label={t.decrease}
                        onClick={() => update(item.perfume.id, item.quantity - 1)}
                      >
                        <Minus size={14} />
                      </Button>
                      <span>{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="text"
                        disabled={busy === item.perfume.id}
                        aria-label={t.increase}
                        onClick={() => update(item.perfume.id, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </Button>
                    </div>
                    <Button
                      variant="text"
                      size="icon"
                      aria-label={t.remove}
                      onClick={async () =>
                        store.setCartItems(await api.removeFromCart(item.perfume.id))
                      }
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
                <p className="small">${item.perfume.price * item.quantity}</p>
              </div>
            ))}
          </div>
          <div className="plain-row cart-total">
            <span className="label">{t.subtotal}</span>
            <span>${items.reduce((n, i) => n + i.perfume.price * i.quantity, 0)} USD</span>
          </div>
          <Button onClick={() => store.notify(t.checkoutInfo)}>{t.checkout}</Button>
        </>
      )}
    </div>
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
        const dest = back && back.startsWith("/") && !back.startsWith("//") ? back : "/you";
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
              <div>
                <p>{r.name}</p>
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
function SavedRituals() {
  const { t, lang } = useLanguage();
  const q = useQuery({
    queryKey: ["saved-rituals", lang],
    queryFn: () => api.listSavedRituals(lang),
  });
  if (q.isPending) return <Skeleton />;
  if (q.isError) return <StateMessage message={t.ritualsError} retry={() => void q.refetch()} />;
  if (!q.data.length)
    return (
      <StateMessage message={t.noSavedRituals}>
        <Link to="/rituals" className="quiet-link">
          {t.seeRituals} →
        </Link>
      </StateMessage>
    );
  return (
    <div>
      {q.data.map((r) => (
        <Link key={r.id} to="/rituals/$id" params={{ id: r.id }} className="plain-row">
          <span>{r.title}</span>
          <span className="label muted">{t.progressCount.replace("{done}", String(r.completedSteps)).replace("{total}", String(r.steps.length))}</span>
        </Link>
      ))}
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
      <section className="section">
        <SectionHeader>{t.language}</SectionHeader>
        <LanguageToggle />
      </section>
      <section className="section stack">
        <p className="small muted">{user ? t.signedIn : t.signedOut}</p>
        {user ? (
          <Button
            variant="secondary"
            onClick={async () => {
              await client.cancelQueries();
              client.clear();
              await supabase.auth.signOut();
              await navigate({ to: "/login", replace: true });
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
      {info.data?.admin && (
        <Link to="/admin/library" className="quiet-link">
          {t.libraryTitle}
        </Link>
      )}
      {info.data?.admin && (
        <Link to="/admin/perfumes" className="quiet-link">
          {t.admin}
        </Link>
      )}
      {user && (
        <Button variant="text" onClick={() => setConfirm(true)}>
          {t.deleteMyData}
        </Button>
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
        </div>
      </header>
      {info.data?.admin && (
        <section className="section stack">
          <Button asChild>
            <Link to="/admin/skills">{t.adminSkills}</Link>
          </Button>
        </section>
      )}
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
          <section className="section">
            <SectionHeader>{t.savedRituals}</SectionHeader>
            <SavedRituals />
          </section>
          <section className="section"><SectionHeader>{t.savedCapsules}</SectionHeader><SavedCapsules /></section>
        </Tabs.Content>
        <Tabs.Content value="settings" className="you-panel">
          {panels}
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
export function AdminPage({ state = "" }: { state?: string }) {
  const { t, word } = useLanguage();
  const { data } = useSuspenseQuery(perfumeQuery());
  const queryClient = useQueryClient();
  const store = useStore();
  const [sort, setSort] = useState<keyof Perfume>("name");
  const [descending, setDescending] = useState(false);
  const [forced, setForced] = useState(state);
  const [upload, setUpload] = useState(state === "import-errors" || state === "importing");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ row: number; field: string; value: string }[]>(
    state === "import-errors"
      ? [
          { row: 2, field: "scent_family", value: "Smoky" },
          { row: 4, field: "mood_tags", value: "loud" },
        ]
      : [],
  );
  const [edit, setEdit] = useState<Perfume | null>(null);
  const account = useAccount();
  const access = useQuery({
    queryKey: ["account", account.user?.id],
    queryFn: () => cloud.accountInfo(),
    enabled: !!account.user,
  });
  const sorted = [...data].sort(
    (a, b) =>
      String(a[sort]).localeCompare(String(b[sort]), undefined, { numeric: true }) *
      (descending ? -1 : 1),
  );
  const reload = () => queryClient.invalidateQueries({ queryKey: ["perfumes"] });
  if (!account.ready || (access.isPending && account.user)) return <Skeleton />;
  if (!access.data?.admin)
    return (
      <StateMessage message={t.adminOnly}>
        <Button asChild>
          <Link to="/login">{t.login}</Link>
        </Button>
      </StateMessage>
    );
  return (
    <div className="wide">
      <div className="admin-heading">
        <h1 className="xl">{t.admin}</h1>
        <Button
          variant="secondary"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await api.loadSamplePerfumes();
              await reload();
            } catch {
              store.notify(t.accountError, "error");
            } finally {
              setBusy(false);
            }
          }}
        >
          {t.shop}
        </Button>
        <Button variant="secondary" onClick={() => setUpload(true)}>
          {t.upload}
        </Button>
      </div>
      {forced === "loading" ? (
        <div className="section">
          <Skeleton />
        </div>
      ) : forced === "error" ? (
        <StateMessage message={t.shopError} retry={() => setForced("")} />
      ) : forced === "empty" ? (
        <StateMessage message={t.adminEmpty} />
      ) : (
        <div className="table-wrap mt-8">
          <table>
            <thead>
              <tr>
                {(["name", "brand", "scent_family", "price", "intensity", "sold_out"] as const).map(
                  (k) => (
                    <th key={k}>
                      <Button
                        variant="text"
                        onClick={() => {
                          setDescending(sort === k ? !descending : false);
                          setSort(k);
                        }}
                        aria-label={`${t.sort} ${k === "scent_family" ? t.family : k === "sold_out" ? t.status : k === "brand" ? t.brandLabel : t[k]}`}
                      >
                        {k === "scent_family"
                          ? t.family
                          : k === "sold_out"
                            ? t.status
                            : k === "brand"
                              ? t.brandLabel
                              : t[k]}
                        <ArrowUpDown size={12} />
                      </Button>
                    </th>
                  ),
                )}
                <th>
                  <span className="sr-only">{t.edit}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.brand}</td>
                  <td>{word(p.scent_family)}</td>
                  <td>${p.price}</td>
                  <td>{p.intensity}</td>
                  <td>{p.sold_out ? t.soldOut : t.available}</td>
                  <td>
                    <Button
                      variant="text"
                      size="icon"
                      aria-label={`${t.edit} ${p.name}`}
                      onClick={() => setEdit({ ...p })}
                    >
                      <Pencil size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ScentDialog
        open={upload}
        onOpenChange={setUpload}
        title={t.importTitle}
        description={t.importDescription}
      >
        <label className="label" htmlFor="csv-file">
          {t.file}
        </label>
        <input
          id="csv-file"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setErrors([]);
          }}
        />
        {errors.length > 0 && (
          <ul className="small field-error" role="alert">
            {errors.map((e) => (
              <li key={e.row}>
                {t.row} {e.row}: {word("importError")} ({e.field} “{e.value}”)
              </li>
            ))}
          </ul>
        )}
        <Button
          loading={busy || forced === "importing"}
          disabled={!file}
          onClick={async () => {
            if (!file) return;
            setBusy(true);
            try {
              const result = await api.importPerfumesCsv(file);
              setErrors(result.errors);
              if (result.imported) {
                store.notify(t.imported.replace("{count}", String(result.imported)));
                setForced("");
                await reload();
                setUpload(false);
              }
            } catch {
              store.notify(t.accountError, "error");
            } finally {
              setBusy(false);
            }
          }}
        >
          {t.import}
        </Button>
      </ScentDialog>
      <ScentDialog
        open={!!edit}
        onOpenChange={(v) => {
          if (!v) setEdit(null);
        }}
        title={t.editPerfume}
      >
        {edit && (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await api.updatePerfume(edit);
                await reload();
                setEdit(null);
              } catch {
                store.notify(t.accountError, "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            <UnderlineInput
              label={t.name}
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              required
            />
            <UnderlineInput
              label={t.price}
              type="number"
              min={1}
              value={edit.price}
              onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })}
              required
            />
            <UnderlineInput
              label={t.intensity}
              type="number"
              min={1}
              max={5}
              value={edit.intensity}
              onChange={(e) => setEdit({ ...edit, intensity: Number(e.target.value) })}
              required
            />
            <label className="check-row">
              <input
                type="checkbox"
                checked={edit.sold_out}
                onChange={(e) => setEdit({ ...edit, sold_out: e.target.checked })}
              />
              {t.soldOut}
            </label>
            <Button loading={busy}>{t.saveChanges}</Button>
          </form>
        )}
      </ScentDialog>
    </div>
  );
}
