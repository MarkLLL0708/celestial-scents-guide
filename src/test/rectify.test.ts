import { describe, expect, it } from "vitest";
import { answersReady, candidateTimes, parseRectify } from "@/lib/tuvi/rectify";

describe("birth-hour rectification", () => {
  it("narrows a range to 2–3 candidate hours and none for 'no idea'", () => {
    expect(candidateTimes(1)).toEqual(["08:00", "10:00"]);
    expect(candidateTimes(5)).toEqual(["22:00", "00:00", "02:00"]);
    expect(candidateTimes(6)).toEqual([]);
  });
  it("requires dated life events before comparing", () => {
    expect(answersReady({ temperament: "calm" })).toBe(false);
    expect(answersReady({ milestones: "2015 new job" })).toBe(true);
  });
  it("forces a tie when scores are within 15 points", () => {
    const r = parseRectify('{"ranking":[{"time":"08:00","score":70,"confidence":"high"},{"time":"10:00","score":58}],"nextQuestion":"q"}', ["08:00", "10:00"]);
    expect(r?.tie).toBe(true);
    expect(r?.ranking[0]?.confidence).toBe("medium");
  });
  it("picks one hour when the gap is over 15 points", () => {
    const r = parseRectify('{"ranking":[{"time":"10:00","score":40},{"time":"08:00","score":80,"confidence":"high"}]}', ["08:00", "10:00"]);
    expect(r?.tie).toBe(false);
    expect(r?.ranking[0]?.time).toBe("08:00");
    expect(r?.ranking[0]?.confidence).toBe("high");
  });
  it("rejects answers that skip or invent candidates", () => {
    expect(parseRectify('{"ranking":[{"time":"08:00","score":80}]}', ["08:00", "10:00"])).toBeNull();
    expect(parseRectify('{"ranking":[{"time":"09:00","score":80},{"time":"08:00","score":1}]}', ["08:00", "10:00"])).toBeNull();
  });
});
