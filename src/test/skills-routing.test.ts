import { describe as d, expect, it } from "vitest";
import { defaultsFor, describe } from "@/lib/skills/routing";

d("skill routing defaults", () => {
  it("only SKILL.md counts as a skill", () => {
    expect(describe("ps-zonglun/SKILL.md")).toEqual({ name: "ps-zonglun", kind: "skill" });
    expect(describe("ps-zonglun/notes.md").kind).toBe("reference");
  });
  it("core skills are enabled with priority 1 and 2", () => {
    expect(defaultsFor("mangpai", "ps-zonglun", "skill")).toMatchObject({ domains: ["core"], priority: 1, enabled: true, risky: false });
    expect(defaultsFor("mangpai", "ps-tiwei-zuogong", "skill").priority).toBe(2);
  });
  it("risky skills start disabled", () => {
    for (const n of ["ps-xiazhongqi-jiankang", "ps-xiazhongqi-zaihai", "ps-minglizhenbao-gangban"])
      expect(defaultsFor("mangpai", n, "skill")).toMatchObject({ risky: true, enabled: false });
  });
  it("never-load skills and references start disabled", () => {
    for (const n of ["ps-anli-ku", "ps-duan-guibao", "ps-jinkoujue"]) expect(defaultsFor("mangpai", n, "skill").enabled).toBe(false);
    expect(defaultsFor("mangpai", "ps-zonglun", "reference").enabled).toBe(false);
  });
});
