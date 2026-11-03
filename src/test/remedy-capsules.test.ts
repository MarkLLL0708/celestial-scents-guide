import { describe, it, expect } from "vitest";
import { CAPSULE_FOR_LACKING, REMEDY_KIT_PRICE_VND, capsuleFor } from "@/lib/tuvi/remedy-capsules";

describe("master remedy capsules", () => {
  it("kit price is locked at 399,000 VND", () => expect(REMEDY_KIT_PRICE_VND).toBe(399000));
  it("lacking Fire prescribes FATE with Dior #999", () => { expect(capsuleFor("hoa").id).toBe("FATE"); expect(capsuleFor("hoa").lip.en).toContain("#999"); });
  it("lacking Earth prescribes SOUL", () => expect(CAPSULE_FOR_LACKING.tho).toBe("SOUL"));
  it("lacking Water prescribes UNLOCK", () => expect(CAPSULE_FOR_LACKING.thuy).toBe("UNLOCK"));
  it("lacking Metal prescribes UNLOCK", () => expect(CAPSULE_FOR_LACKING.kim).toBe("UNLOCK"));
  it("lacking Wood prescribes MIND", () => expect(CAPSULE_FOR_LACKING.moc).toBe("MIND"));
});
