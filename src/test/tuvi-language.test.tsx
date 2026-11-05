import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
  useNavigate: () => () => {},
}));
const stored = JSON.stringify({ name: "Test", gender: "male", date: "1990-01-05", time: "23:05", province: "ha-noi", lon: 105.85 });
vi.mock("@/data/api", async () => {
  const names = (await import("@/data/perfume-names.json")).default;
  return { safeGet: () => stored, safeSet: () => {}, getPerfumes: async () => names };
});
// The reading writer runs on the server; this test only checks the page's own labels.
vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: () => () => new Promise(() => {}) }));

const { LanguageProvider, useLanguage } = await import("@/i18n/provider");
const { TuviChartPage } = await import("@/features/tuvi");

const CJK = /[\u3400-\u9fff]/;
const VI_LETTERS = /[ăâđêơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const EN_WORDS = /\b(the|your|this|palace|with|and|score|year)\b/i;

function Switch() {
  const { setLang } = useLanguage();
  return <><button onClick={() => setLang("vi")}>to-vi</button><button onClick={() => setLang("en")}>to-en</button></>;
}
/** Visible text with proper nouns (user's name and birthplace, product names) removed; every details panel opened. */
function pageText(container: HTMLElement) {
  const clone = container.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[data-proper], button").forEach((n) => n.remove());
  return clone.textContent ?? "";
}
async function openAll(container: HTMLElement) {
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const texts: string[] = [];
  for (const tab of tabs) {
    await act(async () => { fireEvent.click(tab); });
    container.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
    const yes = container.querySelector<HTMLButtonElement>(".tuvi-yesno button");
    if (yes) await act(async () => { fireEvent.click(yes); });
    texts.push(pageText(container));
  }
  if (!tabs.length) texts.push(pageText(container));
  return texts.join("\n");
}

describe("Tử Vi chart page language", () => {
  // Site defaults to Vietnamese; this test starts from an explicit English choice.
  beforeEach(() => { localStorage.clear(); localStorage.setItem("natal-notes:lang", "en"); });
  it("English shows no Chinese characters or Vietnamese prose; Vietnamese shows no Chinese or English prose; switching updates everything", async () => {
    const { container } = render(<LanguageProvider><Switch /><TuviChartPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".tuvi-grid")).not.toBeNull());

    const en1 = await openAll(container);
    expect(en1.match(CJK)).toBeNull();
    expect(en1.match(VI_LETTERS)?.[0] ?? null, en1.slice(Math.max(0, en1.search(VI_LETTERS) - 80), en1.search(VI_LETTERS) + 40)).toBeNull();
    expect(en1).toContain("Water · life cycles start at age 2");

    await act(async () => { fireEvent.click(screen.getByText("to-vi")); });
    const vi1 = await openAll(container);
    expect(vi1.match(CJK)).toBeNull();
    expect(vi1.match(EN_WORDS)?.[0] ?? null, vi1.slice(Math.max(0, vi1.search(EN_WORDS) - 80), vi1.search(EN_WORDS) + 40)).toBeNull();
    expect(vi1).toContain("Thủy Nhị Cục");

    await act(async () => { fireEvent.click(screen.getByText("to-en")); });
    const en2 = await openAll(container);
    expect(en2.match(VI_LETTERS)).toBeNull();
    expect(en2.match(CJK)).toBeNull();
  }, 30000);
});
