import { describe, expect, it } from "vitest";
import { PROVINCES, jtTrackingUrl, shippingFor } from "@/lib/shipping";
import { REMEDY_KIT_PRICE_VND } from "@/lib/tuvi/remedy-capsules";

describe("J&T remedy shipping", () => {
  it("charges 26,000₫ inside Ho Chi Minh City (22k + 20% buffer)", () => {
    expect(shippingFor("TP. Hồ Chí Minh")).toBe(26_000);
  });
  it("charges 38,000₫ to other provinces (32k + 20% buffer)", () => {
    expect(shippingFor("TP. Hà Nội")).toBe(38_000);
  });
  it("totals 425,000₫ local and 437,000₫ nationwide", () => {
    expect(REMEDY_KIT_PRICE_VND + shippingFor("TP. Hồ Chí Minh")).toBe(425_000);
    expect(REMEDY_KIT_PRICE_VND + shippingFor("Nghệ An")).toBe(437_000);
  });
  it("lists 34 provinces", () => expect(PROVINCES.length).toBe(34));
  it("links to J&T tracking", () => expect(jtTrackingUrl(" 841029384756 ")).toBe("https://jtexpress.vn/vi/tracking?billcode=841029384756"));
});
