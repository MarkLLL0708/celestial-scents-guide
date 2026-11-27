import { describe, expect, it } from "vitest";
import { compatibilityRows, type CompatibilityRow } from "@/lib/skills/compatibility";

const refs = ["geju", "huaxiang", "zongheng", "gonghu", "yingqi", "jiating", "jixian", "jinyong", "buhe-matrix", "input-contract"];
const row = (name: string, kind: "skill" | "reference" = "reference"): CompatibilityRow => ({ name, kind, path: `pshehun/${name}.md`, domains: ["compatibility"], skill_set: "pshehun", priority: 5 });
const pack = () => [row("pshehun", "skill"), ...refs.map((name) => row(name))];

describe("partner-only skill selection", () => {
  it("includes the complete six-axis rulepack and safeguards without the generic three-helper cap", () => {
    expect(compatibilityRows(pack()).map((r) => r.name)).toEqual(["pshehun", ...refs.slice().sort()]);
    expect(compatibilityRows(pack())).toHaveLength(11);
  });
  it("rejects incomplete packs rather than silently generating a partial reading", () => {
    expect(() => compatibilityRows(pack().filter((r) => r.name !== "gonghu"))).toThrow("incomplete");
    expect(() => compatibilityRows(pack().filter((r) => r.kind !== "skill"))).toThrow("not installed");
  });
  it("excludes birth-hour material and disabled-by-policy bibliography", () => {
    const pstime = { ...row("pstime", "skill"), skill_set: "pstime", domains: ["compatibility", "rectify"] };
    expect(compatibilityRows([...pack(), pstime, row("wenxian")]).map((r) => r.name)).not.toContain("pstime");
    expect(compatibilityRows([...pack(), row("wenxian")]).map((r) => r.name)).not.toContain("wenxian");
  });
});