/** BaZi 10-year luck periods (大运) from the true-solar birth moment, used for wealth timing. */
import { Solar } from "lunar-typescript";
import type { Cycle } from "./boss";

/** date "YYYY-MM-DD" and time "HH:mm" are true solar time; ages follow the traditional count (born = 1). */
export function luckPeriods(date: string, time: string, gender: "male" | "female", count = 10): Cycle[] {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [hh, mm] = time.split(":").map(Number) as [number, number];
  const yun = Solar.fromYmdHms(y, m, d, hh, mm, 0).getLunar().getEightChar().getYun(gender === "male" ? 1 : 0);
  return yun.getDaYun(count + 1).filter((p) => p.getIndex() > 0).map((p) => {
    const gz = p.getGanZhi();
    return { stem: gz[0]!, branch: gz[1]!, decade: [p.getStartAge(), p.getEndAge()] as [number, number] };
  });
}
