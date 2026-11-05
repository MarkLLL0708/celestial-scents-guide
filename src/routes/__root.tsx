import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider, useLanguage } from "@/i18n/provider";
import { StoreProvider } from "@/data/context";
import { Header, Toast, TabBar, PageBack, DebugPanel, DesktopTip, InstallPrompt } from "@/components/scent/shell";
import { Button } from "@/components/ui/button";
import { StarField } from "@/components/scent/cosmos";
import { themeFor, bareRoutes } from "@/lib/theme";
import { AuthProvider } from "@/data/auth";
import { ChatBubble } from "@/features/chat-bubble";
import { ReferralTracker } from "@/features/referral-tracker";

function NotFoundComponent() {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 question">{t.notFound}</h2>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.brand}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const { t } = useLanguage();
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t.shopError}</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.retry}
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t.brand}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0b0b0f" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Star Notes" },
      { title: "Star Notes — A Personal Celestial Archive" },
      {
        name: "description",
        content: "Explore your Zi Wei Dou Shu birth chart, twelve palaces and personal interpretation in the Star Notes celestial archive.",
      },
      { property: "og:title", content: "Star Notes" },
      { property: "og:description", content: "Your Tử Vi chart, read plainly: career, money, love and the year ahead." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Tuvi12 · Star Notes" },
      { property: "og:locale", content: "vi_VN" },
      { property: "og:locale:alternate", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "geo.region", content: "VN" },
      { name: "geo.placename", content: "Ho Chi Minh City, Vietnam" },
      { name: "geo.position", content: "10.7769;106.7009" },
      { name: "ICBM", content: "10.7769, 106.7009" },
      { name: "content-language", content: "vi, en" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://tuvi12.com/#org",
              name: "Tuvi12 · Star Notes",
              alternateName: ["Tuvi12", "Star Notes", "Tử Vi 12"],
              url: "https://tuvi12.com",
              logo: "https://tuvi12.com/icon-512.png",
              areaServed: { "@type": "Country", name: "Vietnam" },
              knowsLanguage: ["vi", "en"],
              description: "Lá số Tử Vi (Zi Wei Dou Shu) tính theo giờ Mặt Trời thực, luận giải 12 cung bằng tiếng Việt và tiếng Anh.",
            },
            {
              "@type": "WebSite",
              "@id": "https://tuvi12.com/#site",
              url: "https://tuvi12.com",
              name: "Tuvi12 · Star Notes",
              inLanguage: ["vi-VN", "en"],
              publisher: { "@id": "https://tuvi12.com/#org" },
            },
            {
              "@type": "Service",
              name: "Luận giải lá số Tử Vi 15 chương",
              serviceType: "Zi Wei Dou Shu (Tử Vi) birth chart reading",
              provider: { "@id": "https://tuvi12.com/#org" },
              areaServed: "VN",
              offers: { "@type": "Offer", price: 199000, priceCurrency: "VND", url: "https://tuvi12.com/tu-vi" },
            },
            {
              "@type": "Service",
              name: "Private consultation with Master Wang Lu",
              provider: { "@id": "https://tuvi12.com/#org" },
              areaServed: "VN",
              offers: { "@type": "Offer", price: 1500000, priceCurrency: "VND", url: "https://tuvi12.com/master" },
            },
            {
              "@type": "Product",
              name: "Element Remedy Kit — 5ml perfume + Dior lipstick",
              description:
                "Bộ kit hóa giải theo hành khuyết trong lá số Tử Vi: nước hoa 5ml và son Dior, giao toàn quốc qua J&T Express. / A remedy kit matched to the chart's weakest element: a 5ml perfume and a Dior lipstick, shipped Vietnam-wide.",
              brand: { "@id": "https://tuvi12.com/#org" },
              areaServed: "VN",
              offers: { "@type": "Offer", price: 399000, priceCurrency: "VND", url: "https://tuvi12.com/tu-vi", availability: "https://schema.org/InStock" },
            },
          ],
        }),
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=optional",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <html lang="vi" data-theme={themeFor(path)}>
      <head>
        <HeadContent />
      </head>
      <body className={bareRoutes.includes(path) ? "bare" : undefined}>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const bare = bareRoutes.includes(path);
  const theme = themeFor(path);
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <StoreProvider>
            <div className="theme-shell" data-theme={theme}>
              {theme === "dark" && <StarField />}
              {!bare && <DesktopTip />}
              {!bare && <Header />}
              <main id="main-content">
                <PageBack />
                <Outlet />
                <DebugPanel />
              </main>
              {!bare && <TabBar />}
              <Toast />
              <InstallPrompt />
              {!bare && <ChatBubble />}
              <ReferralTracker />
            </div>
          </StoreProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
