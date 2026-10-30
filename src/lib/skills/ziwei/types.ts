/** Minimal structural contract used by the MIT-licensed upstream detector. */
export interface Star {
  name: string;
  type: "major" | "minor";
  brightness?: "bright" | "normal" | "dim";
  siHua?: "禄" | "权" | "科" | "忌";
}
export interface Palace { name: string; branch: number; stars: Star[] }
export interface ZiweiChart { palaces: Palace[]; mingGongBranch: number; shenGongBranch: number }