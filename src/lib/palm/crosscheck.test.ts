import { describe, expect, it } from "vitest";
import { bureauElement, crossCheck, relation } from "./crosscheck";
import { photoIssue } from "./quality";

describe("palm × Tử Vi cross-check", () => {
  it("reads the Cục element", () => { expect(bureauElement("水二局")).toBe("water"); expect(bureauElement("?")).toBeNull(); });
  it("Earth palm vs Water chart: palm restrains chart", () => expect(relation("earth", "water")).toBe("palmControls"));
  it("Wood palm feeds Fire chart", () => expect(relation("wood", "fire")).toBe("palmFeeds"));
  it("Metal chart restrains Wood palm", () => expect(relation("wood", "metal")).toBe("chartControls"));
  it("unknown bureau gives no verdict", () => expect(crossCheck("earth", "x", "vi")).toBeNull());
});

describe("photo quality", () => {
  it("flags dark, bright and flat photos", () => {
    expect(photoIssue(new Array(100).fill(40))).toBe("dark");
    expect(photoIssue(new Array(100).fill(240))).toBe("bright");
    expect(photoIssue(new Array(100).fill(150))).toBe("flat");
    expect(photoIssue(Array.from({ length: 100 }, (_, i) => (i % 2 ? 90 : 200)))).toBeNull();
  });
});
