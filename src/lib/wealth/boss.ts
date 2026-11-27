/**
 * "Mệnh Làm Chủ Hay Làm Thuê" — pure wealth-tier engine distilled from the WSA9BOSS rule pack
 * (home = day/hour pillars, outside = year/month; controlling the year's wealth/officer = top tier,
 * the month's = middle tier, none = salaried). Timing uses the BaZi 10-year luck periods (大运) from luck.ts.
 * Deterministic: same chart, same verdict. No AI writes any verdict.
 */
export type Lang = "vi" | "en";
export type Tier = "empire" | "master" | "pillar";
export type Method = "combine" | "clash" | "harm" | "punish" | "stem" | "vault" | "none";
type El = "wood" | "fire" | "earth" | "metal" | "water";

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const STEM_EL: El[] = ["wood", "wood", "fire", "fire", "earth", "earth", "metal", "metal", "water", "water"];
const HIDDEN: Record<string, string> = { 子: "癸", 丑: "己癸辛", 寅: "甲丙戊", 卯: "乙", 辰: "戊乙癸", 巳: "丙戊庚", 午: "丁己", 未: "己丁乙", 申: "庚壬戊", 酉: "辛", 戌: "戊辛丁", 亥: "壬甲" };
const CONTROLS: Record<El, El> = { wood: "earth", fire: "metal", earth: "water", metal: "wood", water: "fire" };
const VAULT: Record<string, El> = { 辰: "water", 戌: "fire", 丑: "metal", 未: "wood" };
const pair = (s: string) => s.split(" ").map((p) => [p[0]!, p[1]!] as const);
const CLASH = new Set(pair("子午 丑未 寅申 卯酉 辰戌 巳亥").flatMap(([a, b]) => [a + b, b + a]));
const COMBINE = new Set(pair("子丑 寅亥 卯戌 辰酉 巳申 午未").flatMap(([a, b]) => [a + b, b + a]));
const HARM = new Set(pair("子未 丑午 寅巳 卯辰 申亥 酉戌").flatMap(([a, b]) => [a + b, b + a]));
const PUNISH = new Set(pair("寅巳 巳申 申寅 丑戌 戌未 未丑 子卯").flatMap(([a, b]) => [a + b, b + a]));
const STEM_COMBINE = new Set(pair("甲己 乙庚 丙辛 丁壬 戊癸").flatMap(([a, b]) => [a + b, b + a]));

/** Tie-break when several home characters capture the same pillar: storing/combining beats force. */
const RANK: Method[] = ["vault", "combine", "clash", "punish", "harm", "stem", "none"];
const stemEl = (s: string) => STEM_EL[STEMS.indexOf(s)]!;
export interface Pillars { stems: string[]; branches: string[] }
export function parsePillars(text: string): Pillars | null {
  const parts = text.trim().split(/\s+/);
  if (parts.length !== 4 || parts.some((p) => p.length !== 2 || !STEMS.includes(p[0]!) || !BRANCHES.includes(p[1]!))) return null;
  return { stems: parts.map((p) => p[0]!), branches: parts.map((p) => p[1]!) };
}

function relation(a: string, b: string): Method {
  if (CLASH.has(a + b)) return "clash";
  if (COMBINE.has(a + b)) return "combine";
  if (HARM.has(a + b)) return "harm";
  if (PUNISH.has(a + b)) return "punish";
  return "none";
}

export interface Cycle { stem?: string; branch: string; decade: [number, number] }
export interface WealthVerdict {
  tier: Tier;
  /** Wealth sits in an earthly branch (real, accumulates) rather than only an exposed stem. */
  grounded: boolean;
  method: Method;
  /** Pillar index (0 year, 1 month) whose resources are captured; null = none. */
  target: 0 | 1 | null;
  /** Home branch that does the capturing; its 10-year cycle is the breakthrough. */
  key: string | null;
  boom: [number, number] | null;
  risk: [number, number] | null;
  lateBoss: boolean;
}

export function computeWealth(p: Pillars, cycles: Cycle[]): WealthVerdict {
  const me = stemEl(p.stems[2]!);
  const wealth = CONTROLS[me];
  const officer = (Object.keys(CONTROLS) as El[]).find((e) => CONTROLS[e] === me)!;
  const isRes = (s: string) => { const e = stemEl(s); return e === wealth || e === officer; };
  const resIn = (i: number) => ({ stem: isRes(p.stems[i]!), branch: [...HIDDEN[p.branches[i]!]!].some(isRes) });
  const home = [2, 3];
  let best: { target: 0 | 1; method: Method; key: string; grounded: boolean } | null = null;
  for (const t of [0, 1] as const) {
    const res = resIn(t);
    if (!res.stem && !res.branch) continue;
    for (const h of home) {
      const vault = VAULT[p.branches[t]!] === wealth && CLASH.has(p.branches[h]! + p.branches[t]!) && p.branches[h]! in VAULT;
      const rel = vault ? "vault" : relation(p.branches[h]!, p.branches[t]!);
      const stemRel = STEM_COMBINE.has(p.stems[h]! + p.stems[t]!) && res.stem ? "stem" : "none";
      const method: Method = rel !== "none" ? rel : stemRel;
      if (method === "none") continue;
      const grounded = method !== "stem" && res.branch;
      const better = !best || t < best.target || (t === best.target && (grounded && !best.grounded || grounded === best.grounded && RANK.indexOf(method) < RANK.indexOf(best.method)));
      if (better) best = { target: t, method, key: p.branches[h]!, grounded };
    }
  }
  let tier: Tier = !best ? "pillar" : best.target === 0 && (best.grounded || best.method === "vault") ? "empire" : "master";
  if (best?.target === 1 && !best.grounded) tier = "master";
  const find = (b: string | undefined) => cycles.find((c) => c.branch === b)?.decade ?? null;
  const key = best?.key ?? p.branches[2]!;
  const clashOf = BRANCHES[(BRANCHES.indexOf(key) + 6) % 12];
  const lateBoss = !best && [...HIDDEN[p.branches[3]!]!].some((s) => stemEl(s) === me || STEM_EL[STEMS.indexOf(s)] === CONTROLS[officer]);
  return { tier, grounded: best?.grounded ?? false, method: best?.method ?? "none", target: best?.target ?? null, key: best?.key ?? null, boom: best ? find(best.key) : null, risk: find(clashOf), lateBoss };
}

const yrs = (d: [number, number] | null, birthYear: number, lang: Lang) => !d ? (lang === "vi" ? "chưa thấy chu kỳ rõ" : "no clear cycle") :
  lang === "vi" ? `${d[0]}–${d[1]} tuổi (khoảng ${birthYear + d[0] - 1}–${birthYear + d[1] - 1})` : `ages ${d[0]}–${d[1]} (about ${birthYear + d[0] - 1}–${birthYear + d[1] - 1})`;

const T = {
  vi: {
    tier: { empire: "Mệnh Tạo Lập Đế Chế", master: "Mệnh Tự Do Làm Chủ", pillar: "Mệnh Trụ Cột Nền Tảng" },
    tierText: {
      empire: "Lá số có công cụ ở trụ ngày/giờ chế được nguồn tiền và quyền lực ở trụ năm — tầng xa nhất của xã hội. Bạn hợp đứng ra gom vốn, dẫn đội và làm chủ quy mô lớn, không hợp đứng mãi trong bậc thang lương.",
      master: "Lá số chế được nguồn lực ở trụ tháng — tầng gần, thực tế. Bạn hợp tự làm chủ quy mô vừa: chuyên gia độc lập, cửa hàng, công ty nhỏ, giữ tài sản bằng nhà đất hơn là gom vốn lớn.",
      pillar: "Trụ ngày/giờ chưa có chữ nào chế được tiền và quyền ở năm/tháng. Thu nhập ổn nhất khi dựa vào một nền tảng có sẵn: làm chuyên môn cao, quản lý trong tổ chức. Tự bỏ vốn mạo hiểm dễ hụt hơi.",
    },
    grounded: ["Kho Tiền Thực", "Tiền của bạn nằm ở địa chi — đến chậm nhưng bám lại, dễ thành tài sản (nhà, cổ phần, hàng tồn có giá trị)."],
    floating: ["Tiền Nổi", "Tiền lộ ở thiên can nhiều hơn ở địa chi — vào nhanh, ra cũng nhanh. Cần biến dòng tiền thành tài sản cố định ngay khi có."],
    method: {
      combine: "Kiếm tiền bằng hợp tác: kết nối, đứng giữa hai bên, chia phần.", clash: "Kiếm tiền bằng cạnh tranh trực diện: giành thị phần, dám đổi chỗ, dám đi xa.",
      harm: "Kiếm tiền bằng lối đi riêng, ngách người khác bỏ qua — cần giữ giấy tờ minh bạch vì dễ chạm vùng xám.", punish: "Kiếm tiền dưới áp lực: hợp đồng, kỷ luật, xử lý việc khó người khác né.",
      stem: "Kiếm tiền bằng uy tín và quan hệ — nhưng phần này lộ ra ngoài nhiều hơn là giữ được.", vault: "Kiếm tiền bằng tích trữ: mở kho, gom tài sản, chờ đúng thời điểm thì bán.",
      none: "Kiếm tiền bằng chuyên môn và đều đặn — thu nhập theo công sức, không theo đòn bẩy.",
    },
    boom: "Chu kỳ bùng nổ", risk: "Chu kỳ cảnh báo phá tài",
    boomText: (r: string) => `Khi chu kỳ 10 năm đi tới chính chữ dùng để chế tiền trong lá số: ${r}. Đây là giai đoạn nên mở rộng, ký việc lớn.`,
    riskText: (r: string) => `Chu kỳ xung vào gốc kiếm tiền: ${r}. Không đứng tên vay hộ, không hùn vốn miệng, không dồn hết vốn vào một chỗ.`,
    late: "Trụ giờ có điểm tựa: nửa sau cuộc đời có xu hướng chuyển từ làm thuê sang tự làm.",
  },
  en: {
    tier: { empire: "Empire Builder", master: "Independent Master", pillar: "Foundation Pillar" },
    tierText: {
      empire: "Your day/hour pillars hold tools that capture the money and authority sitting on the year pillar — society's widest layer. You are built to raise capital, lead teams and own at scale, not to stay on a salary ladder.",
      master: "Your chart captures the resources of the month pillar — the near, practical layer. You fit mid-scale ownership: independent specialist, shop, small company, holding wealth in property rather than raising big capital.",
      pillar: "Nothing in your day/hour pillars captures the money and authority of the year or month. Income is steadiest on an existing platform: senior specialist or manager inside an organisation. Risking your own capital drains you.",
    },
    grounded: ["Grounded vault", "Your money sits in earthly branches — slow to arrive but it stays, turning into assets (property, equity, valuable stock)."],
    floating: ["Floating cash", "Money shows in heavenly stems more than branches — fast in, fast out. Convert cash flow into fixed assets as soon as it arrives."],
    method: {
      combine: "You earn through partnership: connecting, brokering, sharing a cut.", clash: "You earn through direct competition: taking market share, moving, going far.",
      harm: "You earn through a side path others overlook — keep paperwork clean, it borders grey areas.", punish: "You earn under pressure: contracts, discipline, handling hard jobs others avoid.",
      stem: "You earn through reputation and relationships — but this shows outward more than it stays.", vault: "You earn by storing: opening a vault, accumulating assets, selling at the right time.",
      none: "You earn through expertise and consistency — income follows effort, not leverage.",
    },
    boom: "Breakthrough cycle", risk: "Wealth-loss warning cycle",
    boomText: (r: string) => `When the 10-year cycle reaches the very character your chart uses to capture wealth: ${r}. Expand and sign big deals here.`,
    riskText: (r: string) => `The cycle that clashes your earning root: ${r}. Do not co-sign loans, make verbal partnerships, or put all capital in one place.`,
    late: "Your hour pillar has support: the second half of life tends to move from employee to self-employed.",
  },
};

export interface Section { id: string; title: string; text: string }
export function freeWealth(v: WealthVerdict, lang: Lang): Section[] {
  const t = T[lang]; const g = v.grounded ? t.grounded : t.floating;
  return [{ id: "structure", title: g[0]!, text: g[1]! }, { id: "method", title: lang === "vi" ? "Cách tiền đến với bạn" : "How money reaches you", text: t.method[v.method] }];
}
export function fullWealth(v: WealthVerdict, birthYear: number, lang: Lang): Section[] {
  const t = T[lang];
  return [
    { id: "tier", title: t.tier[v.tier], text: t.tierText[v.tier] + (v.lateBoss ? " " + t.late : "") },
    { id: "boom", title: t.boom, text: v.boom ? t.boomText(yrs(v.boom, birthYear, lang)) : (lang === "vi" ? "Chưa có chữ chế tiền nên không có một chu kỳ bùng nổ riêng; tiền tăng theo thâm niên và chuyên môn." : "No capturing character, so no single breakthrough cycle; money grows with seniority and expertise.") },
    { id: "risk", title: t.risk, text: v.risk ? t.riskText(yrs(v.risk, birthYear, lang)) : (lang === "vi" ? "Trong các vận 10 năm của đời người chưa gặp vận xung thẳng vào gốc kiếm tiền; rủi ro lớn chủ yếu đến từ quyết định cá nhân, không phải từ vận." : "None of your lifetime 10-year luck periods clashes your earning root directly; big losses would come from personal decisions rather than timing.") },
  ];
}
export const tierName = (tier: Tier, lang: Lang) => T[lang].tier[tier];
