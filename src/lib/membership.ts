/** Membership, booking and guarantee rules. Pure and shared by server and screens. */
export const PREMIUM_PRICE_VND = 199_000;
/** Full palm reading unlock (one-time, per account). */
export const PALM_PRICE_VND = 99_000;
/** Standalone detailed couple reading, one-time per account; premium members retain access. */
export const COMPATIBILITY_PRICE_VND = 99_000;
export const WEALTH_PRICE_VND = 99_000;
export const MASTER_PRICE_VND = 1_500_000;
export const MASTER_MINUTES = 60;
/** Option B: 30% of the premium fee becomes credit toward a Grand Master session; never cash. */
export const GUARANTEE_RATE = 0.3;
/** Readings cover December 2026 to the end of 2028 and stop there. */
export const READING_WINDOW = { from: "2026-12", to: "2028-12" } as const;
/** Free tier only covers December 2026 to June 2027. */
export const FREE_WINDOW = { from: "2026-12", to: "2027-06" } as const;
/** Claims open 1 Oct 2027 and close 31 Dec 2027 (Vietnam time). */
export const CLAIM_OPENS = Date.UTC(2027, 9, 1, -7);
export const CLAIM_CLOSES = Date.UTC(2028, 0, 1, -7);

export const FREE_TOPICS = ["self", "career", "wealth", "love"] as const;
export const PREMIUM_TOPICS = ["window", "health", "timing", "siblings", "children", "travel", "network", "property", "inner", "parents"] as const;

export const guaranteeCredit = (paidVnd: number) => Math.round(paidVnd * GUARANTEE_RATE);
export const claimOpen = (now: number) => now >= CLAIM_OPENS && now < CLAIM_CLOSES;
/** Credit is applied up to the session price; the rest is paid by transfer. */
export const bookingDue = (price: number, credit: number) => {
  const applied = Math.max(0, Math.min(price, credit));
  return { applied, due: price - applied };
};
export const transferCode = (rand: () => number = Math.random) => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "SN";
  for (let i = 0; i < 8; i++) s += abc[Math.floor(rand() * abc.length)];
  return s;
};
/** Finds our transfer code inside a bank transfer description. */
export const findCode = (content: string) => content.toUpperCase().match(/SN[A-Z2-9]{8}/)?.[0] ?? null;

/** Bookable slots: next 14 days from tomorrow, 10:00, 14:00 and 19:30 Vietnam time (UTC+7). */
export function masterSlots(now: number): string[] {
  const out: string[] = [];
  const vnNow = new Date(now + 7 * 3600_000);
  for (let d = 1; d <= 14; d++) {
    for (const [h, m] of [[10, 0], [14, 0], [19, 30]] as const) {
      out.push(new Date(Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate() + d, h - 7, m)).toISOString());
    }
  }
  return out;
}
/** Business bank used when the secrets are missing, so the QR never breaks. */
export const DEFAULT_BANK = "VietinBank";
export const DEFAULT_ACCOUNT = "101888586345";
const BANK_ALIASES: Array<[RegExp, string]> = [
  [/vietin|icb|ctg/, "VietinBank"], [/vietcom|vcb/, "Vietcombank"], [/^mb|military/, "MBBank"],
  [/techcom|tcb/, "Techcombank"], [/bidv/, "BIDV"], [/agri/, "Agribank"], [/acb/, "ACB"], [/vpb|vp ?bank/, "VPBank"], [/tpb|tp ?bank/, "TPBank"], [/sacom|stb/, "Sacombank"],
];
/** Cleans free-typed bank names ("vietin bank hanoi") into the VietQR bank code. */
export function normalizeBank(raw: string | undefined | null): string {
  const s = (raw ?? "").trim().toLowerCase();
  if (!s) return DEFAULT_BANK;
  for (const [re, code] of BANK_ALIASES) if (re.test(s)) return code;
  return raw!.trim().replace(/\s+/g, "");
}
export const normalizeAccount = (raw: string | undefined | null) => (raw ?? "").replace(/\D/g, "") || DEFAULT_ACCOUNT;
export const vietQrUrl = (bank: string, acc: string, amount: number, code: string) =>
  `https://qr.sepay.vn/img?acc=${encodeURIComponent(acc)}&bank=${encodeURIComponent(bank)}&amount=${amount}&des=${code}`;
/** Backup image from the national VietQR service. */
export const vietQrBackupUrl = (bank: string, acc: string, amount: number, code: string) =>
  `https://img.vietqr.io/image/${encodeURIComponent(bank)}-${encodeURIComponent(acc)}-qr_only.png?amount=${amount}&addInfo=${code}`;

/** Voluntary incense offerings (Thắp Nén Tâm Hương). One free stick; three donation tiers. */
export const INCENSE_TIERS = [
  { id: "binh-an", amount: 19_000, sticks: 1 },
  { id: "khai-van", amount: 49_000, sticks: 3 },
  { id: "dai-cat", amount: 99_000, sticks: 3 },
] as const;
export type IncenseTierId = (typeof INCENSE_TIERS)[number]["id"];
export const incenseAmount = (id: string) => INCENSE_TIERS.find((t) => t.id === id)?.amount ?? null;
/** A lit offering burns for 3 hours. */
export const INCENSE_BURN_MS = 3 * 3600_000;
/** Peace = 1 stick; Opening luck = 3 sticks; Grand blessing = 3 sticks + both candles. */
export const incenseFlames = (id: IncenseTierId) => ({ sticks: INCENSE_TIERS.find((t) => t.id === id)?.sticks ?? 0, candles: id === "dai-cat" });
