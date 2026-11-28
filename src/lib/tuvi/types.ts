export interface TuviInput {
  name: string;
  gender: "male" | "female";
  date: string; // YYYY-MM-DD clock date
  time: string; // HH:mm Vietnam clock time
  /** Browser-only input provenance; an estimate is never presented as a recorded birth hour. */
  timeSource?: import("./birth-time").BirthTimeSource;
  province: string;
  lon: number;
  /** IANA time zone for births outside Vietnam; absent = Vietnam clock (UTC+7). */
  tz?: string;
}
export interface TuviStar { name: string; brightness: string; mutagen: string }
export interface TuviPalace {
  name: string; // Chinese palace key from the engine, e.g. 命宫, 夫妻
  stem: string;
  branch: string;
  isBody: boolean;
  major: TuviStar[];
  minor: TuviStar[];
  decade: [number, number];
}
export interface TuviChart {
  input: TuviInput;
  solar: { date: string; time: string; offset: number; hourIndex: number };
  birthYear: number;
  lunarDate: string;
  /** Numeric lunar date for display; lunarDate is the engine's Chinese string and must not be shown. */
  lunar?: { year: number; month: number; day: number; leap: boolean };
  pillars: string;
  bureau: string;
  soul: string;
  body: string;
  palaces: TuviPalace[];
}
