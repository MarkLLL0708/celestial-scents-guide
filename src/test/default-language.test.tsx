import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "@/i18n/provider";

function Probe() {
  const { lang } = useLanguage();
  return <span data-testid="lang">{lang}</span>;
}

describe("default language", () => {
  beforeEach(() => localStorage.clear());
  it("is Vietnamese for a first-time visitor", async () => {
    render(<LanguageProvider><Probe /></LanguageProvider>);
    await waitFor(() => expect(screen.getByTestId("lang").textContent).toBe("vi"));
  });
  it("respects a saved English choice", async () => {
    localStorage.setItem("natal-notes:lang", "en");
    render(<LanguageProvider><Probe /></LanguageProvider>);
    await waitFor(() => expect(screen.getByTestId("lang").textContent).toBe("en"));
  });
});
