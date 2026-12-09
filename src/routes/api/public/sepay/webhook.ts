import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Payload = z.object({
  id: z.number().int(),
  transferType: z.string(),
  transferAmount: z.number(),
  content: z.string().max(500).default(""),
  code: z.string().nullable().optional(),
}).passthrough();

/** SePay bank-transfer webhook. SePay sends "Authorization: Apikey <key>"; nothing is processed without it. */
export const Route = createFileRoute("/api/public/sepay/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["SEPAY_API_KEY"];
        const auth = request.headers.get("authorization") ?? "";
        if (!key) return new Response("Unauthorized", { status: 401 });
        const { createHash, timingSafeEqual } = await import("node:crypto");
        const digest = (v: string) => createHash("sha256").update(v, "utf8").digest();
        if (!timingSafeEqual(digest(auth), digest(`Apikey ${key}`))) return new Response("Unauthorized", { status: 401 });
        const parsed = Payload.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ success: false }, { status: 400 });
        const p = parsed.data;
        if (p.transferType !== "in") return Response.json({ success: true });
        const { findCode, normalizeAccount } = await import("@/lib/membership");
        const acct = (p as Record<string, unknown>)["accountNumber"];
        if (typeof acct === "string" && acct.trim() && normalizeAccount(acct) !== normalizeAccount(process.env["SEPAY_BANK_ACCOUNT"])) {
          return Response.json({ success: true, result: "other_account" });
        }
        const code = findCode(`${p.code ?? ""} ${p.content}`);
        if (!code) return Response.json({ success: true, result: "no_code" });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.rpc("settle_sepay_payment", { _tx: p.id, _code: code, _amount: Math.round(p.transferAmount), _payload: p as never });
        if (error) { console.error("sepay", error); return Response.json({ success: false }, { status: 500 }); }
        return Response.json({ success: true, result: data });
      },
    },
  },
});
