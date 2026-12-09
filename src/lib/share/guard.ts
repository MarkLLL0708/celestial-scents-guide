/** Pure checks for public share text: no links, domains, email addresses or long digit runs (phone/bank numbers). */
const URL_RE = /https?:|www\./i;
const DOMAIN_RE = /\b[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.[a-z]{2,}\b/iu;
const EMAIL_RE = /[^\s@]+@[^\s@]+/;

export function unsafeShareText(text: string): boolean {
  if (URL_RE.test(text) || EMAIL_RE.test(text) || DOMAIN_RE.test(text)) return true;
  return /\d{8,}/.test(text.replace(/[\s.\-]/g, ""));
}

export type ShareTier = "free" | "premium" | "palm" | "number" | "compatibility";
export type ShareAccess = { premium: boolean; palm: boolean; compatibility: boolean };

/** Tiers other than free/number are kept only when the signed-in user really has that access. */
export function allowedShareTier(tier: ShareTier, access: ShareAccess | null): ShareTier {
  if (tier === "free" || tier === "number") return tier;
  if (!access) return "free";
  if (tier === "premium") return access.premium ? tier : "free";
  if (tier === "palm") return access.palm ? tier : "free";
  return access.compatibility || access.premium ? tier : "free";
}
