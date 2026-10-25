/** Shared shapes for the approved consultation blocks (bold hook → body → bold advice → verdict). */
export interface Section {
  hook: string;
  body: string;
  advHook: string;
  adv: string;
  verdict: string;
}
/**
 * One major star's text. Partner sections use placeholders filled at compose time from the
 * client's gender: EN {he} {him} {his} {man}; VI {ng} (anh ấy / cô ấy) and {nam} (người đàn ông / người phụ nữ).
 */
export interface StarText {
  /** One sentence describing how the star colours any other palace it sits in. */
  tone: string;
  self: Section;
  mind: Section;
  partner: Section;
  work: Section;
  money: Section;
  health: Section;
}
export interface PalaceText {
  hook: string;
  body: string;
  advHook: string;
  adv: string;
  verdict: string;
}
