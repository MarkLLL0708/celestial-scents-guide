import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useAccount } from "@/data/auth";
import { startRemedyCheckout } from "@/data/membership.functions";
import { PaymentDialog, type Checkout } from "@/features/payment";
import { PROVINCES, shippingFor } from "@/lib/shipping";
import { REMEDY_KIT_PRICE_VND, type CapsuleId } from "@/lib/tuvi/remedy-capsules";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

/** "Thỉnh Đơn Bồi Mệnh": delivery form → J&T fee by province → VietQR. */
export function RemedyCheckout({ capsule }: { capsule: CapsuleId }) {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const { user } = useAccount();
  const start = useServerFn(startRemedyCheckout);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", province: "", address: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [paid, setPaid] = useState(false);
  const ship = f.province ? shippingFor(f.province) : null;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { const c = await start({ data: { capsule, ...f } }); setOpen(false); setCheckout(c); }
    catch { setErr(vi ? "Vui lòng kiểm tra lại họ tên, số điện thoại và địa chỉ." : "Please check your name, phone and address."); }
    finally { setBusy(false); }
  }

  if (!user) return <Link to="/login" className="cta-box rx-cta" onClick={() => { try { sessionStorage.setItem("star-notes:after-login", window.location.pathname); } catch { /* ignore */ } }}>{vi ? "Đăng nhập để Thỉnh Đơn Bồi Mệnh" : "Sign in to reserve my remedy"}</Link>;
  if (paid) return <p className="rx-num" role="status">{vi ? "Đã nhận thanh toán. Bộ đơn đang được chuẩn bị — mã vận đơn J&T sẽ hiện trong trang Của bạn." : "Payment received. Your kit is being prepared — the J&T tracking code will appear on your You page."}</p>;

  return (
    <>
      <button type="button" className="cta-box rx-cta" onClick={() => setOpen(true)}>{vi ? "Thỉnh Đơn Bồi Mệnh" : "Reserve my remedy"}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{vi ? `Thỉnh bộ ${capsule}` : `Reserve the ${capsule} kit`}</DialogTitle>
            <DialogDescription>{vi ? "Giao bằng J&T Express. Phí ship tính theo tỉnh/thành nhận hàng." : "Delivered by J&T Express. Shipping depends on your province."}</DialogDescription>
          </DialogHeader>
          <form className="stack rx-form" onSubmit={submit}>
            <label>{vi ? "Họ và tên" : "Full name"}<input required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></label>
            <label>{vi ? "Số điện thoại nhận hàng" : "Phone number"}<input required inputMode="tel" pattern="[0-9+ .\-]{9,15}" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
            <label>{vi ? "Tỉnh / Thành phố" : "Province / City"}
              <select required value={f.province} onChange={set("province")}>
                <option value="">{vi ? "Chọn tỉnh/thành" : "Choose province"}</option>
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label>{vi ? "Địa chỉ chi tiết (số nhà, đường, phường/xã)" : "Street address (house no., street, ward)"}<textarea required minLength={8} rows={2} value={f.address} onChange={set("address")} autoComplete="street-address" /></label>
            <dl className="rx-total">
              <div><dt>{vi ? "Bộ đơn" : "Kit"}</dt><dd>{vnd(REMEDY_KIT_PRICE_VND)}</dd></div>
              <div><dt>{vi ? "Phí ship J&T" : "J&T shipping"}</dt><dd>{ship == null ? "—" : vnd(ship)}</dd></div>
              <div><dt><strong>{vi ? "Tổng thanh toán" : "Total"}</strong></dt><dd><strong>{ship == null ? "—" : vnd(REMEDY_KIT_PRICE_VND + ship)}</strong></dd></div>
            </dl>
            {err && <p role="alert" className="small">{err}</p>}
            <Button type="submit" className="cta-box" disabled={busy}>{busy ? "…" : vi ? "Tạo mã VietQR" : "Get VietQR"}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <PaymentDialog checkout={checkout} onClose={() => setCheckout(null)} onPaid={() => { setCheckout(null); setPaid(true); }} />
    </>
  );
}
