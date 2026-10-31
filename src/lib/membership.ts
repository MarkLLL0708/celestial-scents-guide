/** Membership, booking and guarantee rules. Pure and shared by server and screens. */
export const PREMIUM_PRICE_VND = 199_000;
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
export const vietQrUrl = (bank: string, acc: string, amount: number, code: string) =>
  `https://qr.sepay.vn/img?acc=${encodeURIComponent(acc)}&bank=${encodeURIComponent(bank)}&amount=${amount}&des=${code}`;
