import { describe, expect, it } from "vitest";
import { detectLang } from "@/lib/detectLang";

describe("support reply language", () => {
  it("answers English questions in English", () => {
    expect(detectLang("How much does the full reading cost?")).toBe("en");
    expect(detectLang("Can I pay by bank transfer and when does it unlock?")).toBe("en");
    expect(detectLang("Is the Master session available in English?")).toBe("en");
  });

  it("answers Vietnamese questions in Vietnamese", () => {
    expect(detectLang("Giá lá số đầy đủ là bao nhiêu ạ?")).toBe("vi");
    expect(detectLang("Tôi muốn hỏi về buổi tư vấn với Đại Sư")).toBe("vi");
    expect(detectLang("Sao tôi chuyển khoản rồi mà chưa mở được?")).toBe("vi");
  });

  it("follows the question, not the interface, when the two disagree", () => {
    expect(detectLang("How much is the full Tử Vi reading?")).toBe("en");
    expect(detectLang("Tử Vi là gì, xem có mất phí không?")).toBe("vi");
  });

  it("reads chat typed without diacritics as Vietnamese", () => {
    expect(detectLang("cho toi hoi gia bao nhieu vay")).toBe("vi");
  });

  it("defaults to English when there is nothing to judge", () => {
    expect(detectLang("   ")).toBe("en");
    expect(detectLang("SN-1048")).toBe("en");
  });
});
