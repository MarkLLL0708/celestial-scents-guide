/** Packs the consultation intake into the existing booking record's questions text. Pure and tested. */
export interface Intake {
  topic: string; main: string; more: string[];
  dob: string; time: string; place: string; language: string;
}
export function packIntake(i: Intake): string {
  const extra = i.more.map((q) => q.trim()).filter(Boolean);
  return [
    `Topic: ${i.topic}`,
    `Main question: ${i.main.trim()}`,
    ...extra.map((q, n) => `${n + 2}. ${q}`),
    `Birth: ${i.dob} ${i.time.trim() || "time unknown"} · ${i.place.trim()}`,
    `Language: ${i.language} · Vietnamese interpreter included`,
  ].join("\n");
}
