/** Birthplaces outside Vietnam: country (bilingual name, IANA time zone) → main cities with longitude. Vietnam itself uses provinces.ts. */
export interface WorldCity { id: string; name: string; lon: number; tz?: string }
export interface Country { id: string; en: string; vi: string; tz: string; cities: WorldCity[] }
const C = (id: string, en: string, vi: string, tz: string, cities: [string, number, string?][]): Country => ({
  id, en, vi, tz,
  cities: cities.map(([name, lon, ctz]) => ({ id: `${id}:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name, lon, tz: ctz })),
});
export const COUNTRIES: Country[] = [
  C("sg", "Singapore", "Singapore", "Asia/Singapore", [["Singapore", 103.85]]),
  C("my", "Malaysia", "Malaysia", "Asia/Kuala_Lumpur", [["Kuala Lumpur", 101.69], ["Penang", 100.33], ["Johor Bahru", 103.76], ["Kota Kinabalu", 116.07], ["Kuching", 110.34]]),
  C("th", "Thailand", "Thái Lan", "Asia/Bangkok", [["Bangkok", 100.5], ["Chiang Mai", 98.99], ["Phuket", 98.39]]),
  C("kh", "Cambodia", "Campuchia", "Asia/Phnom_Penh", [["Phnom Penh", 104.92], ["Siem Reap", 103.86]]),
  C("la", "Laos", "Lào", "Asia/Vientiane", [["Vientiane", 102.63], ["Luang Prabang", 102.13]]),
  C("mm", "Myanmar", "Myanmar", "Asia/Yangon", [["Yangon", 96.16], ["Mandalay", 96.08]]),
  C("id", "Indonesia", "Indonesia", "Asia/Jakarta", [["Jakarta", 106.85], ["Surabaya", 112.75], ["Bali (Denpasar)", 115.22, "Asia/Makassar"]]),
  C("ph", "Philippines", "Philippines", "Asia/Manila", [["Manila", 120.98], ["Cebu", 123.89], ["Davao", 125.61]]),
  C("cn", "China", "Trung Quốc", "Asia/Shanghai", [["Beijing", 116.4], ["Shanghai", 121.47], ["Guangzhou", 113.26], ["Shenzhen", 114.06], ["Chengdu", 104.07], ["Kunming", 102.83], ["Nanning", 108.32], ["Xiamen", 118.09]]),
  C("hk", "Hong Kong", "Hồng Kông", "Asia/Hong_Kong", [["Hong Kong", 114.17]]),
  C("mo", "Macau", "Ma Cao", "Asia/Macau", [["Macau", 113.54]]),
  C("tw", "Taiwan", "Đài Loan", "Asia/Taipei", [["Taipei", 121.56], ["Taichung", 120.68], ["Kaohsiung", 120.31]]),
  C("jp", "Japan", "Nhật Bản", "Asia/Tokyo", [["Tokyo", 139.69], ["Osaka", 135.5], ["Nagoya", 136.91], ["Fukuoka", 130.4], ["Sapporo", 141.35]]),
  C("kr", "South Korea", "Hàn Quốc", "Asia/Seoul", [["Seoul", 126.98], ["Busan", 129.08], ["Incheon", 126.7]]),
  C("in", "India", "Ấn Độ", "Asia/Kolkata", [["New Delhi", 77.21], ["Mumbai", 72.88], ["Bengaluru", 77.59]]),
  C("ae", "United Arab Emirates", "Các Tiểu vương quốc Ả Rập Thống nhất", "Asia/Dubai", [["Dubai", 55.27], ["Abu Dhabi", 54.37]]),
  C("au", "Australia", "Úc", "Australia/Sydney", [["Sydney", 151.21], ["Melbourne", 144.96, "Australia/Melbourne"], ["Brisbane", 153.03, "Australia/Brisbane"], ["Perth", 115.86, "Australia/Perth"], ["Adelaide", 138.6, "Australia/Adelaide"]]),
  C("nz", "New Zealand", "New Zealand", "Pacific/Auckland", [["Auckland", 174.76], ["Wellington", 174.78]]),
  C("us", "United States", "Hoa Kỳ", "America/New_York", [["New York", -74.01], ["Washington, D.C.", -77.04], ["Boston", -71.06], ["Atlanta", -84.39], ["Houston", -95.37, "America/Chicago"], ["Dallas", -96.8, "America/Chicago"], ["Chicago", -87.63, "America/Chicago"], ["Denver", -104.99, "America/Denver"], ["Phoenix", -112.07, "America/Phoenix"], ["Los Angeles", -118.24, "America/Los_Angeles"], ["San Jose", -121.89, "America/Los_Angeles"], ["San Francisco", -122.42, "America/Los_Angeles"], ["Orange County (Santa Ana)", -117.87, "America/Los_Angeles"], ["Seattle", -122.33, "America/Los_Angeles"], ["Honolulu", -157.86, "Pacific/Honolulu"]]),
  C("ca", "Canada", "Canada", "America/Toronto", [["Toronto", -79.38], ["Montreal", -73.57], ["Ottawa", -75.7], ["Calgary", -114.07, "America/Edmonton"], ["Vancouver", -123.12, "America/Vancouver"]]),
  C("mx", "Mexico", "Mexico", "America/Mexico_City", [["Mexico City", -99.13]]),
  C("br", "Brazil", "Brazil", "America/Sao_Paulo", [["São Paulo", -46.63], ["Rio de Janeiro", -43.17]]),
  C("gb", "United Kingdom", "Vương quốc Anh", "Europe/London", [["London", -0.13], ["Manchester", -2.24], ["Birmingham", -1.9], ["Edinburgh", -3.19]]),
  C("ie", "Ireland", "Ireland", "Europe/Dublin", [["Dublin", -6.26]]),
  C("fr", "France", "Pháp", "Europe/Paris", [["Paris", 2.35], ["Lyon", 4.84], ["Marseille", 5.37]]),
  C("de", "Germany", "Đức", "Europe/Berlin", [["Berlin", 13.4], ["Hamburg", 9.99], ["Munich", 11.58], ["Frankfurt", 8.68], ["Leipzig", 12.37]]),
  C("nl", "Netherlands", "Hà Lan", "Europe/Amsterdam", [["Amsterdam", 4.9], ["Rotterdam", 4.48]]),
  C("be", "Belgium", "Bỉ", "Europe/Brussels", [["Brussels", 4.35]]),
  C("ch", "Switzerland", "Thụy Sĩ", "Europe/Zurich", [["Zurich", 8.54], ["Geneva", 6.14]]),
  C("it", "Italy", "Ý", "Europe/Rome", [["Rome", 12.5], ["Milan", 9.19]]),
  C("es", "Spain", "Tây Ban Nha", "Europe/Madrid", [["Madrid", -3.7], ["Barcelona", 2.17]]),
  C("cz", "Czech Republic", "Cộng hòa Séc", "Europe/Prague", [["Prague", 14.42], ["Brno", 16.61]]),
  C("pl", "Poland", "Ba Lan", "Europe/Warsaw", [["Warsaw", 21.01]]),
  C("se", "Sweden", "Thụy Điển", "Europe/Stockholm", [["Stockholm", 18.07]]),
  C("no", "Norway", "Na Uy", "Europe/Oslo", [["Oslo", 10.75]]),
  C("dk", "Denmark", "Đan Mạch", "Europe/Copenhagen", [["Copenhagen", 12.57]]),
  C("fi", "Finland", "Phần Lan", "Europe/Helsinki", [["Helsinki", 24.94]]),
  C("ru", "Russia", "Nga", "Europe/Moscow", [["Moscow", 37.62], ["Saint Petersburg", 30.32], ["Vladivostok", 131.89, "Asia/Vladivostok"]]),
  C("ua", "Ukraine", "Ukraina", "Europe/Kyiv", [["Kyiv", 30.52]]),
  C("za", "South Africa", "Nam Phi", "Africa/Johannesburg", [["Johannesburg", 28.05], ["Cape Town", 18.42]]),
];

export function findCity(id: string): { city: WorldCity; country: Country } | null {
  for (const country of COUNTRIES) {
    const city = country.cities.find((c) => c.id === id);
    if (city) return { city, country };
  }
  return null;
}

/** UTC offset in minutes of a time zone at the given local wall-clock time (handles summer time and historical changes). */
export function zoneOffsetMinutes(tz: string, y: number, m: number, d: number, hh: number, mm: number): number {
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  const at = (utc: number) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(utc)).map((x) => [x.type, x.value]));
    return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - utc) / 60000;
  };
  let off = at(wall);
  off = at(wall - off * 60000);
  return off;
}
