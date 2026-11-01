import { describe, expect, it } from "vitest";
import { buildChart } from "@/lib/tuvi/engine";
import { factsOf } from "@/features/tuvi-life";
import { topicFocus } from "@/lib/skills/ziwei/topic-focus";

const male98 = factsOf(buildChart({ name: "a", gender: "male", date: "1998-02-14", time: "08:00", lon: 105.85 } as never));
const female95 = factsOf(buildChart({ name: "b", gender: "female", date: "1995-10-20", time: "14:30", lon: 105.85 } as never));

describe("topic evidence reads each chapter from its own palace", () => {
  it("career uses the career palace, not the life palace", () => {
    expect(topicFocus(male98, "career", 2026)!.topicPalace.palace).toBe("官禄");
    expect(topicFocus(male98, "career", 2026)!.topicPalace.majorStars[0]).toContain("廉贞");
  });
  it("Wu Qu + Tan Lang career favours independence", () => {
    expect(topicFocus(female95, "career", 2026)!.codeVerdicts.workMode).toMatch(/^INDEPENDENT/);
  });
  it("Lian Zhen career is not forced into a business ban", () => {
    expect(topicFocus(male98, "career", 2026)!.codeVerdicts.workMode).toMatch(/^EITHER/);
  });
  it("empty spouse palace borrows the opposite palace's stars", () => {
    const f = topicFocus(female95, "love", 2026)!;
    expect(f.topicPalace.empty).toBe(true);
    expect(f.borrowedFromOpposite.join()).toContain("武曲");
  });
  it("Tan Lang with Hua Lu in the spouse palace gives no late-marriage verdict", () => {
    expect(topicFocus(male98, "love", 2026)!.codeVerdicts.marriageTiming).toMatch(/^NO LATE/);
  });
});
