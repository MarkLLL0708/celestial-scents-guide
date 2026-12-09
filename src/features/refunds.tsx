import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/provider";
import { adminRefunds, decideRefund, myRefundables, requestRefund } from "@/data/membership.functions";

/** Placeholder until the owner supplies the real Zalo number. */
export const SUPPORT_ZALO_URL = "https://zalo.me/8615300435697";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

function kindLabel(kind: string, vi: boolean) {
  if (kind === "premium") return vi ? "Bài luận đầy đủ" : "Full reading";
  if (kind.startsWith("remedy:")) return (vi ? "Bộ Bồi Mệnh " : "Remedy kit ") + kind.slice(7);
  if (kind.startsWith("incense:")) return vi ? "Nén tâm hương" : "Incense offering";
  if (kind === "master") return vi ? "Buổi gặp Đại Sư" : "Master session";
  return kind;
}

const STATUS: Record<string, [string, string]> = {
  pending: ["Refund requested · under review", "Đã gửi yêu cầu hoàn tiền · đang xem xét"],
  refunded: ["Refunded", "Đã hoàn tiền"],
  declined: ["Refund declined", "Yêu cầu hoàn tiền bị từ chối"],
};

/** Customer: paid orders, refund request form, damaged-kit replacement and the digital policy. */
export function MyRefunds() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const load = useServerFn(myRefundables);
  const send = useServerFn(requestRefund);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof myRefundables>>>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [f, setF] = useState({ reason: "", bank: "", account: "", holder: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const refresh = useCallback(() => load().then(setRows).catch(() => setRows([])), [load]);
  useEffect(() => { void refresh(); }, [refresh]);
  if (!rows.length) return null;
  const current = rows.find((r) => r.id === open);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!open) return;
    setBusy(true); setErr("");
    try {
      const r = await send({ data: { orderId: open, ...f } });
      if (r.error === "credit_used") setErr(vi ? "Đơn này đã được chuyển thành tín dụng tư vấn nên không thể hoàn tiền." : "This order was already turned into consultation credit, so it can't be refunded.");
      else if (r.error) setErr(vi ? "Đơn này đã có yêu cầu hoặc không hợp lệ." : "This order already has a request or is not eligible.");
      else { setOpen(null); setF({ reason: "", bank: "", account: "", holder: "" }); await refresh(); }
    } catch { setErr(vi ? "Vui lòng kiểm tra lại: lý do ít nhất 10 ký tự, số tài khoản chỉ gồm chữ số." : "Please check: reason at least 10 characters, account number digits only."); }
    finally { setBusy(false); }
  }

  return (
    <section className="member-card" aria-labelledby="m-refund">
      <h2 id="m-refund" className="label member-kicker">{vi ? "Đơn hàng & hoàn tiền" : "Orders & refunds"}</h2>
      <ul className="stack">
        {rows.map((r) => {
          const remedy = r.kind.startsWith("remedy:");
          return (
            <li key={r.id} className="remedy-row">
              <p><strong>{kindLabel(r.kind, vi)}</strong> · {vnd(r.amount)} · {r.code}</p>
              {r.refund && <p className="small muted">{STATUS[r.refund]?.[vi ? 1 : 0] ?? r.refund}</p>}
              <div className="member-actions">
                {!r.refund && <Button size="sm" variant="outline" onClick={() => { setErr(""); setOpen(r.id); }}>{vi ? "Yêu cầu hoàn tiền" : "Request refund"}</Button>}
                {remedy && <Button asChild size="sm" variant="outline"><a href={SUPPORT_ZALO_URL} target="_blank" rel="noopener noreferrer">{vi ? "Báo hàng hỏng · Đổi hàng" : "Damaged? Request replacement"}</a></Button>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="small muted">{vi
        ? "Chính sách: Bài luận Tử Vi là sản phẩm số, được tạo và giao ngay khi mở khóa nên không hoàn tiền sau khi đã mở. Trường hợp thanh toán trùng hoặc lỗi hệ thống sẽ được hoàn đầy đủ. Bộ Bồi Mệnh bị hỏng khi vận chuyển được đổi mới miễn phí — gửi ảnh mở hộp qua Zalo trong 48 giờ sau khi nhận hàng."
        : "Policy: Tử Vi readings are digital and delivered instantly on unlock, so they are non-refundable once opened. Duplicate payments or system errors are refunded in full. Remedy kits damaged in shipping are replaced free — send unboxing photos via Zalo within 48 hours of delivery."}</p>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="picker-dialog">
          <DialogTitle>{vi ? "Yêu cầu hoàn tiền" : "Request a refund"}</DialogTitle>
          {current && <p className="small muted">{kindLabel(current.kind, vi)} · {vnd(current.amount)} · {current.code}</p>}
          <form className="stack rx-form" onSubmit={submit}>
            <label>{vi ? "Lý do" : "Reason"}<textarea className="input" rows={3} required minLength={10} maxLength={1500} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></label>
            <label>{vi ? "Ngân hàng" : "Bank name"}<input className="input" required maxLength={80} value={f.bank} onChange={(e) => setF({ ...f, bank: e.target.value })} /></label>
            <label>{vi ? "Số tài khoản" : "Account number"}<input className="input" required inputMode="numeric" pattern="[0-9]{6,20}" value={f.account} onChange={(e) => setF({ ...f, account: e.target.value.replace(/\D/g, "") })} /></label>
            <label>{vi ? "Tên chủ tài khoản" : "Account holder name"}<input className="input" required maxLength={80} value={f.holder} onChange={(e) => setF({ ...f, holder: e.target.value })} /></label>
            {err && <p role="alert">{err}</p>}
            <Button type="submit" disabled={busy} className="picker-confirm">{busy ? "…" : vi ? "Gửi yêu cầu" : "Send request"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** Admin: refund requests with bank details; mark refunded after a manual transfer. */
export function AdminRefunds() {
  const load = useServerFn(adminRefunds);
  const decide = useServerFn(decideRefund);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof adminRefunds>>>([]);
  const refresh = useCallback(() => load().then(setRows).catch(() => setRows([])), [load]);
  useEffect(() => { void refresh(); }, [refresh]);
  return (
    <>
      <h2>Refund requests</h2>
      {!rows.length && <p className="small muted">No refund requests.</p>}
      <ul className="stack">
        {rows.map((r) => (
          <li key={r.id} className="remedy-row">
            <p>{r.created.slice(0, 10)} · {r.kind} · {r.code} · <strong>{vnd(r.amount)}</strong> · {r.status}</p>
            <p className="small">{r.bank} · {r.account} · {r.holder}</p>
            <p className="small muted">{r.reason}</p>
            {r.status === "pending" && <div><Button size="sm" onClick={() => void decide({ data: { id: r.id, status: "refunded" } }).then(refresh)}>Mark refunded</Button> <Button size="sm" variant="outline" onClick={() => void decide({ data: { id: r.id, status: "declined" } }).then(refresh)}>Decline</Button></div>}
          </li>
        ))}
      </ul>
    </>
  );
}
