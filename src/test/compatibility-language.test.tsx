import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import type { TuviChart } from "@/lib/tuvi/types";

const mocks = vi.hoisted(() => ({ match: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: ReactNode }) => <a>{children}</a> }));
vi.mock("@tanstack/react-start", async (original) => ({ ...(await original<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@/data/skill-reading.functions", () => ({ skillMatch: mocks.match, premiumReading: vi.fn(), skillReading: vi.fn(), rectifyHour: vi.fn() }));

const { MatchForm } = await import("@/features/tuvi-life");
const { LanguageProvider, useLanguage } = await import("@/i18n/provider");
const { buildChart } = await import("@/lib/tuvi/engine");
function Switch() {
  const { setLang } = useLanguage();
  return <><button onClick={() => setLang("en")}>en-test</button><button onClick={() => setLang("vi")}>vi-test</button></>;
}
const response = (id: string) => ({ title: id, lines: [`overview|${id}.`, `advice|${id}.`, `anchor|${id}.`], score: null, error: null });
let chart: TuviChart;
beforeEach(async () => {
  localStorage.clear(); localStorage.setItem("natal-notes:lang", "vi"); mocks.match.mockReset();
  chart = await buildChart({ name: "Test", gender: "male", date: "1990-01-05", time: "08:00", province: "ha-noi", lon: 105.85 });
});
afterEach(cleanup);
function start() { return render(<LanguageProvider><Switch /><MatchForm chart={chart} year={2026} /></LanguageProvider>); }
async function submit(container: HTMLElement) {
  const date = container.querySelector('input[type="date"]');
  const form = container.querySelector("form");
  if (!date || !form) throw new Error("Missing test form");
  fireEvent.change(date, { target: { value: "1994-11-27" } });
  fireEvent.click(screen.getByRole("button", { name: "Chạm để chọn" }));
  fireEvent.click(screen.getByRole("button", { name: "Xác nhận giờ" }));
  fireEvent.submit(form);
  await waitFor(() => expect(mocks.match).toHaveBeenCalledTimes(1));
}

describe("partner reading language and explicit inputs", () => {
  it("requires an explicit partner birth time instead of guessing noon", () => {
    const { container } = start();
    const date = container.querySelector('input[type="date"]');
    const form = container.querySelector("form");
    if (!date || !form) throw new Error("Missing test form");
    fireEvent.change(date, { target: { value: "1994-11-27" } }); fireEvent.submit(form);
    expect(mocks.match).not.toHaveBeenCalled();
  });
  it("requests the selected language and reuses its completed result when switching back", async () => {
    mocks.match.mockImplementation(async ({ data }: { data: { lang: string } }) => response(`result-${data.lang}`));
    const { container } = start(); await submit(container);
    await screen.findByRole("heading", { name: "result-vi" });
    fireEvent.click(screen.getByText("en-test"));
    await screen.findByRole("heading", { name: "result-en" });
    expect(mocks.match.mock.calls.map((call) => call[0].data.lang)).toEqual(["vi", "en"]);
    fireEvent.click(screen.getByText("vi-test"));
    await screen.findByRole("heading", { name: "result-vi" });
    expect(mocks.match).toHaveBeenCalledTimes(2);
  });
  it("does not let a slow previous-language response replace the selected-language result", async () => {
    let complete: ((value: ReturnType<typeof response>) => void) | undefined;
    mocks.match.mockImplementation(({ data }: { data: { lang: string } }) => data.lang === "vi"
      ? new Promise<ReturnType<typeof response>>((resolve) => { complete = resolve; }) : Promise.resolve(response("current-en")));
    const { container } = start(); await submit(container);
    fireEvent.click(screen.getByText("en-test")); await screen.findByRole("heading", { name: "current-en" });
    await act(async () => { complete?.(response("stale-vi")); });
    expect(screen.queryByRole("heading", { name: "stale-vi" })).toBeNull();
    expect(screen.getByRole("heading", { name: "current-en" })).toBeInTheDocument();
  });
  it("invalidates the old pair when partner details change", async () => {
    mocks.match.mockResolvedValue(response("first-pair"));
    const { container } = start(); await submit(container); await screen.findByRole("heading", { name: "first-pair" });
    const date = container.querySelector('input[type="date"]'); if (!date) throw new Error("Missing date");
    fireEvent.change(date, { target: { value: "1988-06-14" } });
    fireEvent.click(screen.getByText("en-test"));
    expect(mocks.match).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("heading", { name: "first-pair" })).toBeNull();
  });
});