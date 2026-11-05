import { MyRemedyOrders } from "@/features/remedy-orders";
import { MyRefunds } from "@/features/refunds";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { UnderlineInput } from "@/components/scent/controls";
import { ScentDialog } from "@/components/scent/dialog";
import { useLanguage } from "@/i18n/provider";
import { useStore } from "@/data/context";
import { useAccount } from "@/data/auth";
import { supabase } from "@/integrations/supabase/client";
import * as cloud from "@/data/cloud.functions";
import * as api from "@/data/api";
import { safeGet } from "@/data/api";
import { myMembership } from "@/data/membership.functions";
import { PREMIUM_PRICE_VND, INCENSE_TIERS, INCENSE_BURN_MS } from "@/lib/membership";
import { PROVINCES } from "@/lib/tuvi/provinces";
import { findCity } from "@/lib/tuvi/places";
import { TUVI_KEY } from "./tuvi";
import { isOwnerEmail } from "@/lib/owner";

type Membership = Awaited<ReturnType<typeof myMembership>>;
type Birth = { name: string; gender: "male" | "female"; date: string; time: string; province: string };
type Incense = { tier: string; wish: string; litAt: number | null };
const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;

const T = {
  en: {
    kicker: "✦ Star Notes member", guest: "Your Star Notes space", guestBody: "Sign in to keep your reading unlocked, your Master credit and your offerings in one place.", login: "Log in or sign up",
    chart: "My Tử Vi chart", noChart: "You have not cast your chart on this device yet.", cast: "Cast my chart", open: "Open my reading →", edit: "Update birth details", device: "Birth details stay only on this device.",
    male: "Male", female: "Female",
    plan: "Membership", free: "Free plan", paid: "Full reading unlocked",
    freeBody: "4 free chapters: Overview, Career, Money, Love.", paidBody: "All chapters open, including Turning points, Health, 2028 timeline and Partner match.",
    unlock: (p: string) => `Unlock full reading · ${p}`,
    credit: "Master Wang Lu credit", creditNone: "No credit yet.", creditHas: "Available toward your 1-on-1 session.",
    sessions: (n: number) => `${n} session${n === 1 ? "" : "s"} booked`, book: "Book Master Wang Lu",
    incense: "My incense offering", burning: (h: string) => `Burning · ${h} left`, burned: "Finished burning. May your wish be fulfilled.", waiting: "Paid — write your wish and light it in your reading.", noIncense: "No offering lit yet.",
    account: "Account", name: "Display name", save: "Save", saved: "Saved", logout: "Sign out", del: "Delete my data", delBody: "This removes your saved data from Star Notes. It cannot be undone.", deleted: "Your data was deleted", err: "Something went wrong. Please try again.",
  },
  vi: {
    kicker: "✦ Thành viên Star Notes", guest: "Không gian Star Notes của bạn", guestBody: "Đăng nhập để giữ bài luận đã mở khóa, tín dụng gặp Đại Sư và nén tâm hương của bạn ở một nơi.", login: "Đăng nhập hoặc đăng ký",
    chart: "Lá số Tử Vi của tôi", noChart: "Bạn chưa lập lá số trên thiết bị này.", cast: "Lập lá số", open: "Mở bài luận →", edit: "Cập nhật thông tin sinh", device: "Thông tin ngày sinh chỉ lưu trên thiết bị này.",
    male: "Nam", female: "Nữ",
    plan: "Gói thành viên", free: "Gói miễn phí", paid: "Đã mở khóa toàn bộ",
    freeBody: "4 chương miễn phí: Tổng quan, Sự nghiệp, Tiền bạc, Tình cảm.", paidBody: "Mọi chương đã mở, gồm Bước ngoặt, Sức khỏe, Lịch 2028 và Hợp đôi.",
    unlock: (p: string) => `Mở khóa toàn bộ · ${p}`,
    credit: "Tín dụng gặp Đại Sư Wang Lu", creditNone: "Chưa có tín dụng.", creditHas: "Được trừ vào buổi gặp 1-1 của bạn.",
    sessions: (n: number) => `Đã đặt ${n} buổi`, book: "Đặt lịch gặp Đại Sư Wang Lu",
    incense: "Nén tâm hương của tôi", burning: (h: string) => `Đang cháy · còn ${h}`, burned: "Hương đã cháy trọn. Nguyện điều ước thành tựu.", waiting: "Đã nhận lễ — hãy viết điều ước và thắp hương trong bài luận.", noIncense: "Chưa thắp nén hương nào.",
    account: "Tài khoản", name: "Tên hiển thị", save: "Lưu", saved: "Đã lưu", logout: "Đăng xuất", del: "Xóa dữ liệu của tôi", delBody: "Thao tác này xóa dữ liệu đã lưu của bạn khỏi Star Notes và không thể hoàn tác.", deleted: "Đã xóa dữ liệu", err: "Có lỗi xảy ra, vui lòng thử lại.",
  },
};

function placeName(id: string, vi: boolean) {
  const vn = PROVINCES.find((p) => p.id === id);
  if (vn) return vn.name;
  const w = findCity(id);
  return w ? `${w.city.name}, ${vi ? w.country.vi : w.country.en}` : "";
}

/** Member sanctuary: one page with the customer's chart, membership, credit, incense and account controls. */
export function MemberPage() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const t = T[vi ? "vi" : "en"];
  const { user, notify } = useStore();
  const account = useAccount();
  const client = useQueryClient();
  const navigate = useNavigate();
  const loadMembership = useServerFn(myMembership);
  const [me, setMe] = useState<Membership | null>(null);
  const [birth, setBirth] = useState<Birth | null>(null);
  const [incense, setIncense] = useState<Incense | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const info = useQuery({ queryKey: ["account", account.user?.id], queryFn: () => cloud.accountInfo(), enabled: user });
  useEffect(() => { if (info.data) setDisplayName(info.data.profile.display_name); }, [info.data]);
  useEffect(() => { if (user) void loadMembership().then(setMe).catch(() => setMe(null)); }, [user, loadMembership]);
  useEffect(() => {
    try { const b = safeGet(TUVI_KEY); if (b) setBirth(JSON.parse(b)); } catch { /* ignore */ }
    try { const i = localStorage.getItem("star-notes:incense"); if (i) setIncense(JSON.parse(i)); } catch { /* ignore */ }
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => { if (isOwnerEmail(account.user?.email)) void navigate({ to: "/admin", replace: true }); }, [account.user?.email, navigate]);
  const signOut = async () => { await client.cancelQueries(); client.clear(); await supabase.auth.signOut(); await navigate({ to: "/", replace: true }); };

  if (!user) {
    return (
      <div className="narrow member-page">
        <section className="member-card member-hero">
          <p className="label member-kicker">{t.kicker}</p>
          <h1 className="member-title">{t.guest}</h1>
          <p className="muted">{t.guestBody}</p>
          <Button asChild><Link to="/login">{t.login}</Link></Button>
        </section>
      </div>
    );
  }

  const name = info.data?.profile.display_name || account.user?.email?.split("@")[0] || "";
  const tier = incense ? INCENSE_TIERS.find((x) => x.id === incense.tier) : undefined;
  const left = incense?.litAt ? incense.litAt + INCENSE_BURN_MS - now : null;
  const leftLabel = left && left > 0 ? `${Math.floor(left / 3_600_000)}h ${Math.floor((left % 3_600_000) / 60_000)}m` : "";

  return (
    <div className="narrow member-page">
      <header className="member-card member-hero">
        <p className="label member-kicker">{t.kicker}</p>
        <div className="member-id">
          <div>
            <h1 className="member-title" data-proper>{name}</h1>
            <p className="small muted">{account.user?.email}</p>
          </div>
          {me && <span className={`member-badge${me.premium ? " is-paid" : ""}`}>{me.premium ? t.paid : t.free}</span>}
        </div>
      </header>

      <section className="member-card" aria-labelledby="m-chart">
        <h2 id="m-chart" className="label member-kicker">{t.chart}</h2>
        {birth ? (
          <>
            <p className="member-big" data-proper>{birth.name}</p>
            <p className="muted">{birth.gender === "male" ? t.male : t.female} · {birth.date.split("-").reverse().join("/")} · {birth.time} · {placeName(birth.province, vi)}</p>
            <p className="small muted">{t.device}</p>
            <div className="member-actions">
              <Button asChild><Link to="/tu-vi/la-so">{t.open}</Link></Button>
              <Button asChild variant="outline"><Link to="/tu-vi">{t.edit}</Link></Button>
            </div>
          </>
        ) : (
          <>
            <p className="muted">{t.noChart}</p>
            <div className="member-actions"><Button asChild><Link to="/tu-vi">{t.cast}</Link></Button></div>
          </>
        )}
      </section>

      <MyRemedyOrders />
      <MyRefunds />

      {me && (
        <section className="member-card" aria-labelledby="m-plan">
          <h2 id="m-plan" className="label member-kicker">{t.plan}</h2>
          <div className="member-rows">
            <div className="member-row">
              <div><p className="member-row-title">{me.premium ? t.paid : t.free}</p><p className="small muted">{me.premium ? t.paidBody : t.freeBody}</p></div>
              {!me.premium && <Button asChild size="sm"><Link to="/tu-vi/la-so">{t.unlock(vnd(PREMIUM_PRICE_VND))}</Link></Button>}
            </div>
            <div className="member-row">
              <div>
                <p className="member-row-title">{t.credit}</p>
                <p className="small muted">{me.credit > 0 ? t.creditHas : t.creditNone}{me.bookings.length > 0 ? ` · ${t.sessions(me.bookings.length)}` : ""}</p>
              </div>
              <p className="member-amount">{vnd(me.credit)}</p>
            </div>
            <div className="member-row">
              <div>
                <p className="member-row-title">{t.incense}</p>
                <p className="small muted">{!tier ? t.noIncense : !incense?.litAt ? t.waiting : leftLabel ? t.burning(leftLabel) : t.burned}</p>
              </div>
              {tier && <p className="member-amount">{vnd(tier.amount)}</p>}
            </div>
          </div>
          <div className="member-actions"><Button asChild variant="outline"><Link to="/master">{t.book}</Link></Button></div>
        </section>
      )}

      <section className="member-card" aria-labelledby="m-acc">
        <h2 id="m-acc" className="label member-kicker">{t.account}</h2>
        <form className="member-name" onSubmit={async (e) => {
          e.preventDefault(); setBusy(true);
          try { await cloud.saveProfile({ data: { display_name: displayName, language: lang } }); await info.refetch(); notify(t.saved); }
          catch { notify(t.err, "error"); } finally { setBusy(false); }
        }}>
          <UnderlineInput label={t.name} value={displayName} maxLength={60} onChange={(e) => setDisplayName(e.target.value)} />
          <Button variant="secondary" loading={busy}>{t.save}</Button>
        </form>
        <div className="member-actions member-split">
          <Button variant="outline" onClick={() => void signOut()}>{t.logout}</Button>
          <Button variant="text" onClick={() => setConfirm(true)}>{t.del}</Button>
        </div>
      </section>

      <ScentDialog open={confirm} onOpenChange={setConfirm} title={t.del} description={t.delBody}>
        <Button loading={busy} onClick={async () => {
          setBusy(true);
          try { await cloud.deleteMyData(); api.clearChart(); await client.invalidateQueries(); setConfirm(false); notify(t.deleted); }
          catch { notify(t.err, "error"); } finally { setBusy(false); }
        }}>{t.del}</Button>
      </ScentDialog>
    </div>
  );
}
