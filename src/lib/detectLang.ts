// Pure, dependency-free language guesser used by the support AI.
// Answers in the language the customer actually wrote in, regardless of the
// interface language they happen to have selected.
export type Lang = "en" | "vi";

// Letter shapes that only exist in Vietnamese.
const VI_SHAPES = /[\u0111\u0110\u01A1\u01A0\u01B0\u01AF\u0103\u0102]/; // đ Đ ơ Ơ ư Ư ă Ă
const HOOK = "\u0309"; // dấu hỏi trên (bắc/trắc) — không dùng ở tiếng Pháp/Bồ
const DOT = "\u0323"; // dấu nặng
const CIRC = "\u0302"; // dấu mũ
const BREVE = "\u0306"; // dấu breve (ă)
const HORN = "\u030B"; // dấu móc (ơ/ư)

function strip(word: string): string {
  return word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** True when a single word carries a mark Vietnamese alone uses. */
function isVietnameseWord(word: string): boolean {
  if (VI_SHAPES.test(word)) return true;
  const nfd = word.normalize("NFD");
  const marks = [...nfd].filter((c) => c >= "\u0300" && c <= "\u036f");
  if (marks.length === 0) return false;
  if (nfd.includes(HOOK) || nfd.includes(DOT)) return true;
  const base = strip(word);
  if (/[aeiouy]/.test(base) && (nfd.includes(CIRC) || nfd.includes(BREVE) || nfd.includes(HORN))) return true;
  return marks.length >= 2; // e.g. ề, ố, ữ — stacked tone + shape
}

// Words typed without any diacritics, as people do in chat.
const VI_ASCII = new Set([
  "chao", "ban", "toi", "toi", "minh", "hoi", "gia", "bao", "nhieu", "khong", "hok", "va", "la",
  "lam", "cam", "on", "giup", "phai", "nen", "con", "truoc", "trc", "sau", "hom", "nay", "gio",
  "tien", "chuyen", "ck", "khoan", "huong", "dan", "ngay", "duoc", "dc", "biet", "muon", "sai",
  "dung", "xin", "mong", "goi", "cho", "thi", "nhu", "roi", "da", "se", "dang", "cung", "ho",
  "ay", "kia", "nu", "nam", "que", "lai", "ve", "den", "di", "voi", "cua", "duoi", "tren", "giua",
  "sao", "lam", "so", "thanh", "toan", "dang", "ky", "thue", "mua", "mo", "thap", "huong", "ne",
]);

// Function words that only English uses.
const EN_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "is", "are", "was", "were", "be", "been", "do", "does",
  "did", "have", "has", "had", "will", "would", "could", "should", "can", "may", "i", "me", "my",
  "you", "your", "we", "our", "they", "them", "it", "its", "this", "that", "these", "those", "there",
  "here", "how", "what", "when", "where", "why", "who", "which", "much", "many", "for", "with",
  "about", "from", "to", "of", "in", "on", "at", "by", "as", "not", "just", "please", "tell", "want",
  "need", "know", "get", "got", "make", "made", "like", "really", "still", "even", "after", "before",
  "today", "tomorrow", "price", "cost", "payment", "refund", "reading", "chart", "time", "day",
  "week", "month", "year", "book", "session", "master", "incense", "link", "share", "friend",
  "question", "answer", "email", "bank", "transfer", "card", "site", "website", "app",
]);

/**
 * Guess the language a customer wrote in.
 * Vietnamese wins when its own marks/words clearly outweigh English function words.
 */
export function detectLang(text: string): Lang {
  const words = (text || "").toLowerCase().match(/[\p{L}]+/gu) || [];
  if (words.length === 0) return "en";
  let vi = 0;
  let en = 0;
  for (const w of words) {
    if (isVietnameseWord(w)) vi += 3;
    else if (VI_ASCII.has(strip(w))) vi += 1;
    if (EN_WORDS.has(w)) en += 1;
  }
  return vi > en ? "vi" : "en";
}
