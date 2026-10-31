import { describe, expect, it } from "vitest";
import { packIntake } from "@/lib/master-booking";

describe("packIntake", () => {
  const base = { topic: "love", main: " Will we marry? ", more: ["", "When?"], dob: "1990-01-02", time: "", place: "Hà Nội", language: "vi" };
  it("keeps the selected topic and main question in the booking record", () => {
    const s = packIntake(base);
    expect(s).toContain("Topic: love");
    expect(s).toContain("Main question: Will we marry?");
  });
  it("drops empty extra questions and marks unknown birth time", () => {
    const s = packIntake(base);
    expect(s).toContain("2. When?");
    expect(s).not.toContain("3.");
    expect(s).toContain("time unknown");
  });
});
