import { describe, expect, it } from "vitest";
import { FREE_TOPICS, PREMIUM_TOPICS } from "@/lib/membership";

describe("reading tiers", () => {
  it("free covers overview, career, money and love", () => {
    expect([...FREE_TOPICS].sort()).toEqual(["career", "love", "self", "wealth"]);
  });
  it("paid covers turning points, health and the 2028 timeline", () => {
    expect([...PREMIUM_TOPICS].sort()).toEqual(["children", "health", "inner", "network", "parents", "property", "siblings", "timing", "travel", "window"]);
  });
});
