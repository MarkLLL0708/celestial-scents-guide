import { describe as d, expect, it } from "vitest";
import { defaultsFor, describe, isCompatibilitySkill, isRectifySkill } from "@/lib/skills/routing";

d("skill routing defaults", () => {
  it("only SKILL.md counts as a skill", () => {
    expect(describe("ps-zonglun/SKILL.md")).toEqual({ name: "ps-zonglun", kind: "skill" });
    expect(describe("ps-zonglun/notes.md").kind).toBe("reference");
  });
  it("core skills are enabled with priority 1 and 2", () => {
    expect(defaultsFor("mangpai", "ps-zonglun", "skill")).toMatchObject({ domains: ["core"], priority: 1, enabled: true, risky: false });
    expect(defaultsFor("mangpai", "ps-tiwei-zuogong", "skill").priority).toBe(2);
  });
  it("risky skills stay enabled but flagged (owner rule)", () => {
    for (const n of ["ps-xiazhongqi-jiankang", "ps-xiazhongqi-zaihai"])
      expect(defaultsFor("mangpai", n, "skill")).toMatchObject({ risky: true, enabled: true });
  });
  it("never-load skills and references start disabled", () => {
    for (const n of ["ps-anli-ku", "ps-duan-guibao", "ps-jinkoujue"]) expect(defaultsFor("mangpai", n, "skill").enabled).toBe(false);
    expect(defaultsFor("mangpai", "ps-zonglun", "reference").enabled).toBe(false);
  });
  it("the birth-hour pack is routed to its own domain, never core", () => {
    expect(defaultsFor("pstime", "pstime-rectify", "skill")).toMatchObject({ domains: ["rectify"], enabled: true });
    expect(defaultsFor("pstime-master", "Pstime-master", "skill").domains).toEqual(["rectify"]);
    expect(defaultsFor("pstime", "ask-list", "reference")).toMatchObject({ domains: ["rectify"], enabled: true });
    expect(defaultsFor("pstime", "bazi-tiyao", "reference")).toMatchObject({ domains: ["rectify"], enabled: false });
  });
  it("birth-hour files stay excluded from readings even if their domains are edited to core", () => {
    expect(isRectifySkill(["core"], "pstime")).toBe(true);
    expect(isRectifySkill(["rectify"], "other")).toBe(true);
    expect(isRectifySkill(["core"], "ziwei-main")).toBe(false);
  });
  it("pshehun is exclusive to the existing two-person compatibility check", () => {
    expect(defaultsFor("pshehun", "pshehun", "skill")).toMatchObject({ domains: ["compatibility"], enabled: true });
    expect(defaultsFor("pshehun", "gonghu", "reference")).toMatchObject({ domains: ["compatibility"], enabled: true });
    expect(defaultsFor("pshehun", "wenxian", "reference").enabled).toBe(false);
  });
  it("reuploads and edited tags cannot put pshehun in life or number readings", () => {
    expect(isCompatibilitySkill(["core", "love"], "pshehun-main", "alias")).toBe(true);
    expect(isCompatibilitySkill(["core"], "renamed", "pshehun")).toBe(true);
    expect(isCompatibilitySkill(["compatibility"], "renamed", "alias")).toBe(true);
    expect(isCompatibilitySkill(["love", "family"], "ziwei-main", "nihai-love-family")).toBe(false);
  });
});
