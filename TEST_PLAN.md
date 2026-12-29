# Test Plan — donnellb.dev

Status: **planned** (no tests implemented yet). Last checked against `main` at `ec4876a` (after PR #7).
Scope: the single-page React + TypeScript + Vite site in this repository (`src/`), deployed to GitHub Pages at `donnellb.dev` by the manual "Deploy to GitHub Pages" workflow.

---

## 1. What we are testing

| Unit | File | Behaviour worth protecting |
| --- | --- | --- |
| `Clock` | `src/Components/Clock.tsx` | Shows the current time in `Europe/London` as `hh:mm:ss A z`, refreshes every 900 ms, clears its interval on unmount. Hovering it shows a tooltip with a pin icon and `Birmingham, UK`. |
| `SocialLinkCard` | `src/Components/SocialLinkCard.tsx` | Renders icon and name; on click, runs one of four `ClickActions` (open link, copy to clipboard, show alternate tooltip, nothing); shows a tooltip only when `ToolTip` is set; reverts the alternate tooltip after 2 s. |
| Social link config | `src/Components/SocialLinks.tsx` | `GitHub`, `Email` and `Projects` entries are internally consistent (each action has the data it needs). Profiles built with `socialProfile()` (currently `GitHub`) open the profile URL and show the username on hover. |
| `ClickActions` | `src/Components/ClickActions.tsx` | Enum used by the switch above. |
| `App` | `src/App.tsx` | Composes the clock, the name card and the three link cards in order. |
| Page metadata | `index.html` | Title, description, canonical URL, and the Open Graph / Twitter tags that drive link previews all point at `https://donnellb.dev/`, and the preview image exists. |
| Build / deploy output | `vite build` → `dist/`, `.github/workflows/deploy.yml` | Bundle builds; `CNAME`, the favicon and `og-image.png` get copied for GitHub Pages. |

The site has no backend, routing or state store, so almost all of the risk is in **component behaviour** (click handling, timers, tooltips) and **the deployed page actually working in a browser**.

---

## 2. Framework choice

| Layer | Tool | Why |
| --- | --- | --- |
| Static | `tsc -b` + ESLint (already set up) | Catches type and hook-rule errors for free. Already wired into `npm run build` / `npm run lint`. |
| Unit + component | **Vitest** + **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom`, `jsdom` environment | Vitest reuses `vite.config.ts` (same React plugin, TS/TSX, ESM), so it needs no Babel/ts-jest setup the way Jest would. Its fake timers (`vi.useFakeTimers`, `vi.setSystemTime`) control both `setInterval`/`setTimeout` and `Date`, which `moment` reads, and the clock and tooltip logic depend on exactly that. RTL tests behaviour the way a user sees it rather than implementation details. |
| End-to-end | **Playwright** (`@playwright/test`) | Runs the built site in real Chromium (plus a mobile viewport), which is the only way to check real tooltip positioning, `window.open`, clipboard permissions, CSS media queries and the GitHub Pages build. It has first-class popup, clipboard and `addInitScript` support. |
| Accessibility | `@axe-core/playwright` | One scan per page load. Cheap, and the site has a known keyboard-access gap (see §6). |

**Not chosen:**
- **Jest**: works, but needs extra transform config for ESM + TSX + Vite and runs slower. There's no benefit over Vitest for a Vite project.
- **Cypress**: viable, but Playwright is lighter in CI, handles multiple tabs/popups natively, and covers mobile emulation in the same run.
- **Snapshot tests of whole components**: the large inline SVGs would make snapshots noisy and brittle. We assert on specific output instead.
- **Visual regression (pixel diffs)**: the background is an endlessly animated gradient and fonts come from Google Fonts, so screenshots would be flaky. Revisit only if the layout grows.

### Proposed dev dependencies
```
vitest @vitest/coverage-v8 jsdom
@testing-library/react @testing-library/user-event @testing-library/jest-dom
@playwright/test @axe-core/playwright
```
(Vitest 3.x is the line compatible with Vite 6.)

### Proposed scripts (`package.json`)
```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage",
"test:e2e": "playwright test",
"typecheck": "tsc -b"
```

### Proposed layout
```
src/
  Components/__tests__/
    Clock.test.tsx
    SocialLinkCard.test.tsx
    SocialLinks.test.tsx
  __tests__/App.test.tsx
  test/setup.ts              # jest-dom matchers, clipboard/window.open stubs, cleanup
e2e/
  home.spec.ts
  a11y.spec.ts
playwright.config.ts         # webServer: `npm run build && npm run preview`, projects: chromium + Pixel 7
vitest.config.ts             # (or a `test` block in vite.config.ts) environment: jsdom, setupFiles
```

---

## 3. Methodology

1. **Testing-trophy shape.** Most value comes from component tests, with a thin E2E layer on top and static checks underneath. Rough target: ~45 unit/component tests, ~15 E2E tests.
2. **Test behaviour, not implementation.** Query by role/text (`getByText("GitHub")`), interact with `user-event`, and assert on what the user sees or on the boundary side effects (`window.open`, `navigator.clipboard.writeText`). Don't assert on internal state or the `useState` setter.
3. **Deterministic time.** Every test touching `Clock` or tooltip reverts uses fake timers with a fixed system time, so they never depend on the wall clock or the machine's time zone. Configure `user-event` with `advanceTimers: vi.advanceTimersByTime`.
4. **Stub only at the browser boundary.** Mock `window.open` and `navigator.clipboard.writeText` (in `jsdom` and, via `addInitScript`, in E2E so no real tabs or `mailto:` handlers open). Don't mock `moment` or `react-tooltip`, because they are part of the behaviour under test.
5. **Data-driven config tests.** Loop over the exported `SocialLinks` entries and check the invariants each `ClickActions` value needs, so a new link added later is checked automatically.
6. **Desired behaviour defines "expected".** Where today's code does something the plan considers a bug (§6), the test states the *intended* outcome and is marked `it.fails(...)` / `test.fail()` with a link to the issue, so it starts passing (and must be un-marked) once fixed.
7. **CI gate.** A GitHub Actions workflow runs on every push and PR: `lint` → `typecheck` → `test:coverage` → `build` → `test:e2e`. A failure blocks merge to `main`. The existing deploy workflow also runs the unit tests before publishing, so a broken `main` can't be deployed (see §7).
8. **Coverage target.** ≥ 90 % lines / branches for `src/Components/**` (a small codebase, so a high bar is cheap). Coverage is a guide, not the goal: every `ClickActions` branch must be exercised explicitly.

---

## 4. Unit and component tests (Vitest + RTL)

### 4.1 `Clock` — `Clock.test.tsx`
Setup: `vi.useFakeTimers()`; `vi.setSystemTime(...)` per test.

| ID | Scenario | Steps | Expected outcome |
| --- | --- | --- | --- |
| CLK-01 | Renders London time in winter (GMT) | System time `2026-01-15T12:00:00Z`; render | Text is `12:00:00 PM GMT` |
| CLK-02 | Renders London time in summer (BST) | System time `2026-07-15T12:00:00Z`; render | Text is `01:00:00 PM BST` (UTC+1 applied) |
| CLK-03 | 12-hour format around midnight | System time `2026-01-15T00:05:09Z` | Text is `12:05:09 AM GMT` (not `00:05:09`) |
| CLK-04 | Independent of host time zone | Run CLK-01 with `process.env.TZ = "America/New_York"` (or in a CI matrix) | Still `12:00:00 PM GMT` |
| CLK-05 | Ticks forward | Render at `…12:00:00Z`; `advanceTimersByTime(900)` ×3 inside `act` | Text moves to `12:00:02 PM GMT` (2.7 s elapsed); never shows a stale value for more than one 900 ms tick |
| CLK-06 | DST changeover | System time `2026-03-29T00:59:59Z`; advance 1.8 s | Text goes from `12:59:59 AM GMT` to `02:00:00 AM BST` (UK clocks jump forward at 01:00 UTC on 29 Mar 2026) |
| CLK-07 | Cleans up interval | Render, `unmount()`; check `vi.getTimerCount()` | `0` timers remain; no "state update on unmounted component" warning |
| CLK-08 | Has the `clock` id and class | Render | The time element has `id="clock"` (the tooltip's anchor) and class `clock` (the styling hook the CSS relies on) |
| CLK-09 | Location tooltip on hover | `user.hover(clock)` | `findByRole("tooltip")` contains `Birmingham, UK` and an `svg.bi-geo-alt-fill` |
| CLK-10 | Pin icon hidden from screen readers | Hover, find the tooltip's `svg` | The `svg` has `aria-hidden="true"`; the tooltip's accessible text is just `Birmingham, UK` |
| CLK-11 | No tooltip before hover | Render, no hover | No element with role `tooltip` is in the document |

### 4.2 `SocialLinkCard` — `SocialLinkCard.test.tsx`
Setup: `window.open = vi.fn()`; `navigator.clipboard.writeText = vi.fn().mockResolvedValue(undefined)`; fake timers for tooltip-revert tests. Use a simple `<svg data-testid="icon" />` as the icon.

**Rendering**

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| SLC-01 | Renders name and icon | Name text and `data-testid="icon"` are present inside `.connectionIcon` |
| SLC-02 | Anchor id comes from `name` | The `<a>` has `id === name` (the tooltip's `anchorSelect` depends on this) |
| SLC-03 | No tooltip when `ToolTip` is undefined | Hovering shows no element with role `tooltip` |
| SLC-04 | Tooltip appears on hover when `ToolTip` is set | `user.hover(anchor)` → `findByRole("tooltip")` contains the `ToolTip` text |

**`ClickActions.openLink`**

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| SLC-10 | Opens the configured URL | Click → `window.open` called once with `("https://example.com", "_blank", "noreferrer")` |
| SLC-11 | Missing `SocialLink` falls back | No `SocialLink` → `window.open` called with `"."` as URL (documents current fallback) |
| SLC-12 | No clipboard side effect | `navigator.clipboard.writeText` not called |

**`ClickActions.copyTextToClipboard`**

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| SLC-20 | Copies text | `clipboardCopyText="abc"`, `ToolTip="Copy"` → click → `writeText("abc")` called once |
| SLC-21 | Tooltip swaps to "Copied!" | After click, visible tooltip text is `Copied!` |
| SLC-22 | Tooltip reverts after 2 s | `advanceTimersByTime(1999)` → still `Copied!`; `advanceTimersByTime(1)` → back to original `ToolTip` |
| SLC-23 | Missing `clipboardCopyText` | `writeText("")` called (documents current `?? ""` fallback) |
| SLC-24 | Copy works without a tooltip | `ToolTip` undefined → click → `writeText` **is** called. **Fails today** (see §6, issue A); mark `it.fails` |
| SLC-25 | Clipboard rejection does not crash | `writeText` rejects → no unhandled rejection; component still rendered. **Fails today** (promise isn't caught); mark `it.fails` |

**`ClickActions.displayAltToolTip`**

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| SLC-30 | Swaps to alt text | `ToolTip="Coming Soon!"`, `AltToolTip="...2027 maybe?"` → click → tooltip shows `...2027 maybe?` |
| SLC-31 | Reverts after 2 s | After 2000 ms, tooltip shows `Coming Soon!` again |
| SLC-32 | No `ToolTip` → nothing happens | Click → no tooltip rendered, no error, no timers scheduled (`vi.getTimerCount() === 0`) |
| SLC-33 | No side effects | `window.open` and `writeText` not called |
| SLC-34 | Rapid double click | Click at t=0 and t=1500 → tooltip shows alt text until t=3500, then reverts (desired). **Today** it reverts at t=2000 because the first timer isn't cleared; mark `it.fails` (issue B) |
| SLC-35 | Unmount during revert window | Click, `unmount()`, advance 2 s → no React warning / error; no pending timers. Mark `it.fails` until issue B is fixed |

**`ClickActions.None` / unknown**

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| SLC-40 | `None` is a no-op | Click → `window.open` and `writeText` not called; tooltip unchanged |
| SLC-41 | Unknown enum value (e.g. `99 as ClickActions`) | Same as SLC-40 (falls through to `default`) |

### 4.3 Social link config — `SocialLinks.test.tsx`
Iterate over `[GitHub, Email, Projects]`.

| ID | Invariant | Expected outcome |
| --- | --- | --- |
| CFG-01 | Names are unique and don't clash with other ids | No duplicate `name` values (they're used as DOM ids), and none is `clock` (the `Clock` component's id) |
| CFG-02 | Names are valid CSS id selectors | Each `name` matches `/^[A-Za-z][\w-]*$/` so `anchorSelect="#" + name` resolves |
| CFG-03 | `openLink` entries have a URL | `SocialLink` is defined and parses with `new URL()`; protocol is `https:` or `mailto:` |
| CFG-04 | `copyTextToClipboard` entries have text **and** a tooltip | `clipboardCopyText` and `ToolTip` are non-empty |
| CFG-05 | `displayAltToolTip` entries have both tooltips | `ToolTip` and `AltToolTip` are non-empty and differ |
| CFG-06 | Email entry is consistent | `Email.SocialLink === "mailto:" + Email.ToolTip` |
| CFG-07 | GitHub points at the profile | `GitHub.SocialLink` is `https://www.github.com/Donnell-B` (host `github.com` or `www.github.com`, path `/<username>`). Fixed in PR #3, so this is a regression guard |
| CFG-08 | Every entry has an icon | `icon` is a valid React element |
| CFG-09 | Profile tooltip matches the URL | For `GitHub` (built with `socialProfile()`): `clickAction` is `openLink`, `ToolTip` is `Donnell-B`, and the last path segment of `SocialLink` equals `ToolTip` |

### 4.4 `App` — `App.test.tsx`

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| APP-01 | Renders brand | `DonnellB` and `.dev` are visible |
| APP-02 | Renders status message | `I'm still working on some things...` is visible |
| APP-03 | Renders link cards in order | Card names in the `.connections` container read `GitHub`, `E-mail`, `Projects` |
| APP-04 | Renders the clock | An element with class `clock` exists and matches `/\d{2}:\d{2}:\d{2} (AM|PM) (GMT|BST)/` |
| APP-05 | StrictMode safe | Rendering inside `<StrictMode>` produces no console errors (spy on `console.error`) |
| APP-06 | Ids are unique on the page | Every `id` in the rendered DOM appears once (the clock and each card anchor a tooltip by id) |

---

## 5. End-to-end tests (Playwright)

Config: `webServer` runs `npm run build && npm run preview -- --port 4173`, so E2E always tests the **production bundle**. Projects: `chromium` (desktop 1280×800) and `Pixel 7` (mobile). `addInitScript` replaces `window.open` with a recorder (`window.__opened = []`) so no real tabs or mail clients open. Google Fonts requests may be aborted with `page.route` for speed and determinism.

### 5.1 `home.spec.ts`

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| E2E-01 | Page loads | HTTP 200; `<title>` is `Donnell B`; favicon link resolves (`assets/window.svg` returns 200) |
| E2E-02 | No runtime errors | No `pageerror` events and no `console.error` messages during load and 3 s idle |
| E2E-03 | Content visible | `DonnellB`, `.dev`, status message and three cards are visible after the 3 s fade-in |
| E2E-04 | Clock ticks | Clock text matches `hh:mm:ss AM/PM GMT|BST`; after `page.clock.runFor(2000)` (or a 2 s wait) the text has changed |
| E2E-05 | Clock shows London time | With `page.clock.setFixedTime("2026-07-15T12:00:00Z")` and `timezoneId: "Asia/Tokyo"`, the clock reads `01:00:00 PM BST` |
| E2E-06 | GitHub click | Click `GitHub` → `window.__opened[0]` equals `["https://www.github.com/Donnell-B", "_blank", "noreferrer"]` |
| E2E-07 | Link tooltips | Hover `GitHub` → tooltip `Donnell-B`; hover `E-mail` → tooltip `hello@donnellb.dev`; each is visible near its card |
| E2E-08 | E-mail click | Click → `window.__opened[0][0]` is `mailto:hello@donnellb.dev` |
| E2E-09 | Projects tooltip cycle | Hover → `Coming Soon!`; click → `...2027 maybe?`; after ~2 s → `Coming Soon!` |
| E2E-10 | Mobile layout | On Pixel 7: `.name` computed `font-size` is `54px`; the card fits the viewport width (no horizontal scroll: `scrollWidth <= clientWidth`); all three cards visible |
| E2E-11 | Desktop layout | On desktop: `.name` font-size is `84px`; card width ≤ 500 px |
| E2E-12 | Clipboard (real browser) | Only if a `copyTextToClipboard` link is added: grant `clipboard-read/write`, click, `navigator.clipboard.readText()` equals the configured text. Until then this is `test.skip` with a note |
| E2E-13 | Clock location tooltip | Hover the clock → tooltip with a pin icon and `Birmingham, UK` appears; moving away hides it |
| E2E-14 | Link preview tags | `meta[name=description]`, `link[rel=canonical]` (`https://donnellb.dev/`), `og:title`, `og:description`, `og:url`, `og:image` and `twitter:card` (`summary_large_image`) are present and non-empty |
| E2E-15 | Preview image is served | Requesting `/assets/og-image.png` from the preview server returns 200 with `content-type: image/png` |

### 5.2 `a11y.spec.ts`

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| A11Y-01 | axe scan of the home page | No `serious` or `critical` violations |
| A11Y-02 | Keyboard access to link cards | `Tab` reaches each of the three cards and `Enter` triggers its action. **Fails today**: the `<a>` elements have no `href`/`role`/`tabIndex` (issue D); mark `test.fail` |
| A11Y-03 | Reduced motion respected | With `reducedMotion: "reduce"`, no element animates for longer than 5 s (the 60 s/180 s background animations should pause). **Fails today**: the gradient animations don't check `prefers-reduced-motion`; mark `test.fail` (issue E) |

### 5.3 Build output (can live in Vitest as a Node-environment test or a CI shell step)

| ID | Scenario | Expected outcome |
| --- | --- | --- |
| BLD-01 | `npm run build` succeeds | Exit code 0; no TypeScript errors |
| BLD-02 | Custom domain kept | `dist/CNAME` exists and contains exactly `donnellb.dev` |
| BLD-03 | Static assets copied | `dist/assets/window.svg` exists |
| BLD-04 | Root-relative base | `dist/index.html` references the JS bundle under `/assets/` (correct for a custom domain served at `/`) |
| BLD-05 | Preview image matches its tags | `dist/assets/og-image.png` exists, and its PNG header says 1200×630, matching `og:image:width` / `og:image:height` |
| BLD-06 | Preview URLs are absolute | In `dist/index.html`, `og:image` and `twitter:image` are `https://donnellb.dev/assets/og-image.png` (preview crawlers ignore relative URLs) |

---

## 6. Known issues these tests will surface

Found while reading the code for this plan, and rechecked against `main` after PR #7. Each open issue has a test above marked as expected-to-fail. Fixing the issue should flip the test to passing and remove the marker.

| Issue | Status | Where | Description | Tests |
| --- | --- | --- | --- | --- |
| A | Open | `SocialLinkCard.copyAndChangeToolTip` | Returns before copying if `ToolTip` is undefined, so a copy link without a tooltip silently does nothing. `writeText` promise is not caught. | SLC-24, SLC-25 |
| B | Open | `SocialLinkCard.changeToolTip` | `setTimeout` is never cleared: overlapping clicks revert early and the timer fires after unmount. | SLC-34, SLC-35 |
| C | **Fixed in PR #3** | `SocialLinks.GitHub` | Linked to `https://www.github.com`, not a profile. Now links to `https://www.github.com/Donnell-B`. | CFG-07, CFG-09, E2E-06 (regression guards) |
| D | Open | `SocialLinkCard` anchor | `<a>` without `href` isn't focusable or announced as a link, so the cards are mouse-only. This also means their tooltips (and the clock's) only appear on mouse hover. Consider `<button>` or `href` + `role`. | A11Y-01, A11Y-02 |
| E | Open | `App.css` | Endless background animations ignore `prefers-reduced-motion`. | A11Y-03 |
| F | Open | `package.json` | `homepage` reads `donell-b.github.io/...` (typo; unused while `base` is `/`). There is no test because the field isn't used. Fix or remove it. | none |

---

## 7. CI workflows

### 7.1 New: `.github/workflows/test.yml`
Uses the same action versions and Node version as the existing deploy workflow (`actions/checkout@v7`, `actions/setup-node@v7`, Node 22 with npm cache).

```
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - checkout, setup-node 22 (cache: npm), npm ci
      - npm run lint
      - npm run typecheck
      - npm run test:coverage            # fails under the coverage threshold
      - npx playwright install --with-deps chromium
      - npm run test:e2e                 # builds + previews the site itself
      - upload playwright-report/ on failure
```

### 7.2 Change to the existing `.github/workflows/deploy.yml`
The deploy workflow runs only by hand, from `main`, and currently goes straight from `npm ci` to `npm run build`. Add `npm run lint` and `npm test` before the Build step, so a manual deploy stops if `main` is broken. E2E stays in `test.yml` to keep deploys fast.

---

## 8. Implementation order

1. Add dev dependencies, `vitest.config.ts`, `src/test/setup.ts`, and npm scripts.
2. Write CFG and SLC tests (highest value, pure jsdom).
3. Write CLK and APP tests.
4. Add Playwright config plus E2E-01…15 and the a11y specs.
5. Add `test.yml`, the test steps in `deploy.yml`, and branch protection on `main`.
6. Fix open issues A, B, D and E one at a time, removing the `fails` marker from each related test as it goes green. Fix or remove the `homepage` field (F).
