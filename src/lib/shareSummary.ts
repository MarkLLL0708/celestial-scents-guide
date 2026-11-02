/** Pure builder for the public share summary: a short teaser per chapter, never birth details. */
export type ShareChapter = { title: string; bullets: string[]; anchor: string };
type Sec = { title: string; lines: string[] };

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const firstSentence = (s: string) => (s.match(/^(.+?[.!?。])(\s|$)/s)?.[1] ?? s).trim();

export function teaserOf(sec: Sec, maxBullets = 2): ShareChapter {
  let anchor = "";
  const bullets: string[] = [];
  for (const l of sec.lines) {
    const i = l.indexOf("|");
    const kind = i > 0 ? l.slice(0, i) : "";
    const text = (i > 0 ? l.slice(i + 1) : l).replace(/^\W*(ANCHOR|NEO)\s*:?\s*/i, "").trim();
    if (!text) continue;
    if (kind === "anchor") anchor = clip(text, 200);
    else if (bullets.length < maxBullets) bullets.push(clip(firstSentence(text), 180));
  }
  return { title: clip(sec.title, 80), bullets, anchor };
}

export function buildShareChapters(sections: Sec[], maxBullets = 2): ShareChapter[] {
  return sections.slice(0, 15).map((s) => teaserOf(s, maxBullets));
}
