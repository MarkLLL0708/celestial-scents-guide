/** J&T Express shipping for the remedy kit. Base J&T rates + 20% buffer, rounded down to the nearest 1,000₫. Pure and tested. */
export const JT_BASE = { local: 22_000, national: 32_000 } as const;
export const SHIPPING_BUFFER = 0.2;
/** Kits ship from Ho Chi Minh City, so only that city counts as local. */
export const SHIP_FROM = "TP. Hồ Chí Minh";

const buffered = (base: number) => Math.floor((base * (1 + SHIPPING_BUFFER)) / 1000) * 1000;
export const SHIPPING_VND = { local: buffered(JT_BASE.local), national: buffered(JT_BASE.national) } as const;

/** The 34 provinces and cities after the 2025 merger. */
export const PROVINCES = [
  "TP. Hồ Chí Minh", "TP. Hà Nội", "TP. Hải Phòng", "TP. Đà Nẵng", "TP. Cần Thơ", "TP. Huế",
  "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp",
  "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai",
  "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh",
  "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long",
] as const;

export const isProvince = (p: string) => (PROVINCES as readonly string[]).includes(p);
export const shippingFor = (province: string) => (province === SHIP_FROM ? SHIPPING_VND.local : SHIPPING_VND.national);

/** Official J&T Express Vietnam tracking page for a bill code. */
export const jtTrackingUrl = (code: string) => `https://jtexpress.vn/vi/tracking?billcode=${encodeURIComponent(code.trim())}`;
