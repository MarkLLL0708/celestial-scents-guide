import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/provider";
import { membershipText, vnd } from "@/i18n/membership";
import { orderStatus } from "@/data/membership.functions";

export interface Checkout { orderId: string; code: string; amount: number; qrUrl: string | null; bank: string | null; account: string | null }

/** VietQR transfer popup; checks every 3 seconds and calls onPaid once the bank confirms. */
export function PaymentDialog({ checkout, onClose, onPaid }: { checkout: Checkout | null; onClose: () => void; onPaid: () => void }) {
  const { lang } = useLanguage();
  const m = membershipText(lang);
  const status = useServerFn(orderStatus);
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (!checkout) return;
    setPaid(false);
    const id = setInterval(async () => {
      const r = await status({ data: { id: checkout.orderId } }).catch(() => null);
      if (r?.status === "paid") { clearInterval(id); setPaid(true); onPaid(); }
    }, 3000);
    return () => clearInterval(id);
  }, [checkout, status, onPaid]);
  return (
    <Dialog open={Boolean(checkout)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="pay-dialog">
        <DialogHeader>
          <DialogTitle>{m.payTitle}</DialogTitle>
          <DialogDescription>{m.payHelp}</DialogDescription>
        </DialogHeader>
        {checkout && (checkout.qrUrl ? (
          <div className="pay-body">
            <img src={checkout.qrUrl} alt="VietQR" width={240} height={240} className="pay-qr" />
            <dl className="pay-facts">
              <div><dt>{m.payAmount}</dt><dd>{vnd(checkout.amount)}</dd></div>
              <div><dt>{m.payNote}</dt><dd><strong>{checkout.code}</strong></dd></div>
              <div><dt>{m.payBank}</dt><dd>{checkout.bank} · {checkout.account}</dd></div>
            </dl>
            <p role="status" className="muted">{paid ? m.payDone : m.payWaiting}</p>
          </div>
        ) : <p role="alert">{m.payNotReady}</p>)}
      </DialogContent>
    </Dialog>
  );
}
