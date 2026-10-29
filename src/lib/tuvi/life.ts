/**
 * Life-event consultation (owner brief, 29 Oct 2026): answers concrete questions — what work pays, who you marry,
 * which years bring a move, a money freeze or a health check — for the reader's own situation.
 * Pure and deterministic. Each section lists the uploaded skill packs whose rules it applies (`sources`, internal only).
 * Customer text never names stars, palaces or classical terms; Vietnamese is plain everyday speech.
 */
import { palaceOf, rulers, nominalAge } from "./reading";
import type { TuviChart, TuviPalace } from "./types";

export type Lang = "en" | "vi";
export type Rel = "single" | "dating" | "married" | "divorced";
export type Work = "employee" | "owner" | "freelance" | "transition";
export type HealthFocus = "prevent" | "symptoms" | "surgery";
export interface LifeContext { rel: Rel; work: Work; health: HealthFocus; year: number }
export interface LifeSection { id: string; title: string; lines: string[]; sources: string[] }

const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const LUCKY = ["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存"];
const SHA = ["擎羊", "陀罗", "火星", "铃星", "地空", "地劫"];
type Group = "mover" | "steady" | "leader" | "thinker";
const GROUP: Record<string, Group> = {
  七杀: "mover", 破军: "mover", 贪狼: "mover", 廉贞: "mover",
  天同: "steady", 天梁: "steady", 天相: "steady", 太阴: "steady", 天府: "steady",
  紫微: "leader", 太阳: "leader", 武曲: "leader",
  天机: "thinker", 巨门: "thinker",
};

const T = (l: Lang, en: string, vi: string) => (l === "en" ? en : vi);
const yearBranch = (y: number) => BRANCHES[(((y - 4) % 12) + 12) % 12];
const all = (p: TuviPalace) => [...p.major, ...p.minor];
const has = (p: TuviPalace, ...names: string[]) => all(p).some((s) => names.includes(s.name));
const mut = (p: TuviPalace, m: string) => all(p).some((s) => s.mutagen === m);
const shaCount = (p: TuviPalace) => p.minor.filter((s) => SHA.includes(s.name)).length;

/** Positive = supported, negative = strained. Used for decades, years and palaces alike. */
export function score(p: TuviPalace) {
  let s = p.minor.filter((x) => LUCKY.includes(x.name)).length;
  s -= shaCount(p);
  if (mut(p, "禄")) s += 2;
  if (mut(p, "权")) s += 1;
  if (mut(p, "科")) s += 1;
  if (mut(p, "忌")) s -= 2;
  return s;
}
const tone = (p: TuviPalace): "good" | "mixed" | "hard" => (score(p) >= 2 ? "good" : score(p) <= -1 ? "hard" : "mixed");
export function groupOf(c: TuviChart, name: string): Group {
  const main = rulers(c, palaceOf(c, name)).stars[0];
  return (main && GROUP[main.name]) || "steady";
}
export const yearPalace = (c: TuviChart, y: number) => c.palaces.find((p) => p.branch === yearBranch(y))!;
export const decadeAt = (c: TuviChart, age: number) => c.palaces.find((p) => age >= p.decade[0] && age <= p.decade[1]);
const yearsFor = (c: TuviChart, from: number, n: number, pick: (p: TuviPalace) => boolean) => {
  const out: number[] = [];
  for (let y = from; y < from + n; y++) if (pick(yearPalace(c, y))) out.push(y);
  return out;
};
const list = (l: Lang, ys: number[]) => (ys.length ? ys.join(", ") : T(l, "none in the next twelve years", "không có trong mười hai năm tới"));
const ageOf = (c: TuviChart, y: number) => nominalAge(c, y) - 1;

/* ---------- Everyday meaning of each life area when a decade or a year lands on it ---------- */
const AREA: Record<string, { en: [string, string, string]; vi: [string, string, string] }> = {
  命宫: { en: ["you redefine yourself and others notice the change", "you rebuild who you are; a restless, self-questioning stretch", "you take control of your own direction and it works"], vi: ["bạn thay đổi cách sống, người xung quanh thấy rõ bạn khác đi", "giai đoạn tự vấn, bứt rứt, phải làm lại chính mình", "bạn tự cầm lái cuộc đời mình và đi đúng hướng"] },
  兄弟: { en: ["siblings, close friends and joint money take centre stage", "money lent or shared with close people goes wrong", "a sibling or partner becomes real backup"], vi: ["anh chị em, bạn thân và chuyện tiền chung chiếm nhiều tâm trí", "tiền cho người thân quen mượn hoặc góp chung dễ mất", "anh chị em hoặc người cộng sự thành chỗ dựa thật sự"] },
  夫妻: { en: ["love and partnership are the main story", "a relationship is tested: distance, arguments or a break", "a serious commitment or marriage is likely"], vi: ["chuyện tình cảm, vợ chồng là chuyện chính", "tình cảm bị thử thách: xa cách, cãi vã hoặc chia tay", "dễ có cam kết nghiêm túc hoặc đám cưới"] },
  子女: { en: ["children, students or a new project you nurture", "worry over a child or a side project drains you", "a birth, a student or a project you raise brings joy"], vi: ["con cái, học trò hoặc một dự án mình ươm", "lo lắng chuyện con cái hoặc dự án phụ làm bạn hao sức", "có tin vui về con cái, học trò hoặc dự án riêng"] },
  财帛: { en: ["income and how you handle money", "cash gets tight; avoid big spending and lending", "income rises clearly and you can save"], vi: ["thu nhập và cách bạn giữ tiền", "tiền bị kẹt, tránh chi lớn và cho vay", "thu nhập tăng rõ, để dành được"] },
  疾厄: { en: ["your body asks for attention", "a health check or treatment can no longer wait", "you fix old health habits and feel stronger"], vi: ["cơ thể đòi được chăm sóc", "một lần khám hoặc điều trị không thể trì hoãn", "bạn sửa được thói quen cũ, sức khỏe khá lên"] },
  迁移: { en: ["moving, travel or working away from home", "a forced move or trouble while away", "a move or posting abroad opens doors"], vi: ["chuyển chỗ ở, đi xa hoặc làm việc xa nhà", "phải chuyển đi ngoài ý muốn hoặc gặp rắc rối khi đi xa", "chuyển nơi ở hoặc đi xa mở ra cơ hội"] },
  仆役: { en: ["colleagues, staff and your wider circle", "a friend or colleague lets you down or takes credit", "the right people come in and help you climb"], vi: ["đồng nghiệp, cấp dưới, bạn bè xã hội", "bạn bè hoặc đồng nghiệp làm bạn thất vọng, giành công", "gặp đúng người giúp mình đi lên"] },
  官禄: { en: ["work and position are the main story", "a job crisis, restructuring or a boss conflict", "promotion, a title or your own business takes off"], vi: ["công việc, chức vụ là chuyện chính", "biến động công việc: tái cơ cấu, va chạm với sếp", "được thăng chức hoặc việc làm ăn riêng cất cánh"] },
  田宅: { en: ["home, property and family base", "home repairs, a property dispute or moving house", "buying a home or land is well supported"], vi: ["nhà cửa, đất đai, gia đình", "sửa nhà, tranh chấp nhà đất hoặc phải dọn nhà", "thuận lợi mua nhà, mua đất"] },
  福德: { en: ["your inner peace, sleep and what you enjoy", "stress, poor sleep and overthinking", "a calm, contented stretch; good for rest and study"], vi: ["sự bình yên trong lòng, giấc ngủ, thú vui", "căng thẳng, mất ngủ, nghĩ nhiều", "giai đoạn thảnh thơi, hợp nghỉ ngơi và học thêm"] },
  父母: { en: ["parents, bosses and paperwork", "a parent's health or a dispute with authority", "a mentor or senior opens a door; exams and papers go well"], vi: ["cha mẹ, cấp trên, giấy tờ", "sức khỏe cha mẹ hoặc va chạm với cấp trên, giấy tờ", "được người lớn nâng đỡ; thi cử, giấy tờ thuận"] },
};
const areaText = (p: TuviPalace, l: Lang) => {
  const a = AREA[p.name][l];
  return tone(p) === "hard" ? a[1] : tone(p) === "good" ? a[2] : (l === "en" ? "the focus is on " : "trọng tâm là ") + a[0];
};

/* ---------- Health: body areas from the health palace's main star ---------- */
const ORGANS: Record<string, [string, string]> = {
  紫微: ["stomach, spleen and headaches from pressure", "dạ dày, lá lách, đau đầu do áp lực"],
  天机: ["nerves, sleep, liver and limbs", "thần kinh, giấc ngủ, gan và tay chân"],
  太阳: ["eyes, heart, blood pressure and head", "mắt, tim, huyết áp và vùng đầu"],
  武曲: ["lungs, airways, teeth and bones", "phổi, đường hô hấp, răng và xương"],
  天同: ["bladder, kidneys and weight gain", "bàng quang, thận và tăng cân"],
  廉贞: ["blood, circulation, skin and reproductive organs", "máu, tuần hoàn, da và cơ quan sinh dục"],
  天府: ["stomach and digestion", "dạ dày và tiêu hóa"],
  太阴: ["kidneys, hormones and eyes", "thận, nội tiết và mắt"],
  贪狼: ["liver, kidneys and reproductive health", "gan, thận và sức khỏe sinh lý"],
  巨门: ["stomach, mouth, throat and digestion", "dạ dày, miệng, cổ họng và tiêu hóa"],
  天相: ["skin, bladder and urinary tract", "da, bàng quang và đường tiết niệu"],
  天梁: ["stomach and long-running chronic issues", "dạ dày và các bệnh âm ỉ kéo dài"],
  七杀: ["lungs, airways and injuries", "phổi, đường hô hấp và chấn thương"],
  破军: ["kidneys, blood and wounds", "thận, máu và vết thương"],
};

/* ---------- Sections ---------- */
function career(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const p = palaceOf(c, "官禄");
  const g = groupOf(c, "官禄");
  const lines: string[] = [];
  lines.push({
    mover: T(l, "You are not built for a slow corporate ladder. You do best when you can start things, fix crises or run your own unit. In a standard job you tend to leave or switch roles every three to four years.", "Bạn không hợp leo thang chậm trong công ty lớn. Bạn làm tốt nhất khi được mở việc mới, xử lý khủng hoảng hoặc tự quản một mảng riêng. Đi làm công ăn lương thì cứ ba bốn năm lại muốn đổi việc."),
    steady: T(l, "You earn best inside a solid structure: a stable organisation, a profession with a licence, or a support role others depend on. Sudden ventures cost you more than they pay.", "Bạn kiếm tiền tốt nhất trong một nơi có nền nếp: công ty ổn định, nghề có chứng chỉ, hoặc vị trí hỗ trợ mà người khác phải dựa vào. Làm ăn liều lĩnh thì mất nhiều hơn được."),
    leader: T(l, "You are meant to hold a title: manager, head of a team or owner. Your income follows your position — the higher you stand, the more you earn — but you must not try to do everything alone.", "Bạn có số cầm quyền: quản lý, trưởng nhóm hoặc làm chủ. Tiền đi theo vị trí, đứng càng cao càng nhiều tiền, nhưng đừng ôm hết việc một mình."),
    thinker: T(l, "You are paid for your head and your mouth: advice, analysis, teaching, sales, law or tech. Repetitive work kills your drive within a year.", "Bạn được trả tiền nhờ cái đầu và lời nói: tư vấn, phân tích, giảng dạy, bán hàng, luật hoặc kỹ thuật. Việc lặp đi lặp lại thì chưa tới một năm đã chán."),
  }[g]);
  if (has(p, "天马") || has(palaceOf(c, "迁移"), "禄存", "天马")) lines.push(T(l, "Your best money comes from work that moves: travel, other cities, overseas clients or online reach.", "Tiền khá nhất đến từ công việc phải di chuyển: đi tỉnh khác, nước ngoài, khách ở xa hoặc kinh doanh trực tuyến."));
  if (shaCount(p) >= 2 || mut(p, "忌")) lines.push(T(l, "Expect at least one serious job break in your life — a dismissal, a closed company or a fight with a boss. It ends up pushing you into the work that truly fits.", "Đời bạn ít nhất một lần gãy việc lớn: bị cho nghỉ, công ty đóng cửa hoặc va chạm nặng với sếp. Chính lần đó đẩy bạn sang đúng nghề của mình."));
  else if (score(p) >= 2) lines.push(T(l, "Recognition comes without having to fight for it; a senior figure will pull you up at least once.", "Bạn được ghi nhận mà không cần giành giật; ít nhất một lần có người lớn kéo bạn lên."));
  const change = yearsFor(c, x.year, 8, (q) => ["官禄", "迁移", "命宫"].includes(q.name));
  const situation: Record<Work, [string, string]> = {
    employee: [`Years when a job change, promotion or new role is most likely: ${list(l, change)}. Ask for the raise or the move in those years, not before.`, `Những năm dễ đổi việc, lên chức hoặc nhận vai trò mới: ${list(l, change)}. Muốn xin tăng lương hay chuyển chỗ thì chờ đúng mấy năm này.`],
    owner: [`Years when the business needs a restructure or a new direction: ${list(l, change)}. Sign big contracts in a supported year and keep partnerships on paper.`, `Những năm việc kinh doanh phải tái cấu trúc hoặc đổi hướng: ${list(l, change)}. Hợp đồng lớn nên ký vào năm thuận, hùn hạp phải có giấy tờ rõ ràng.`],
    freelance: [`Years when one big client or a new line of work changes your income: ${list(l, change)}. Never rely on a single client longer than two years.`, `Những năm có một khách lớn hoặc mảng việc mới làm thay đổi thu nhập: ${list(l, change)}. Đừng sống nhờ một khách hàng quá hai năm.`],
    transition: [`Your strongest windows to land the next role: ${list(l, change)}. Use the time before that to finish a qualification or build a portfolio.`, `Thời điểm dễ tìm được việc mới nhất: ${list(l, change)}. Trước đó hãy học thêm chứng chỉ hoặc làm hồ sơ năng lực.`],
  };
  lines.push(T(l, ...situation[x.work]));
  return { id: "career", title: T(l, "Work: what pays and when it changes", "Công việc: làm gì ra tiền và khi nào đổi"), lines, sources: ["ps-duan-zhiye", "ps-xiazhongqi-quxiang", "ziping-shiye-xingqing", "sanming-zhengguan-ge", "mingli-renge-dingwei"] };
}

function money(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const p = palaceOf(c, "财帛");
  const g = groupOf(c, "财帛");
  const lines: string[] = [];
  lines.push({
    mover: T(l, "Money comes in waves: big months, then dry ones. You earn fastest through deals, sales or risk, and lose fastest the same way.", "Tiền đến theo đợt: có tháng rất nhiều, có tháng cạn. Bạn kiếm nhanh nhất nhờ buôn bán, thương lượng, mạo hiểm, và cũng mất nhanh nhất theo đúng đường đó."),
    steady: T(l, "Money builds slowly and steadily from salary, savings and property. You do not get rich in one jump, but you rarely lose everything.", "Tiền tích dần từ lương, tiết kiệm và nhà đất. Không giàu nhảy vọt nhưng hiếm khi trắng tay."),
    leader: T(l, "Money follows your position and reputation. You also spend a lot on appearances, gifts and treating others.", "Tiền đi theo vị trí và uy tín. Bạn cũng tiêu không ít cho thể diện, quà cáp, mời mọc."),
    thinker: T(l, "Money comes from several small sources at once — side jobs, fees, advice. Plans change often, so cash rarely sits still.", "Tiền đến từ nhiều nguồn nhỏ cùng lúc: việc phụ, phí dịch vụ, tư vấn. Hay đổi kế hoạch nên tiền khó đọng lại."),
  }[g]);
  const leaks: string[] = [];
  if (shaCount(palaceOf(c, "兄弟")) || mut(palaceOf(c, "兄弟"), "忌")) leaks.push(T(l, "lending to siblings or close friends", "cho anh em, bạn thân mượn tiền"));
  if (shaCount(palaceOf(c, "仆役")) || mut(palaceOf(c, "仆役"), "忌")) leaks.push(T(l, "partnerships agreed by handshake", "hùn hạp làm ăn bằng lời hứa miệng"));
  if (has(p, "地空", "地劫") || has(palaceOf(c, "命宫"), "地空", "地劫")) leaks.push(T(l, "speculation, crypto or tips from acquaintances", "đầu cơ, tiền ảo hoặc nghe người quen mách nước"));
  if (mut(p, "忌")) leaks.push(T(l, "debt taken to keep up appearances", "vay mượn để giữ thể diện"));
  if (!leaks.length) leaks.push(T(l, "small impulse spending that adds up over a year", "chi tiêu lặt vặt theo cảm hứng, cộng lại cả năm thành số lớn"));
  lines.push(T(l, `Where your money leaks: ${leaks.join("; ")}.`, `Tiền của bạn hay thất thoát qua: ${leaks.join("; ")}.`));
  const age = ageOf(c, x.year);
  const unlock = c.palaces.filter((q) => q.decade[1] >= age && (["财帛", "田宅"].includes(q.name) || mut(q, "禄"))).sort((a, b) => a.decade[0] - b.decade[0])[0];
  if (unlock) lines.push(T(l, `Money turns into lasting assets from about age ${Math.max(unlock.decade[0] - 1, age)} to ${unlock.decade[1] - 1}. That is the decade to buy property or build savings you do not touch.`, `Tiền thật sự đọng lại thành tài sản từ khoảng ${Math.max(unlock.decade[0] - 1, age)} đến ${unlock.decade[1] - 1} tuổi. Đó là mười năm nên mua nhà đất hoặc để dành khoản không đụng tới.`));
  if (has(p, "禄存") || has(palaceOf(c, "田宅"), "禄存") || mut(palaceOf(c, "田宅"), "禄")) lines.push(T(l, "You keep money best in physical things: land, a house, gold.", "Bạn giữ tiền tốt nhất bằng đồ thật: đất, nhà, vàng."));
  const tight = yearsFor(c, x.year, 8, (q) => (q.name === "财帛" || q.name === "兄弟") && tone(q) !== "good");
  const rich = yearsFor(c, x.year, 8, (q) => tone(q) === "good" && ["财帛", "田宅", "官禄"].includes(q.name));
  lines.push(T(l, `Years to hold cash and avoid lending: ${list(l, tight)}. Years when income clearly rises: ${list(l, rich)}.`, `Năm nên giữ tiền, không cho vay: ${list(l, tight)}. Năm thu nhập tăng rõ: ${list(l, rich)}.`));
  return { id: "money", title: T(l, "Money: how it comes and where it leaks", "Tiền bạc: đến từ đâu, thất thoát chỗ nào"), lines, sources: ["ps-xiazhongqi-cailu", "ziping-cai", "sanming-cai-ge", "yaunhai-cai-ge", "ps-duan-shizhan"] };
}

function love(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const p = palaceOf(c, "夫妻");
  const { borrowed } = rulers(c, p);
  const g = groupOf(c, "夫妻");
  const male = c.input.gender === "male";
  const lines: string[] = [];
  const who = {
    mover: T(l, "a strong, restless person with a big personality — exciting, but hard to tie down", "người cá tính mạnh, năng động, khó giữ chân — hấp dẫn nhưng không dễ bảo"),
    steady: T(l, "a gentle, dependable person who takes care of home life", "người hiền, đáng tin, biết lo chuyện nhà"),
    leader: T(l, "a capable person with status, often older or more established than you", "người giỏi giang, có vị thế, thường lớn tuổi hơn hoặc đã vững vàng hơn bạn"),
    thinker: T(l, "a clever, talkative person whose moods change quickly", "người thông minh, nói chuyện có duyên nhưng tâm trạng thay đổi nhanh"),
  }[g];
  const where: string[] = [];
  if (has(p, "天马") || borrowed || g === "mover") where.push(T(l, "not from your hometown — met through work, travel or study away", "không phải người cùng quê, gặp qua công việc, đi xa hoặc đi học"));
  if (has(p, "左辅", "右弼", "天魁", "天钺")) where.push(T(l, "introduced by a friend, colleague or relative", "do bạn bè, đồng nghiệp hoặc người thân giới thiệu"));
  if (has(p, "文昌", "文曲")) where.push(T(l, "connected to school, a course or shared reading", "có liên quan đến trường lớp, khóa học"));
  lines.push(T(l, `Your partner is likely ${who}${where.length ? `, ${where.join("; ")}` : ""}.`, `${male ? "Vợ" : "Chồng"} bạn thường là ${who}${where.length ? `, ${where.join("; ")}` : ""}.`));
  const rough = shaCount(p) >= 1 || mut(p, "忌");
  if (rough) lines.push(T(l, "The first serious relationship rarely lasts. Commitments made very young — before about 27 — tend to break; a marriage after 28–30 holds much better.", "Mối tình nghiêm túc đầu tiên khó đi đến cuối. Cam kết quá sớm, trước khoảng 27 tuổi, dễ tan; cưới sau 28–30 tuổi thì bền hơn nhiều."));
  const trig = yearsFor(c, x.year, 12, (q) => q.branch === p.branch || q.name === "官禄");
  const hard = trig.filter((y) => tone(yearPalace(c, y)) === "hard" || rough);
  const byStatus: Record<Rel, [string, string]> = {
    single: [`Years you are most likely to meet someone serious: ${list(l, trig.slice(0, 4))}. Say yes to invitations and introductions in those years.`, `Những năm dễ gặp người nghiêm túc nhất: ${list(l, trig.slice(0, 4))}. Mấy năm đó đừng từ chối lời mời hay người giới thiệu.`],
    dating: [`Years when this relationship either commits or ends: ${list(l, trig.slice(0, 3))}. ${rough ? "If it survives the first hard test, it lasts." : "The signs favour turning it into something lasting."}`, `Những năm mối quan hệ này phải chốt: tiến tới hoặc dừng: ${list(l, trig.slice(0, 3))}. ${rough ? "Qua được lần thử thách đầu tiên thì sẽ bền." : "Dấu hiệu nghiêng về chuyện đi đến lâu dài."}`],
    married: [`Years when marriage issues come to the table: ${list(l, (hard.length ? hard : trig).slice(0, 3))}. ${{ mover: "Fights flare fast — agree a rule to pause before big words.", steady: "The risk is not fights but silence and drifting apart; plan time just for the two of you.", leader: "Friction comes when one of you manages the other like staff; keep separate territory.", thinker: "Words hurt most here; never argue by text message." }[g]}`, `Những năm chuyện vợ chồng dễ căng: ${list(l, (hard.length ? hard : trig).slice(0, 3))}. ${{ mover: "Hai người dễ nóng — nên thống nhất tạm dừng trước khi nói lời nặng.", steady: "Cái đáng lo không phải cãi nhau mà là im lặng, xa dần; phải dành thời gian riêng cho hai người.", leader: "Va chạm khi một người quản người kia như nhân viên; mỗi người cần một khoảng riêng.", thinker: "Lời nói làm tổn thương nhiều nhất; đừng bao giờ cãi nhau qua tin nhắn." }[g]}`],
    divorced: [`Years a new, more suitable partner is likely to appear: ${list(l, trig.slice(0, 4))}. The second relationship is usually ${rough ? "much steadier than the first" : "calmer and more mature"}.`, `Những năm dễ gặp người mới hợp hơn: ${list(l, trig.slice(0, 4))}. Mối quan hệ sau thường ${rough ? "vững hơn hẳn lần trước" : "bình yên và chín chắn hơn"}.`],
  };
  lines.push(T(l, ...byStatus[x.rel]));
  return { id: "love", title: T(l, "Love and marriage", "Tình duyên và hôn nhân"), lines, sources: ["ps-xiazhongqi-hunyin", "sanming-nvming", "ziping-hunyin-nvming", "yueyan-xingqing-nvming", "rtq-liuqin"] };
}

function health(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const p = palaceOf(c, "疾厄");
  const main = rulers(c, p).stars[0];
  const lines: string[] = [];
  const organ = (main && ORGANS[main.name]) || ORGANS["天同"];
  lines.push(T(l, `The weakest areas of your body: ${organ[0]}. Problems there show up first when you are overworked or stressed.`, `Những chỗ yếu nhất trong cơ thể bạn: ${organ[1]}. Khi làm quá sức hay căng thẳng, chỗ này lên tiếng trước.`));
  const blade = has(p, "擎羊", "火星", "铃星") || has(palaceOf(c, "命宫"), "擎羊");
  if (blade) lines.push(T(l, "At least one medical procedure is likely in your life — dental work, a minor operation or stitches. It is manageable when caught early.", "Đời bạn dễ có ít nhất một lần can thiệp y tế: làm răng, tiểu phẫu hoặc khâu vết thương. Phát hiện sớm thì nhẹ."));
  if (has(p, "陀罗") || mut(p, "忌")) lines.push(T(l, "Issues tend to linger rather than strike suddenly; do not ignore small symptoms that keep coming back.", "Bệnh hay âm ỉ kéo dài hơn là đến bất ngờ; triệu chứng nhỏ cứ lặp lại thì đừng bỏ qua."));
  const alert = yearsFor(c, x.year, 12, (q) => q.name === "疾厄" || q.name === "父母" || (has(q, "擎羊") && mut(q, "忌")) || (q.name === "命宫" && tone(q) === "hard"));
  const focus: Record<HealthFocus, [string, string]> = {
    prevent: [`Book a full check-up in these years: ${list(l, alert.slice(0, 4))}.`, `Nên khám tổng quát vào những năm: ${list(l, alert.slice(0, 4))}.`],
    symptoms: [`If something already bothers you, ${alert[0] && alert[0] <= x.year + 1 ? `${alert[0]} is the year it peaks — see a doctor now rather than later` : "treat it this year; the next pressure year is " + (alert[0] ?? "later")}. Start with ${organ[0].split(",")[0]}.`, `Nếu đang có triệu chứng, ${alert[0] && alert[0] <= x.year + 1 ? `năm ${alert[0]} là lúc nặng nhất — đi khám ngay, đừng chờ` : "nên chữa dứt trong năm nay; năm áp lực kế tiếp là " + (alert[0] ?? "sau này")}. Ưu tiên kiểm tra ${organ[1].split(",")[0]}.`],
    surgery: [`Years when surgery or treatment is most likely needed, or best scheduled with care: ${list(l, alert.slice(0, 4))}. Elective procedures go smoother outside those years.`, `Những năm dễ phải mổ hoặc điều trị, cần lên lịch cẩn thận: ${list(l, alert.slice(0, 4))}. Mổ chủ động thì nên chọn ngoài các năm này.`],
  };
  lines.push(T(l, ...focus[x.health]));
  lines.push(T(l, "This is a reading of tendencies, not a diagnosis. Always follow your doctor.", "Đây là xu hướng trên lá số, không phải chẩn đoán. Luôn nghe theo bác sĩ."));
  return { id: "health", title: T(l, "Health: weak spots and years to check", "Sức khỏe: chỗ yếu và năm cần khám"), lines, sources: ["yaunhai-jibing", "rtq-xingqing-jibing", "ziping-jiankang-shouyao", "ps-xiazhongqi-jiankang", "ps-xiazhongqi-zaihai"] };
}

function timeline(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const age = ageOf(c, x.year);
  const lines = [...c.palaces].sort((a, b) => a.decade[0] - b.decade[0]).filter((p) => p.decade[1] - 1 >= 10 && p.decade[0] - 1 <= 80).map((p) => {
    const a0 = p.decade[0] - 1, a1 = p.decade[1] - 1;
    const y0 = c.birthYear + a0, y1 = c.birthYear + a1;
    const now = age >= a0 && age <= a1;
    return T(l, `Ages ${a0}–${a1} (${y0}–${y1})${now ? " — now" : ""}: ${areaText(p, l)}.`, `${a0}–${a1} tuổi (${y0}–${y1})${now ? " — hiện tại" : ""}: ${areaText(p, l)}.`);
  });
  return { id: "timeline", title: T(l, "Your life, decade by decade", "Cuộc đời bạn theo từng mười năm"), lines, sources: ["yaunhai-dayun", "ziping-xingyun", "rtq-suiyun-tuiyan", "tieban-shenshu", "yueyan-duanshi"] };
}

function nextYears(c: TuviChart, x: LifeContext, l: Lang): LifeSection {
  const lines: string[] = [];
  for (const y of [x.year, x.year + 1, x.year + 2]) {
    const p = yearPalace(c, y);
    const d = decadeAt(c, nominalAge(c, y));
    const pressure = d && tone(d) === "hard" && tone(p) === "hard";
    lines.push(T(l, `${y} (age ${ageOf(c, y)}): ${areaText(p, l)}.${pressure ? " A heavy year — do not stack big decisions." : ""}`, `Năm ${y} (${ageOf(c, y)} tuổi): ${areaText(p, l)}.${pressure ? " Năm nặng — đừng dồn nhiều quyết định lớn." : ""}`));
  }
  return { id: "years", title: T(l, "The next three years", "Ba năm tới"), lines, sources: ["rtq-suiyun-tuiyan", "ziping-suiyun", "sanming-tongyong", "mingli-yuanzhuo"] };
}

export function composeLife(c: TuviChart, x: LifeContext, l: Lang): LifeSection[] {
  return [nextYears(c, x, l), career(c, x, l), money(c, x, l), love(c, x, l), health(c, x, l), timeline(c, x, l)];
}

/* ---------- Two-person compatibility ---------- */
const SIX_HARMONY = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
const SIX_HARM = ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"];
const pair = (a: string, b: string, set: string[]) => set.includes(a + b) || set.includes(b + a);
const ELEM = ["木", "火", "土", "金", "水"];
const elemOf = (bureau: string) => ELEM.find((e) => bureau.includes(e)) ?? "土";
const ELEM_TXT: Record<string, [string, string]> = { 木: ["Wood", "Mộc"], 火: ["Fire", "Hỏa"], 土: ["Earth", "Thổ"], 金: ["Metal", "Kim"], 水: ["Water", "Thủy"] };

export interface Match { score: number; verdict: string; sections: LifeSection[] }
export function composeMatch(a: TuviChart, b: TuviChart, year: number, l: Lang): Match {
  const ya = yearBranch(a.lunar?.year ?? a.birthYear), yb = yearBranch(b.lunar?.year ?? b.birthYear);
  const ia = BRANCHES.indexOf(ya), ib = BRANCHES.indexOf(yb);
  const diff = (ib - ia + 12) % 12;
  let s = 50;
  let ages: string;
  if (pair(ya, yb, SIX_HARMONY)) { s += 20; ages = T(l, "Your birth years are a natural pair: you fill each other's gaps without effort.", "Tuổi hai người thuộc cặp lục hợp: tự nhiên bù trừ cho nhau, ở cạnh nhau thấy dễ chịu."); }
  else if (diff === 4 || diff === 8) { s += 15; ages = T(l, "Your birth years belong to the same group: you think alike and want the same things from life.", "Tuổi hai người cùng nhóm tam hợp: suy nghĩ giống nhau, muốn những điều giống nhau trong đời."); }
  else if (diff === 6) { s -= 15; ages = T(l, "Your birth years sit directly opposite: strong attraction, but you clash on daily habits and decisions. It works only with clear roles.", "Tuổi hai người xung nhau: hút nhau mạnh nhưng hay va chạm chuyện sinh hoạt, quyết định. Muốn bền phải phân vai rõ ràng."); }
  else if (pair(ya, yb, SIX_HARM)) { s -= 10; ages = T(l, "Your birth years carry a quiet friction: small misunderstandings pile up if not cleared quickly.", "Tuổi hai người có nét hại nhau: hiểu lầm nhỏ dễ tích lại nếu không nói ra sớm."); }
  else if (diff === 0) { s += 5; ages = T(l, "Same birth-year sign: you understand each other fast, but share the same blind spots.", "Cùng tuổi: hiểu nhau nhanh, nhưng cũng chung những điểm mù."); }
  else ages = T(l, "Your birth years are neutral to each other: the match depends on how you treat each other, not on fate.", "Tuổi hai người không xung không hợp: hợp hay không là do cách đối xử, không phải do số.");
  const ea = elemOf(a.bureau), eb = elemOf(b.bureau);
  const ka = ELEM.indexOf(ea), kb = ELEM.indexOf(eb);
  let energy: string;
  const nA = ELEM_TXT[ea][l === "en" ? 0 : 1], nB = ELEM_TXT[eb][l === "en" ? 0 : 1];
  if ((ka + 1) % 5 === kb || (kb + 1) % 5 === ka) { s += 15; energy = T(l, `Your core energies (${nA} and ${nB}) feed each other: one gives, the other grows. Good for building a home and money together.`, `Năng lượng gốc của hai người (${nA} và ${nB}) tương sinh: một người cho, một người lớn lên. Tốt cho chuyện xây nhà, gây dựng tiền bạc chung.`); }
  else if ((ka + 2) % 5 === kb || (kb + 2) % 5 === ka) { s -= 10; energy = T(l, `Your core energies (${nA} and ${nB}) restrain each other: one tends to control, the other feels held back. Agree who decides what.`, `Năng lượng gốc của hai người (${nA} và ${nB}) khắc nhau: một người hay kiểm soát, người kia thấy bị bó. Nên thống nhất ai quyết việc gì.`); }
  else energy = T(l, `You share the same core energy (${nA}): easy to understand each other, but neither pulls the other forward.`, `Hai người cùng năng lượng gốc (${nA}): dễ hiểu nhau, nhưng không ai kéo ai lên.`);
  const wantA = groupOf(a, "夫妻"), isB = groupOf(b, "命宫");
  const wantB = groupOf(b, "夫妻"), isA = groupOf(a, "命宫");
  const fit = (wantA === isB ? 1 : 0) + (wantB === isA ? 1 : 0);
  s += fit * 8;
  const type = fit === 2 ? T(l, "Each of you is exactly the type the other's chart looks for in a partner.", "Mỗi người đều đúng mẫu người mà lá số người kia tìm kiếm.") : fit === 1 ? T(l, "One of you matches the other's ideal partner type closely; the other has to adjust expectations.", "Một người rất đúng mẫu người lý tưởng của người kia; người còn lại phải điều chỉnh kỳ vọng.") : T(l, "Neither of you is the other's usual type — attraction comes from difference, so patience matters.", "Không ai là mẫu người quen thuộc của người kia — hút nhau vì khác biệt, nên cần kiên nhẫn.");
  const moneyA = groupOf(a, "财帛"), moneyB = groupOf(b, "财帛");
  const money = moneyA === "mover" && moneyB === "mover" ? T(l, "Both of you spend boldly. Let one person hold the shared savings.", "Cả hai đều tiêu mạnh tay. Nên để một người giữ quỹ chung.") : moneyA === "mover" || moneyB === "mover" ? T(l, "One spends, one saves — a good balance if the saver keeps the final say on big purchases.", "Một người tiêu, một người giữ — cân bằng tốt nếu người giữ tiền có tiếng nói cuối với khoản chi lớn.") : T(l, "You handle money in a similar, careful way; joint property suits you.", "Hai người giữ tiền cẩn thận giống nhau; hợp đứng tên tài sản chung.");
  const both = yearsFor(a, year, 10, (p) => tone(p) === "hard").filter((y) => tone(yearPalace(b, y)) === "hard");
  s -= Math.min(both.length, 3) * 4;
  const crisis = both.length ? T(l, `Years when both of you are under pressure at the same time — the riskiest for arguments or separation: ${both.slice(0, 3).join(", ")}. Plan lighter schedules and avoid big joint decisions then.`, `Những năm cả hai cùng gặp áp lực — dễ cãi vã hoặc xa nhau nhất: ${both.slice(0, 3).join(", ")}. Mấy năm đó nên giảm việc, tránh quyết định chung quá lớn.`) : T(l, "In the next ten years your hard years do not overlap, so one of you can always carry the other.", "Trong mười năm tới, năm khó của hai người không trùng nhau, nên lúc nào cũng có một người đỡ được người kia.");
  const score2 = Math.max(10, Math.min(95, s));
  const verdict = score2 >= 75 ? T(l, "A strong match: easy to live with, good for marriage.", "Rất hợp: sống chung dễ, tốt cho hôn nhân.") : score2 >= 55 ? T(l, "A workable match: good with clear roles and honest talk.", "Hợp ở mức khá: tốt nếu phân vai rõ và nói chuyện thẳng thắn.") : T(l, "A demanding match: strong pull, real friction — it lasts only if both work at it.", "Khó hợp: hút nhau mạnh nhưng va chạm thật — chỉ bền khi cả hai cùng cố gắng.");
  const src = ["ps-xiazhongqi-hunyin", "sanming-nvming", "rtq-liuqin", "ziping-hunyin-nvming", "mingli-yuanzhuo"];
  return {
    score: score2,
    verdict,
    sections: [
      { id: "match-core", title: T(l, "How you fit", "Hai người hợp nhau thế nào"), lines: [ages, energy, type], sources: src },
      { id: "match-life", title: T(l, "Money and hard years together", "Tiền bạc và những năm khó"), lines: [money, crisis], sources: src },
    ],
  };
}
