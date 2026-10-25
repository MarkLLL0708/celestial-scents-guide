import { describe, expect, it } from "vitest";
import { LUCKY, SHA } from "@/lib/tuvi/blocks";
import { MINOR_MEANING } from "@/lib/tuvi/star-meanings";

describe("star meanings", () => {
  it("every helper and malefic star has a plain explanation in both languages", () => {
    for (const k of [...LUCKY, ...SHA]) {
      expect(MINOR_MEANING[k]?.lineVi.length).toBeGreaterThan(30);
      expect(MINOR_MEANING[k]?.lineEn.length).toBeGreaterThan(30);
    }
  });
  it("Thiên Khôi is explained as sao Quý Nhân", () => {
    expect(MINOR_MEANING["天魁"].lineVi).toContain("sao Quý Nhân");
    expect(MINOR_MEANING["天魁"].lineEn).toContain("benefactor");
  });
});
