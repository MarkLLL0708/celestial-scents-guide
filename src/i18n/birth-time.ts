const en = {
  unsure: "I don’t know my exact birth time",
  range: "What time of day do you remember?",
  note: "A time window can span several different charts. A midpoint reading is provisional; compare past events to narrow it down.",
  unknown: "No time remembered? Check a birth record or ask family first. The birth-hour finder needs at least a rough window. You can still scan your palm or book a consultation without a birth time.",
  palm: "Read my palm instead", master: "Ask the Master",
  estimate: "Estimated birth time — chart details, compatibility and timing may change if the hour is corrected.",
  missing: "Choose a remembered time window or confirm a birth time before this chart-based reading. We won’t substitute noon for an unknown hour.",
};
const vi: typeof en = {
  unsure: "Tôi không nhớ chính xác giờ sinh",
  range: "Bạn nhớ sinh vào khoảng nào trong ngày?",
  note: "Một khoảng giờ có thể cho nhiều lá số khác nhau. Bản xem theo mốc giữa chỉ là tạm tính; hãy đối chiếu biến cố đã qua để thu hẹp giờ sinh.",
  unknown: "Hoàn toàn không nhớ giờ? Hãy kiểm tra giấy khai sinh hoặc hỏi người thân trước. Công cụ tìm giờ cần ít nhất một khoảng giờ ước lượng. Bạn vẫn có thể xem chỉ tay hoặc đặt buổi tư vấn khi chưa biết giờ sinh.",
  palm: "Xem chỉ tay trước", master: "Hỏi Đại Sư",
  estimate: "Giờ sinh ước lượng — lá số, độ hợp đôi và thời điểm có thể thay đổi khi xác định lại giờ sinh.",
  missing: "Hãy chọn khoảng giờ còn nhớ hoặc xác nhận giờ sinh trước khi xem theo lá số. Chúng tôi không tự lấy 12 giờ trưa khi chưa biết giờ sinh.",
};
export const birthTimeText = (lang: "en" | "vi") => lang === "en" ? en : vi;