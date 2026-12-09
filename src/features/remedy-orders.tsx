import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { adminRemedyOrders, myRemedyOrders, setRemedyTracking } from "@/data/membership.functions";
import { jtTrackingUrl } from "@/lib/shipping";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

/** Customer: their remedy kits with status and the J&T tracking button. */
export function MyRemedyOrders() {
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const load = useServerFn(myRemedyOrders);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof myRemedyOrders>>>([]);
  useEffect(() => { void load().then(setRows).catch(() => setRows([])); }, [load]);
  if (!rows.length) return null;
  return (
    <section className="member-card" aria-labelledby="m-remedy">
      <h2 id="m-remedy" className="label member-kicker">{vi ? "Đơn Bồi Mệnh" : "Remedy kits"}</h2>
      <ul className="stack">
        {rows.map((r) => (
          <li key={r.id} className="remedy-row">
            <p><strong>{r.capsule}</strong> · {vnd(r.amount)} · {r.code}</p>
            <p className="small muted">{r.refunded ? (vi ? "Đã hoàn tiền" : "Refunded") : !r.paid ? (vi ? "Chờ thanh toán" : "Awaiting payment") : r.tracking ? (vi ? `Đang giao hàng · J&T ${r.tracking}` : `In transit · J&T ${r.tracking}`) : (vi ? "Đã thanh toán · Đang chuẩn bị đơn" : "Paid · Preparing your remedy")}</p>
            {r.paid && !r.refunded && r.tracking && <a className="cta-box" href={jtTrackingUrl(r.tracking)} target="_blank" rel="noopener noreferrer">{vi ? "Tra cứu vận đơn J&T Express" : "Track with J&T Express"}</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Admin: addresses to ship and a box to key in the J&T bill code. */
export function AdminRemedyOrders() {
  const load = useServerFn(adminRemedyOrders);
  const save = useServerFn(setRemedyTracking);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof adminRemedyOrders>>>([]);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const { lang } = useLanguage();
  const vi = lang === "vi";
  const refresh = useCallback(() => load().then(setRows).catch(() => setRows([])), [load]);
  useEffect(() => { void refresh(); }, [refresh]);
  return (
    <>
      <h2>Remedy kits (J&T)</h2>
      {msg && <p role="status" className="small">{msg}</p>}
      <ul className="stack">
        {rows.map((r) => (
          <li key={r.id} className="remedy-row">
            <p>{r.created.slice(0, 10)} · <strong>{r.capsule}</strong> · {vnd(r.amount)} · {r.code} · {r.paid ? "PAID" : "pending"}</p>
            <p className="small">{r.name} · {r.phone} · {r.address}, {r.province}</p>
            {r.cancelled && (
              <p className="small" role="note"><strong>{r.tracking ? (vi ? "Đã hoàn tiền sau khi gửi – thu hồi hàng" : "Refunded after shipping – recover kit") : (vi ? "Đã hoàn tiền – huỷ, không gửi hàng" : "Refunded – cancelled, do not ship")}</strong></p>
            )}
            {r.paid && !r.cancelled && (
              <form className="remedy-track" onSubmit={(e) => { e.preventDefault(); const t = (codes[r.id] ?? "").trim(); void save({ data: { id: r.id, tracking: t } }).then((x) => { setMsg(x.ok ? `Saved ${t}` : x.reason === "refunded" ? (vi ? "Đơn đã hoàn tiền – không thể gửi hàng" : "Refunded order – cannot be shipped") : "Could not save"); void refresh(); }).catch(() => setMsg("Tracking code must be 6–30 letters/digits.")); }}>
                <input aria-label="J&T tracking code" placeholder={r.tracking ?? "J&T tracking code"} value={codes[r.id] ?? ""} onChange={(e) => setCodes((c) => ({ ...c, [r.id]: e.target.value }))} />
                <Button type="submit" size="sm">{r.tracking ? "Update" : "Save"}</Button>
                {r.tracking && <a className="small" href={jtTrackingUrl(r.tracking)} target="_blank" rel="noopener noreferrer">Check</a>}
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
