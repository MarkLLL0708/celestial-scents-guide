<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Natal Notes architecture
- Keep reading-voice experiments isolated in hidden dev routes and authenticated admin-only test services; the staged voice-bank SQL is unapplied until approval, so tests never alter live reading flows.
- Use TanStack file routes, including real leaf routes for every named screen, because the hosting bootstrap requires this router.
- Keep screen-facing services in src/data/api.ts, Cloud operations in authenticated server functions, and browser-only state in its provider; screens must not implement persistence or astrology calculations.
- Keep bilingual UI strings in the typed English/Vietnamese dictionaries and consume them through the language provider.
- Define all visual values in the global token/style system and use shared scent controls; original SVG artwork is the only product imagery.
- Keep the only main element in the root shell and use Radix primitives for keyboard-managed dialogs and city search.
- Chart questions live in one ChartFlow driven by the optional ?step search param, with answers held in the store provider so moving back never loses input.
- The header has no inline links: every screen size uses one Radix menu drawer (plus the phone bottom tab bar); the web manifest gives manifest-only home-screen install with no service worker, so previews never cache stale builds; /saved permanently redirects to /you.
- All routes use the same theme from themeFor(), applied to the document and shell during SSR; global font aliases share the navigation family so navigation cannot introduce theme or typography flashes.
- Astrology maths lives in src/lib/astro (placements, aspects, chart, today; tested against fixed reference numbers) and runs only in the browser so birth details never leave the device; screens reach it only through api.ts.
- sessionStorage keeps only the current chart record, including optional browser-only birth inputs for editing; Cloud projections omit those inputs, and the demo id resolves to a real fixed-birth chart.
- Approved library text is resolved in api.ts through privacy-safe keys with placeholder fallback; library keys and validation are shared pure modules, while generation prompts and providers remain server-only.
- Library generation requires server-validated admin roles and a durable single-flight lease with terminal pause reasons, preventing duplicate billing and unauthorized writes.
- Soft-sell limits live in src/lib/sellRules.ts (tested); ProductCard hides itself on no-sell screens; the post-reading 3–5 perfume capsule comes from buildCapsule via api.getCapsule and the shared ScentCapsule, so every reading surface shows the same picks.
- Shop uses an Outlet-only parent with separate index listing and product leaves, so details render correctly; keep filtered results visible with React transitions while replacement data loads.
- Shared back navigation lives in the root shell, with questionnaire and Ask controls kept in their own headers so every content page has a way back.
- Cloud stores only explicit privacy-safe chart projections; birth inputs and location context remain browser-only, and saved charts use UTC as a neutral display context when reopened.
- Shared React contexts are created with stableContext() so they keep the same identity across hot reloads; otherwise providers and consumers drift apart and the preview blanks.
- Catalogue names and bilingual story hooks have a bundled source with Cloud overrides; incomplete commercial metadata disables purchase and does not influence price, style or intensity scoring, so unknown facts never become fabricated offers.
- Outer-planet chart placements are computed separately from the established seven-body daily-transit model and remain optional on saved charts, preserving existing references and old records.
- Saved scent capsules and ritual step progress use authenticated owner-scoped Cloud services; raw birth edits stay in the browser and only calculated charts may be saved.
- Placement, daily and chapter narrative comes from the shared server reading writer through api.ts; the browser supplies calculated facts only so birth inputs stay private and screens never compose interpretations.
- Ask uses the shared approved server voice with privacy-safe balance, selected perfume smells and a varied ritual; question-aware backups are composed only in backup.server.ts for limits or writer failure, so no client invents answers; hashed per-visitor limits remain in ask_usage.
- The reading writer uses voice.server.ts and shared pure validation, selects perfume by actual smell_words and chart balance in code, and caches completed requests in memory; screens display the returned narrative without generating it.
- astronomy-engine loads only through the lazy src/lib/astro/engine.ts import in api.ts, and the sample chart is a precomputed JSON checked by a test, so non-chart pages never download or run star maths.
- Every generated ritual action resolves through the shared pure reading ritual catalogue used by ritualFor, so page links, perfume matching and Cloud validation recognize the same IDs and show the same action.
- Lip picks come from the pure src/lib/lips.ts (deterministic by chart balance + context, shade builds weakest element, finish backs strongest) so reading text, Ask text and cards always name the same product.
- src/lib/tuvi has its own AGENTS.md; read it before changing Tử Vi code.
- Upstream Zi Wei source remains read-only in /reference/ziwei; its MIT-licensed formation detector is isolated in src/lib/skills/ziwei behind a structural adapter, while topic-specific primary rulebooks live in private storage and auxiliary packs cross-check rather than override them.
- Discovery sections use the bilingual dictionary; the shop displays the existing lip starter shelf through LipArchive without adding purchase logic, so discovery never implies unavailable billing or new interpretation systems.
- Private reading skills (.md) live in the private 'skills' storage bucket with an admin-only skills_manifest; uploads go through admin-verified server functions and default routing comes from src/lib/skills/routing.ts, so skill text never reaches customers.
- pshehun uses writeSkillMatch only; couple free/full server gates prevent unpaid detailed access.

- Paid access lives in entitlements/orders/consultation_bookings/guarantee_claims, written only by server code or the service-role settle_sepay_payment function from the verified SePay webhook, so customers can never unlock themselves; pricing and claim windows live in the tested src/lib/membership.ts.
- The home-page lucky number check computes Bát Cực Linh Số pairs in the pure src/lib/numbers/bacuc.ts (tested) and only asks the live skill writer to explain them against the calculated chart, so energies are never AI-invented.
- Shared reading summaries are teaser snapshots (src/lib/shareSummary.ts) created and read only through validated server functions (shared_readings has no client policies) and shown at /share/$id, so shared links never carry names or birth details and the table cannot be listed or spammed directly.
- Anonymous AI and share endpoints go through src/lib/ai/quota.server.ts (hashed edge IP, per-visitor and global daily caps logged in ask_usage), so free features stay sign-in-free without unbounded AI spend.
- Sales-link attribution is first-touch: ?ref codes are counted by a public click recorder and credited to the visitor's account on sign-in (sales_attributions), and the /admin dashboard computes per-link revenue from paid orders server-side, so salespeople can't inflate their own numbers.
- The owner account is routed to /admin (login, /you, header icon, menu) via src/lib/owner.ts for navigation only; admin data still requires the server-side admin role.
- Palm reading (/xem-chi-tay) splits vision from verdicts: the AI only fills a fixed observation checklist (src/lib/palm/scan.server.ts, photo never stored) and the pure tested src/lib/palm engine (31 blcaptain-shouxiang rules, Apache-2.0) computes all text and scores; paid sections are computed only server-side after a paid "palm" order, so readings are never AI-written or unlockable client-side.
- The wealth destiny check (/menh-lam-chu) computes its tier and cycles in the pure tested src/lib/wealth/boss.ts (WSA9BOSS home/outside capture rules on the Four Pillars, timing from the chart's own 10-year cycles); the free structure renders in the browser and paid sections come only from wealthFullReading after a paid "wealth" order or premium, so verdicts are never AI-written or unlockable client-side.
