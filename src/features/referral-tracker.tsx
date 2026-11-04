import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAccount } from "@/data/auth";
import { claimSalesRef, recordSalesClick } from "@/data/admin.functions";

const KEY = "sn:ref";

/** Remembers ?ref=code from sales links, counts the visit, and credits the salesperson once the visitor signs in. */
export function ReferralTracker() {
  const { user } = useAccount();
  const click = useServerFn(recordSalesClick);
  const claim = useServerFn(claimSalesRef);
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref")?.trim().toLowerCase();
    if (!ref || !/^[a-z0-9-]{2,32}$/.test(ref)) return;
    try { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, ref); } catch { /* ignore */ }
    void click({ data: { code: ref } }).catch(() => {});
  }, [click]);
  useEffect(() => {
    if (!user) return;
    let ref: string | null = null;
    try { ref = localStorage.getItem(KEY); } catch { /* ignore */ }
    if (!ref) return;
    void claim({ data: { code: ref } }).then(() => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }).catch(() => {});
  }, [user, claim]);
  return null;
}
