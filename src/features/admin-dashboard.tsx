import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/data/auth";
import { adminOverview, createSalesLink, deleteSalesLink, markInquiry } from "@/data/admin.functions";
import { AdminPayments } from "@/features/master";
import { supabase } from "@/integrations/supabase/client";

type Tab = "orders" | "sales" | "support";
const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

export function AdminDashboard() {
  const { user, ready } = useAccount();
  const overview = useServerFn(adminOverview);
  const create = useServerFn(createSalesLink);
  const remove = useServerFn(deleteSalesLink);
  const mark = useServerFn(markInquiry);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminOverview>> | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("orders");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => overview().then((d) => { setData(d); setErr(""); }).catch(() => setErr("forbidden")), [overview]);
  useEffect(() => { if (user) void load(); }, [user, load]);

  const gate = (title: string, body: string, action?: React.ReactNode) => (
    <div className="admin-gate">
      <div className="member-card member-hero admin-gate-card">
        <p className="label member-kicker">Tuvi12 · Owner</p>
        <h1 className="member-title">{title}</h1>
        <p>{body}</p>
        {action}
      </div>
    </div>
  );
  if (!ready) return gate("Owner sanctuary", "Checking your account…");
  if (!user) return gate("Owner sanctuary", "Please sign in with the owner account to see orders, shipping, refunds and sales links.", <Button asChild><Link to="/login">Sign in</Link></Button>);
  if (err) return gate("Owner only", "This page is for the owner account only. Sign out and sign in with the owner email.");
  if (!data) return gate("Owner sanctuary", "Loading your dashboard…");

  async function addLink(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const r = await create({ data: { code: code.trim().toLowerCase(), name } });
    if (r.error) setMsg(r.error === "taken" ? "That code is already used." : "Could not create the link.");
    else { setName(""); setCode(""); void load(); }
  }
  // Sales links always use the public domain; preview addresses need a Lovable login.
  const origin = typeof window !== "undefined" && window.location.hostname === "localhost" ? window.location.origin : "https://tuvi12.com";
  const m = data.metrics;
  const cards = [
    ["Revenue (paid)", vnd(m.revenue)], ["Paid today", String(m.todayOrders)], ["Awaiting payment", String(m.pendingOrders)],
    ["Kits to ship", String(m.unshipped)], ["Open refunds", String(m.openRefunds)], ["Tickets to reply", String(m.openTickets)],
  ];

  return (
    <div className="page stack admin-dash">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <h1>Owner dashboard</h1>
        <Button variant="secondary" size="sm" onClick={async () => { await supabase.auth.signOut(); window.location.replace("/"); }}>Sign out</Button>
      </div>
      <div className="admin-metrics">
        {cards.map(([k, v]) => <div key={k} className="member-card admin-metric"><p className="label">{k}</p><p className="admin-metric-value">{v}</p></div>)}
      </div>
      <div className="admin-tabs" role="tablist">
        {([["orders", "Orders, shipping & refunds"], ["sales", "Sales links"], ["support", "Support tickets"]] as [Tab, string][]).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "admin-tab active" : "admin-tab"} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === "orders" && <AdminPayments />}

      {tab === "sales" && (
        <section className="stack">
          <form onSubmit={addLink} className="member-card stack">
            <h2>Create a sales link</h2>
            <label className="admin-field">Salesperson name<input className="admin-input" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ngan" /></label>
            <label className="admin-field">Short code (letters, numbers, dashes)<input className="admin-input" required pattern="[a-zA-Z0-9-]{2,32}" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. 001" /></label>
            {msg && <p role="alert">{msg}</p>}
            <div><Button type="submit">Create link</Button></div>
          </form>
          {data.links.length === 0 ? <p className="muted">No sales links yet.</p> : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Link</th><th>Visits</th><th>Sign-ins</th><th>Paid orders</th><th>Revenue</th><th /></tr></thead>
                <tbody>{data.links.map((l) => {
                  const url = `${origin}/?ref=${l.code}`;
                  return (
                    <tr key={l.code}>
                      <td>{l.name}</td>
                      <td><CopyLink url={url} /></td>
                      <td>{l.clicks}</td><td>{l.signups}</td><td>{l.sales}</td><td>{vnd(l.revenue)}</td>
                      <td><Button size="sm" variant="outline" onClick={() => { if (confirm(`Delete link for ${l.name}?`)) void remove({ data: { code: l.code } }).then(load); }}>Delete</Button></td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "support" && (
        <section className="stack">
          {data.inquiries.length === 0 && <p className="muted">No messages yet.</p>}
          {data.inquiries.map((i) => (
            <article key={i.id} className="member-card stack">
              <p className="label">#{i.ticket} · {i.created_at.slice(0, 16).replace("T", " ")} · {i.topic} · {i.status === "pending_staff_review" ? "Needs reply" : i.status === "resolved_staff" ? "Replied" : "Answered by AI"}</p>
              <p><strong>{i.name}</strong> — <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Tuvi12 ticket #${i.ticket}`)}`}>{i.email}</a></p>
              <p style={{ whiteSpace: "pre-line" }}>{i.message}</p>
              <p className="small muted" style={{ whiteSpace: "pre-line" }}>{i.ai_answer}</p>
              {i.status === "pending_staff_review" && <div><Button size="sm" onClick={() => void mark({ data: { id: i.id } }).then(load)}>Mark as replied</Button></div>}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

/** Copies a sales link with visible feedback; falls back to a hidden textarea where the clipboard API is blocked. */
function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const copy = () => {
    const el = ref.current;
    let ok = false;
    if (el) {
      el.focus(); el.select(); el.setSelectionRange(0, url.length);
      try { ok = document.execCommand("copy"); } catch { ok = false; }
    }
    if (!ok && navigator.clipboard) navigator.clipboard.writeText(url).then(() => setDone(true)).catch(() => {});
    if (ok) setDone(true);
    setTimeout(() => setDone(false), 2500);
  };
  return (
    <div className="admin-link-box">
      <input ref={ref} className="admin-input" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Sales link" />
      <Button type="button" size="sm" variant={done ? "default" : "outline"} onClick={copy}>{done ? "Copied! ✓" : "Copy"}</Button>
    </div>
  );
}
