import { describe, expect, it } from "vitest";
import { answersReady, confidenceCap, groupCandidates, parseRectify, rangeForTime, sampleTimes } from "@/lib/tuvi/rectify";

describe("birth-hour rectification", () => {
  it("samples the chosen range every 10 minutes and nothing for 'no idea'", () => {
    const morning = sampleTimes(1);
    expect(morning[0]).toBe("07:05");
    expect(morning[morning.length - 1]).toBe("10:55");
    expect(morning).toHaveLength(24);
    const night = sampleTimes(5);
    expect(night[0]).toBe("21:05");
    expect(night).toContain("00:05");
    expect(night[night.length - 1]).toBe("02:55");
    expect(sampleTimes(6)).toEqual([]);
  });
  it("turns samples into birth periods, dropping edge slivers under 30 minutes", () => {
    // Hanoi-like shift: the first 10 minutes still fall in the previous period.
    const s = sampleTimes(1).map((time, i) => ({ time, sig: i < 1 ? "A" : i < 13 ? "B" : "C" }));
    const c = groupCandidates(s);
    expect(c.map((x) => x.from + "-" + x.to)).toEqual(["07:10-09:10", "09:10-11:00"]);
    expect(c[0]?.time).toBe("08:05");
  });
  it("keeps at most four of the widest periods, in clock order", () => {
    const sigs = ["A", "A", "A", "B", "B", "B", "B", "C", "C", "C", "D", "D", "D", "D", "D", "E", "E", "E", "E"];
    const samples = sampleTimes(5).slice(0, sigs.length).map((time, i) => ({ time, sig: sigs[i]! }));
    const c = groupCandidates(samples);
    // C (30 min) is the narrowest after the tie-break, so A, B, D and E remain.
    expect(c.map((x) => x.from)).toEqual(["21:00", "21:30", "22:40", "23:30"]);
  });
  it("maps an exact time to the range that contains it when the person ticks 'unsure'", () => {
    expect(rangeForTime("08:30")).toBe(1);
    expect(rangeForTime("12:00")).toBe(2);
    expect(rangeForTime("02:59")).toBe(5);
    expect(rangeForTime("23:15")).toBe(5);
    expect(rangeForTime("03:00")).toBe(0);
    expect(rangeForTime("")).toBe(6);
  });
  it("requires dated life events before comparing", () => {
    expect(answersReady({ temperament: "calm" })).toBe(false);
    expect(answersReady({ milestones: "2015 new job" })).toBe(true);
    expect(answersReady({ milestones: "got married, new job" })).toBe(false);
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
  it("caps confidence when the person gave few dated events", () => {
    expect(confidenceCap({ milestones: "2019 university, 2023 first job, 2024 moved" })).toBe("medium");
    expect(confidenceCap({ milestones: "2015 new job" })).toBe("low");
    expect(confidenceCap({ milestones: "2008 uni, 2012 bank, 2016 married", children: "girl 2018" })).toBe("high");
    const r = parseRectify('{"ranking":[{"time":"08:00","score":90,"confidence":"high"},{"time":"10:00","score":40,"confidence":"high"}]}', ["08:00", "10:00"], "low");
    expect(r?.ranking.map((x) => x.confidence)).toEqual(["low", "low"]);
  });
  it("rejects answers that skip or invent candidates", () => {
    expect(parseRectify('{"ranking":[{"time":"08:00","score":80}]}', ["08:00", "10:00"])).toBeNull();
    expect(parseRectify('{"ranking":[{"time":"09:00","score":80},{"time":"08:00","score":1}]}', ["08:00", "10:00"])).toBeNull();
  });
});
