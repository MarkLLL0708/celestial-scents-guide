import { describe, expect, it } from "vitest";
import { MINOR_MEANING } from "@/lib/tuvi/star-meanings";
import { STARS_VI } from "@/lib/tuvi/consult-vi";

describe("vietnamese reading voice", () => {
  it("star explanations never open with the mechanical 'Gặp' or 'Có'", () => {
    for (const [k, m] of Object.entries(MINOR_MEANING)) expect(m.lineVi, k).not.toMatch(/^(Gặp|Có) /);
  });
  it("advice openers are not all the repeated 'Khuyên bạn'", () => {
    for (const [k, t] of Object.entries(STARS_VI))
      for (const sec of Object.values(t)) if (typeof sec === "object") expect(sec.advHook, k).not.toMatch(/^Khuyên bạn/);
  });
});
