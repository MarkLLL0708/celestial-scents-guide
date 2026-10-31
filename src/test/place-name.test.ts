import { describe, expect, it } from "vitest";
import { placeName } from "@/lib/tuvi/provinces";

describe("birthplace full name", () => {
  it("Vietnamese province", () => expect(placeName("ha-noi", "vi")).toBe("Hà Nội, Việt Nam"));
  it("English label for Vietnam", () => expect(placeName("ho-chi-minh", "en")).toBe("TP. Hồ Chí Minh, Vietnam"));
  it("city-state abroad", () => expect(placeName("sg:singapore", "en")).toBe("Singapore"));
  it("city abroad with country", () => expect(placeName("jp:tokyo", "vi")).toBe("Tokyo, Nhật Bản"));
});
