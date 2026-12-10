/**
 * Fixed couple anchors computed in code from the installed skill files (ziwei-main nihai-*, pshehun gonghu).
 * Every rule carries its source and original phrase; anything not covered yields "no fixed anchor".
 * Pure module: no chart recalculation, no I/O.
 */
export type Axis = "communication" | "money" | "partner" | "talent" | "friction" | "method";
export interface RuleSource { skill_set: "ziwei-main" | "pshehun"; file: string; heading: string }
export interface AnchorRule { id: string; axis: Axis; text: string; zh: string; source: RuleSource }
export interface Anchor { rule: AnchorRule; star?: string; borrowed?: boolean; brightness?: string }
export interface AnchorPalace { name: string; branch: string; major: string[]; minor: string[]; stars?: { name: string; brightness: string; mutagen: string }[] }
export interface AnchorFacts { gender: "male" | "female"; pillars: string; palaces: AnchorPalace[] }

const core = (heading: string): RuleSource => ({ skill_set: "ziwei-main", file: "nihai-core", heading });
const sihua = (heading: string): RuleSource => ({ skill_set: "ziwei-main", file: "nihai-sihua-timing", heading });
const wealth = (heading: string): RuleSource => ({ skill_set: "ziwei-main", file: "nihai-career-wealth", heading });
const gonghu: RuleSource = { skill_set: "pshehun", file: "gonghu", heading: "二、两造日支关系逐项表" };

const r = (id: string, axis: Axis, text: string, zh: string, source: RuleSource): AnchorRule => ({ id, axis, text, zh, source });

/** Life-palace major star → temperament / how the person talks and argues. */
export const LIFE_STAR_RULES: Record<string, AnchorRule[]> = {
  紫微: [r("life-ziwei", "communication", "reserved: rarely jokes and does not speak up casually", "然后他不苟言笑。不随便开口。", core("紫微（北斗 · 帝星）/ 性情"))],
  天机: [r("life-tianji", "communication", "reacts fast and thinks ahead, with more hidden calculations than they show", "他反应很快。随机而动…天机星心眼比较多一点", core("天机（北斗 · 文官代）/ 长相；定性"))],
  // 太阳's own section gives temperament only for a woman with 太阳 in 卯; other cases get no fixed anchor.
  太阳: [r("life-taiyang", "communication", "warm and passionate, like the morning sun", "如果一个女孩子的命，太阳在卯宫，早上旭日东升，那这个女孩子一跑出来就像太阳，什么是太阳热情如火", core("太阳（中天 · 主贵星）/ 太阳与女命"))],
  武曲: [r("life-wuqu", "communication", "fiery temper that flares up and passes quickly", "个性跟太阳一样很火爆。但是这种一发就过去了，随发随走。", core("武曲（北斗 · 财星/武官星）/ 定性"))],
  天同: [r("life-tiantong", "communication", "a harmony person: gets things done by keeping people on side", "天同星是个人和的星。", core("天同（南斗 · 福星）/ 定性"))],
  廉贞: [r("life-lianzhen", "communication", "smiles before speaking", "未言先笑。", core("廉贞（北斗 · 桃花/官符）/ 性情"))],
  天府: [
    r("life-tianfu", "communication", "mild-tempered, but keeps more thoughts to themselves than they say", "南斗星君是一个很温和的星…但天府星的人这个心眼比较多。", core("天府（南斗 · 帝星）/ 性情")),
    r("life-tianfu-money", "money", "very good at managing money", "天府星是很善于理财，又很厚道又拼命做事情", core("天府（南斗 · 帝星）/ 定性")),
  ],
  太阴: [r("life-taiyin", "communication", "inward, quiet temperament", "太阴坐命的人本来就是性比较阴", core("太阴（中天 · 主富星）/ 长相"))],
  天梁: [r("life-tianliang", "communication", "upright and decent, with a strong personality", "比较正派比较厚道个性是很强", core("天梁（南斗 · 阴贵星）/ 定性"))],
  天相: [r("life-tianxiang", "communication", "modest and gentle with people; mild temper", "对人很谦和。脾气也是很温和的。", core("天相（南斗 · 印星）/ 性情"))],
  七杀: [r("life-qisha", "communication", "impatient and hard-edged; hard to persuade; suspicious", "他性子很急而且很刚…谁的话都不接受…多疑很累啊", core("七杀（南斗 · 杀星）/ 性情"))],
  破军: [
    r("life-pojun", "communication", "withdrawn and self-contained: hears you out, then still does it their own way", "个性很孤僻…你跟他讲了半天他都听到了，回家他还是他", core("破军（北斗 · 杀星）/ 性情")),
    r("life-pojun-money", "money", "does not put weight on money; goes by feeling", "他对钱财不重利看不重…她完全重感觉", core("破军（北斗 · 杀星）/ 性情；在夫妻")),
  ],
  贪狼: [r("life-tanlang", "communication", "stubborn and headstrong; acts on impulse", "贪狼星比较狠…个性比较拗比较犟…比较容易意气用事", core("贪狼（北斗 · 桃花/财气）/ 定性"))],
  巨门: [r("life-jumen", "communication", "the mouth-and-dispute star: talk-back and arguments come easily", "巨门星代表的意义呢代表口舌，是非", core("巨门（北斗 · 暗星）/ 定性"))],
};
/** Brightness-specific replacements and gender-specific additions, as the files state them. */
export const LIFE_BRIGHT_RULES = {
  巨门旺: r("life-jumen-bright", "communication", "articulate and very good with words; the dispute side is largely removed", "如果巨门星是庙旺…这个灾要去掉大半，这个变成能言善道口才非常好", core("巨门（北斗 · 暗星）/ 定性")),
  太阴陷: r("life-taiyin-fallen", "communication", "does not explode; resists passively and keeps it inside", "这个人的个性不会爆发力…我就消极的抵抗，我就做反而闷在肚子里面去做", core("太阴（中天 · 主富星）/ 入庙落陷")),
  巨门男: r("life-jumen-male", "communication", "moody, and what shows outside differs from inside", "男孩子拿到的话，就变成这个个性啊喜怒无常，表里不一致", core("巨门（北斗 · 暗星）/ 定性")),
};
export const BRIGHTNESS_RULE = r("brightness", "method", "temple/prosperous = the star at its best; advantage/level = average; fallen = at its weakest", "所有的星在庙旺的时候都是最好，在利的时候是平平在陷的时候是最差", core("庙旺利陷 / 亮度"));
export const BORROW_RULE = r("borrow", "method", "an empty palace is read through the opposite palace's stars", "如果你的命宫在这里，那一定先看对面。", core("三方四正与对宫借星"));

/** Four transformations by palace. */
export const MUTAGEN_RULES: Record<"命宫" | "夫妻" | "财帛", Partial<Record<"禄" | "权" | "科" | "忌", AnchorRule>>> = {
  命宫: {
    禄: r("life-lu", "communication", "guarded, holds on to what they have", "禄就是财，钱财。禄是性守，性比较守。", sihua("五、化禄 · 主财禄、家业 / 5.1 核心定性")),
    权: r("life-quan", "communication", "strong-willed personality", "在命宫在命的话就变成个性很强", sihua("四、化权 · 主官印、性刚、领导 / 4.1 核心定性")),
    科: r("life-ke", "talent", "talent and expertise show clearly", "化科坐命的人才艺就会彰显", sihua("三、化科 · 主名声、考试、专业、才艺 / 3.1 核心定性")),
    忌: r("life-ji", "communication", "very hard-edged, and finds it hard to let things go", "命里面化忌…这个人的本来就是个性很刚…还有一种个性上面想不开", sihua("六、化忌 · 主劫杀、想不开 / 6.1 核心定性；6.3")),
  },
  夫妻: {
    权: r("spouse-quan", "partner", "this chart describes the partner as a strong leader with firm opinions", "如果你的夫妻宫化权，代表你的那一半在个性上面领导力很强，主见很强的一个人。", sihua("四、化权 · 主官印、性刚、领导 / 4.1 核心定性")),
    科: r("spouse-ke", "partner", "this chart describes the partner as earning through professional expertise", "像这种夫妻宫化科的话，代表先生是专科技术专长来赚钱的", sihua("三、化科 · 主名声、考试、专业、才艺 / 3.3 化科在各宫")),
    忌: r("spouse-ji", "friction", "a marriage obstacle sits in this chart's spouse palace", "所以夫妻宫是化忌的时候…这个就是婚姻的忌", sihua("六、化忌 · 主劫杀、想不开 / 6.4 化忌在六亲宫")),
  },
  财帛: {
    禄: r("wealth-lu", "money", "will run their own business", "有的人禄在财帛宫他自己会做生意。", wealth("财帛宫")),
    权: r("wealth-quan", "money", "works in private business and holds authority as a manager", "化权在财帛宫…他都会在私人企业里面…掌权做个主管", wealth("财帛宫")),
    科: r("wealth-ke", "money", "money comes through professional skill", "她科在财帛…她一定要有专业技术专长待在身上", sihua("三、化科 · 主名声、考试、专业、才艺 / 3.1 核心定性")),
    忌: r("wealth-ji", "money", "not suited to running a business; follows salaried / official-track work", "这个人财帛宫是化忌，这种人不会去做事业的做生意的", wealth("财帛宫")),
  },
};

/** Wealth-palace star combinations (all listed stars must be present). */
export const WEALTH_STAR_RULES: { stars: string[]; fallen?: boolean; rule: AnchorRule }[] = [
  { stars: ["禄存"], rule: r("wealth-lucun", "money", "very good at managing money; holds on tightly and can be stingy", "禄存坐财帛这种人呢，第一个她非常善于理财…比较守财她比较小气", wealth("财帛宫")) },
  { stars: ["破军", "地劫", "天马"], rule: r("wealth-pojun-dijie-tianma", "money", "money slips away; do not hand them large sums", "财帛宫是在这里破军地劫天马…他就想尽办法把你花光", wealth("财帛宫")) },
  { stars: ["廉贞", "破军"], rule: r("wealth-lian-po", "money", "will not run their own business", "财帛宫是廉破的话，不可能说会自己做生意", wealth("财帛宫")) },
  { stars: ["紫微", "七杀"], rule: r("wealth-zi-sha", "money", "builds their own venture in private business", "紫微七杀在财帛呢，这个是意思在私人企业自己做事业", wealth("财帛宫")) },
  { stars: ["太阳"], fallen: true, rule: r("wealth-taiyang-fallen", "money", "busy day and night for little result if they run a business", "他这个财帛宫是这个太阳星落陷，他去做生意的话…忙了半天还是空忙", wealth("财帛宫")) },
  { stars: ["七杀"], rule: r("wealth-qisha", "money", "drains: money comes in and goes out, hard to accumulate", "这两颗星（七杀破军），主的是耗主的是劳…钱财进来钱财出去又不容易聚财，这是它的星义", core("七杀（南斗 · 杀星）/ 定性")) },
  { stars: ["破军"], rule: r("wealth-pojun", "money", "drains: money comes in and goes out, hard to accumulate", "这两颗星（七杀破军），主的是耗主的是劳…钱财进来钱财出去又不容易聚财，这是它的星义", core("七杀（南斗 · 杀星）/ 定性")) },
];

/** pshehun axis 4: the two day branches (spouse seat) compared, in the file's order. */
export const DAY_BRANCH_RULES = {
  clash: r("day-clash", "friction", "both spouse seats are stirred; the one who pushes for change bears it; shows as moves, distance or job changes, not a break-up", "两造日支相冲｜双方配偶宫同时被引动，主伤提出变动的一方", gonghu),
  combine: r("day-combine", "friction", "friction stays hidden and turns into 'hard to say, drags on'", "两造日支相合｜力减而动缓，主伤转向外部…问题转成「说不清、拖着」", gonghu),
  punish: r("day-punish", "friction", "they wear each other down over the same small issue (money, relatives, time) again and again", "两造日支相刑｜主伤在相处层面…反复在同一件事上互相消耗", gonghu),
  harm: r("day-harm", "friction", "trust and information: messages fall out of sync, misunderstandings, third-party retelling", "两造日支相害｜主伤在信任与信息的传递", gonghu),
  break: r("day-break", "friction", "plan continuity: agreements keep changing at the last minute", "两造日支相破｜主伤在计划的连续性", gonghu),
  same: r("day-same", "friction", "the same weak spot doubled: both get stuck at the same point and nobody buffers", "两造日支相同（伏吟）｜主伤在同款短板叠加", gonghu),
  none: r("day-none", "friction", "no notable interaction at the spouse-seat level; friction comes from elsewhere", "两造日支无冲无合无刑无害｜宫位层无显著互动", gonghu),
};

const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const pair = (list: string) => list.split(" ").map((p) => new Set([p[0], p[1]]));
const CLASH = pair("子午 丑未 寅申 卯酉 辰戌 巳亥");
const COMBINE = pair("子丑 寅亥 卯戌 辰酉 巳申 午未");
const PUNISH = pair("子卯 寅巳 巳申 寅申 丑戌 戌未 丑未");
const HARM = pair("子未 丑午 寅巳 卯辰 申亥 酉戌");
const BREAK = pair("子酉 卯午 辰丑 未戌 寅亥 巳申");
const has = (sets: Set<string | undefined>[], x: string, y: string) => sets.some((s) => s.has(x) && s.has(y) && x !== y);

export const baseStar = (name: string) => name.replace(/化[禄权科忌]$/, "");
const BRIGHT = new Set(["庙", "旺"]);

function palace(f: AnchorFacts, name: string) { return f.palaces.find((p) => p.name === name); }
function opposite(f: AnchorFacts, p: AnchorPalace) {
  const i = BRANCHES.indexOf(p.branch);
  return f.palaces.find((q) => q.branch === BRANCHES[(i + 6) % 12]);
}
function starInfo(p: AnchorPalace, name: string) { return p.stars?.find((s) => s.name === name); }

/** Major stars to read for a palace; an empty palace borrows the opposite palace's majors. */
function readMajors(f: AnchorFacts, p: AnchorPalace) {
  const own = p.major.map(baseStar);
  if (own.length) return { stars: own.map((s) => ({ name: s, brightness: starInfo(p, s)?.brightness ?? "" })), borrowed: false, branch: p.branch };
  const o = opposite(f, p);
  return { stars: (o?.major ?? []).map(baseStar).map((s) => ({ name: s, brightness: (o && starInfo(o, s)?.brightness) ?? "" })), borrowed: true, branch: o?.branch ?? "" };
}

export function personAnchors(f: AnchorFacts): Anchor[] {
  const out: Anchor[] = [];
  const life = palace(f, "命宫");
  if (life) {
    const { stars, borrowed, branch } = readMajors(f, life);
    if (borrowed) out.push({ rule: BORROW_RULE });
    for (const s of stars) {
      if (s.name === "太阳" && !(f.gender === "female" && branch === "卯")) continue;
      const rows = LIFE_STAR_RULES[s.name] ?? [];
      for (const row of rows) {
        let rule = row;
        if (row.id === "life-jumen" && BRIGHT.has(s.brightness)) rule = LIFE_BRIGHT_RULES.巨门旺;
        if (row.id === "life-taiyin" && s.brightness === "陷") rule = LIFE_BRIGHT_RULES.太阴陷;
        out.push({ rule, star: s.name, borrowed, brightness: s.brightness });
      }
      if (s.name === "巨门" && f.gender === "male") out.push({ rule: LIFE_BRIGHT_RULES.巨门男, star: s.name, borrowed, brightness: s.brightness });
    }
  }
  for (const name of ["命宫", "夫妻", "财帛"] as const) {
    const p = palace(f, name);
    for (const s of p?.stars ?? []) {
      const rule = s.mutagen ? MUTAGEN_RULES[name][s.mutagen as "禄" | "权" | "科" | "忌"] : undefined;
      if (rule) out.push({ rule, star: `${s.name}化${s.mutagen}` });
    }
  }
  const money = palace(f, "财帛");
  if (money) {
    const { stars, borrowed } = readMajors(f, money);
    const names = new Set([...stars.map((s) => s.name), ...money.minor.map(baseStar)]);
    const used = new Set<string>();
    for (const w of WEALTH_STAR_RULES) {
      if (!w.stars.every((s) => names.has(s)) || w.stars.every((s) => used.has(s))) continue;
      if (w.fallen && !stars.some((s) => w.stars.includes(s.name) && s.brightness === "陷")) continue;
      w.stars.forEach((s) => used.add(s));
      out.push({ rule: w.rule, star: w.stars.join(""), borrowed: borrowed && !w.stars.every((s) => money.minor.map(baseStar).includes(s)) });
    }
  }
  return out;
}

export function dayBranch(pillars: string) { return pillars.split(/\s+/)[2]?.[1] ?? ""; }

export function interactionAnchors(a: AnchorFacts, b: AnchorFacts): Anchor[] {
  const x = dayBranch(a.pillars), y = dayBranch(b.pillars);
  if (!x || !y) return [];
  if (x === y) return [{ rule: DAY_BRANCH_RULES.same, star: `${x}${y}` }];
  const hits = ([["clash", CLASH], ["combine", COMBINE], ["punish", PUNISH], ["harm", HARM], ["break", BREAK]] as const)
    .filter(([, sets]) => has(sets, x, y)).map(([k]) => ({ rule: DAY_BRANCH_RULES[k], star: `${x}${y}` }));
  if (!hits.some((h) => ["day-clash", "day-combine", "day-punish", "day-harm"].includes(h.rule.id))) hits.push({ rule: DAY_BRANCH_RULES.none, star: `${x}${y}` });
  return hits;
}

export interface CoupleAnchors { a: Anchor[]; b: Anchor[]; interaction: Anchor[] }
export const coupleAnchors = (a: AnchorFacts, b: AnchorFacts): CoupleAnchors => ({ a: personAnchors(a), b: personAnchors(b), interaction: interactionAnchors(a, b) });

const AXES: Axis[] = ["communication", "money", "partner", "talent", "friction"];
function brightNote(x: Anchor) {
  if (!x.brightness || x.rule.axis !== "communication" || !x.star) return "";
  if (BRIGHT.has(x.brightness)) return " (star at its best)";
  if (x.brightness === "利" || x.brightness === "平") return " (star at average strength)";
  if (x.brightness === "陷") return " (star at its weakest)";
  return "";
}
function personText(label: string, list: Anchor[]) {
  return AXES.filter((ax) => ax !== "friction" || list.some((x) => x.rule.axis === "friction")).map((ax) => {
    const rows = list.filter((x) => x.rule.axis === ax);
    if (!rows.length) return ax === "talent" || ax === "partner" ? "" : `${label} · ${ax}: no fixed anchor (use the chart evidence).`;
    return `${label} · ${ax}: ${rows.map((x) => x.rule.text + brightNote(x) + (x.borrowed ? " (read through the opposite palace)" : "")).join("; ")}.`;
  }).filter(Boolean).join("\n");
}
/** Short prompt block: fixed facts the writer must not contradict. */
export function anchorsText(c: CoupleAnchors) {
  const inter = c.interaction.length ? c.interaction.map((x) => x.rule.text).join("; ") : "no fixed anchor";
  return `${personText("A", c.a)}\n${personText("B", c.b)}\nA+B · daily interaction (day-branch spouse seats): ${inter}.`;
}
