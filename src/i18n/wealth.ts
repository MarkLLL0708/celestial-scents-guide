const en = {
  kicker: "BAZI WEALTH STRUCTURE", title: "Born to lead, or born to support?",
  intro: "Which year sets off your wealth — and which year breaks you if you co-sign a partnership? Calculated from your Four Pillars, the same chart every time.",
  open: "Check my wealth destiny", price: "Free structure · Full verdict 99,000₫",
  gender: "Gender", male: "Male", female: "Female", place: "Birth place", country: "Country",
  go: "Calculate free", wait: "Calculating your pillars…", missing: "Choose your birth date, time and place.",
  privacy: "Birth details stay on this device. Only calculated pillars and cycles are checked for unlocking.",
  pillars: "Your Four Pillars", free: "Free reading",
  lockTitle: "Your full wealth verdict", lockIntro: "Already calculated from your chart — unlock to see it.",
  locked: ["Your archetype: Empire Builder, Independent Master or Foundation Pillar", "Your breakthrough 10-year cycle, with years", "The cycle when you must not co-sign or invest with friends"],
  unlock: "Unlock full verdict · 99,000₫", login: "Sign in to unlock · 99,000₫", readFull: "Show my full verdict", full: "Full verdict",
  included: "Included in full Tử Vi access, or a one-time purchase for this account.",
  policy: "Digital readings are non-refundable once unlocked, subject to the terms.", error: "Could not open checkout. Your reading is still here.",
  scope: "Wealth only — special chart structures (follow/transform patterns) are not covered.",
};
type Copy = typeof en;
const vi: Copy = {
  kicker: "BÁT TỰ TÀI VẬN", title: "Mệnh Làm Chủ Hay Làm Thuê?",
  intro: "Năm nào bắt đầu phát tài — và năm nào tuyệt đối không được hùn vốn? Tính từ Tứ Trụ của bạn, cùng lá số luôn ra cùng kết quả.",
  open: "Xem mệnh tài lộc của tôi", price: "Miễn phí cấu trúc tiền · Bản đầy đủ 99.000₫",
  gender: "Giới tính", male: "Nam", female: "Nữ", place: "Nơi sinh", country: "Quốc gia",
  go: "Tính miễn phí", wait: "Đang an Tứ Trụ…", missing: "Vui lòng chọn ngày, giờ và nơi sinh.",
  privacy: "Ngày giờ sinh chỉ ở trên thiết bị. Chỉ Tứ Trụ và chu kỳ đã tính được dùng để mở khóa.",
  pillars: "Tứ Trụ của bạn", free: "Bản miễn phí",
  lockTitle: "Kết luận tài vận đầy đủ", lockIntro: "Đã tính xong từ lá số của bạn — mở khóa để xem.",
  locked: ["Bạn thuộc mệnh nào: Tạo Lập Đế Chế, Tự Do Làm Chủ hay Trụ Cột Nền Tảng", "Chu kỳ 10 năm bùng nổ tài chính, kèm năm cụ thể", "Chu kỳ tuyệt đối không đứng tên vay hộ, không hùn vốn"],
  unlock: "Mở bản đầy đủ · 99.000₫", login: "Đăng nhập để mở · 99.000₫", readFull: "Xem kết luận đầy đủ", full: "Bản đầy đủ",
  included: "Đã gồm trong gói Tử Vi đầy đủ, hoặc mua một lần cho tài khoản này.",
  policy: "Bản số không hoàn tiền sau khi mở khóa, theo điều khoản.", error: "Chưa mở được thanh toán. Bài luận vẫn được giữ.",
  scope: "Chỉ luận tài vận — các cách cục đặc biệt (tòng cách, hóa cách) không áp dụng.",
};
export const wealthText = (lang: "en" | "vi"): Copy => lang === "vi" ? vi : en;
