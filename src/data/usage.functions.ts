import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Admin-only tally of AI usage logged in ask_usage (readings, shares, quotas). */
export const askUsage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin } = await context.supabase.rpc("has_role", { user_id: context.userId, role: "admin" });
    if (!admin) throw new Error("Forbidden");
    const { data, error } = await context.supabase
      .from("ask_usage")
      .select("source,subject,created_at")
      .gte("created_at", new Date(Date.now() - 7 * 86400e3).toISOString())
      .limit(10000);
    if (error) throw new Error(error.message);
    const dayAgo = Date.now() - 86400e3;
    const tally = (rows: typeof data) =>
      Object.fromEntries(["ai", "library", "fallback", "limited"].map((s) => [s, rows.filter((r) => r.source === s).length]));
    return {
      day: tally(data.filter((r) => Date.parse(r.created_at) >= dayAgo)),
      week: tally(data),
      visitors: new Set(data.map((r) => r.subject)).size,
    };
  });
