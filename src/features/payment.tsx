import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/provider";
import { membershipText, vnd } from "@/i18n/membership";
import { orderStatus } from "@/data/membership.functions";

export interface Checkout { orderId: string; code: string; amount: number; qrUrl: string | null; backupQrUrl?: string | null; bank: string | null; account: string | null }

function CopyButton({ value, lang }: { value: string; lang: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="nn-button nn-text pay-copy" onClick={() => {
      void navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); });
    }}>
      {done ? (lang === "vi" ? "Đã chép" : "Copied") : (lang === "vi" ? "Chép" : "Copy")}
    </button>
  );
}

/** VietQR transfer popup; checks every 3 seconds and calls onPaid once the bank confirms. */
export function PaymentDialog({ checkout, onClose, onPaid }: { checkout: Checkout | null; onClose: () => void; onPaid: () => void }) {
  const { lang } = useLanguage();
  const m = membershipText(lang);
  const status = useServerFn(orderStatus);
  const [paid, setPaid] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { setSrc(checkout?.qrUrl ?? checkout?.backupQrUrl ?? null); }, [checkout]);
  useEffect(() => {
    if (!checkout) return;
    setPaid(false);
    const id = setInterval(async () => {
      const r = await status({ data: { id: checkout.orderId } }).catch(() => null);
      if (r?.status === "paid") { clearInterval(id); setPaid(true); onPaid(); }
    }, 3000);
    return () => clearInterval(id);
  }, [checkout, status, onPaid]);
  const onImgError = () => {
    if (checkout?.backupQrUrl && src !== checkout.backupQrUrl) setSrc(checkout.backupQrUrl);
    else setSrc(null);
  };
  return (
    <Dialog open={Boolean(checkout)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="pay-dialog">
        <DialogHeader>
          <DialogTitle>{m.payTitle}</DialogTitle>
          <DialogDescription>{m.payHelp}</DialogDescription>
        </DialogHeader>
        {checkout && (
          <div className="pay-body">
            {src ? (
              <img src={src} onError={onImgError} alt="VietQR" width={240} height={240} className="pay-qr" />
            ) : (
              <p role="status" className="muted">{lang === "vi" ? "Không tải được mã QR — hãy chuyển khoản thủ công với thông tin dưới đây." : "The QR could not load — transfer manually with the details below."}</p>
            )}
            <dl className="pay-facts">
              <div><dt>{m.payAmount}</dt><dd>{vnd(checkout.amount)} <CopyButton value={String(checkout.amount)} lang={lang} /></dd></div>
              <div><dt>{m.payNote}</dt><dd><strong>{checkout.code}</strong> <CopyButton value={checkout.code} lang={lang} /></dd></div>
              <div><dt>{m.payBank}</dt><dd>{checkout.bank} · {checkout.account} {checkout.account && <CopyButton value={checkout.account} lang={lang} />}</dd></div>
            </dl>
            <p role="status" className="muted">{paid ? m.payDone : m.payWaiting}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
