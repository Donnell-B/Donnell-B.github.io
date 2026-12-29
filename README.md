# DonnellB.dev

Source for my personal site, live at **[donnellb.dev](https://donnellb.dev)**.

A single-page React app: my name standing on a horizon as a skyline, a live UK-time clock, and links to my GitHub, e-mail and (soon) projects as arches cut through the ground. The colours follow the time of day in Birmingham.

## Tech

- [React 18](https://react.dev) + TypeScript
- [Vite](https://vite.dev) for dev server and builds
- [Tailwind CSS](https://tailwindcss.com) (base styles, plus the site colours as utility classes)
- [react-tooltip](https://react-tooltip.com) for the link tooltips
- Hosted on GitHub Pages from the `gh-pages` branch, with the custom domain set in `public/CNAME`

## Running locally

```sh
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run build     # type-check and build to dist/
npm run preview   # serve the built dist/ locally
npm run lint      # run ESLint
```

## Project layout

```
index.html                     Page shell, fonts, meta and link-preview tags
public/                        Copied as-is into the build
  CNAME                        Custom domain for GitHub Pages
  assets/window.svg            Favicon
  assets/og-image.png          Link-preview image (1200×630)
src/
  App.tsx                      Page layout and the list of link cards
  App.css                      Layout and component styles
  theme.css                    Colours, font and spacing shared by every page
  Components/
    Page.tsx                   The layout every page shares
    Title.tsx                  The page title on the horizon, with a clock for its "o"
    useSky.ts                  UK time, and which palette it calls for
    SocialLinks.tsx            The link cards' names, icons, URLs and tooltips
    SocialLinkCard.tsx         Renders one card and handles its click action
    Clock.tsx                  Live clock (Europe/London)
    ClickActions.tsx           The things a card can do when clicked
    SocialLinkCardProps.tsx    The settings type for one card
  main.tsx                     Entry point: mounts <App /> into #root
  index.css                    Text rendering settings and the Tailwind directives
vite.config.ts                 Vite config (React plugin only)
tailwind.config.js             Files to scan for class names, and the site colours
postcss.config.js              Runs Tailwind and Autoprefixer on the CSS
eslint.config.js               Lint rules (TypeScript, React Hooks, React Refresh)
```

## How it works

`index.html` loads `src/main.tsx`, which renders `App`. `App` draws a `Page`, which has two parts:

1. **The sky**: the `Clock` (current UK time, updated just under once a second) and the `Title`. The first "o" in the title is a working clock face; clicking it skips to the next part of the day, and a full lap returns to the real time.
2. **The ground**: whatever is inside `<Page>`. On the home page that is a status message and one `SocialLinkCard` for each entry in the `SocialLinks` array.

Each card is configured by a `SocialLinkCardProps` object in `SocialLinks.tsx`, and its `clickAction` decides what a click does. Cards that open something are links; the others are buttons.

### Adding a link card

Define a new `SocialLinkCardProps` object in `src/Components/SocialLinks.tsx`, then add it to the `SocialLinks` array in `src/App.tsx`. For a social profile, build the object with `socialProfile({ name, username, url, icon })`, which opens the profile on click and shows the username on hover. Otherwise, set a `clickAction`:

- `ClickActions.openLink`: opens `SocialLink` (web pages in a new tab)
- `ClickActions.copyTextToClipboard`: copies `clipboardCopyText` and briefly shows "Copied!"
- `ClickActions.displayAltToolTip`: briefly swaps the tooltip to `AltToolTip`

Set `unfinished: true` to draw a card as a dashed outline.

### Adding a page

Wrap its content in `<Page title="Projects">...</Page>` to get the clock, the title and the colours.

### Changing the status message

Edit the text in the `<p className="message">` in `src/App.tsx`.

## Styling

- **Colours:** every page is two flat colours, `--sky` and `--ground`, plus one highlight, `--sun`, for the clock face, tooltips and whatever is hovered or focused. `src/theme.css` has a palette for each part of the day: morning (5am to 9am), day (to 5pm), evening (to 9pm) and night. The hours are in `useSky.ts`.
- **Rule of thumb:** things you can click are cut out of the ground, so the sky shows through.
- **Tailwind:** the same colours are available as classes such as `bg-ground` and `text-sky`, and under the names shadcn/ui components use (`background`, `primary`, `card` and so on).
- **Font:** Outfit, loaded from Google Fonts in `index.html`.
- **Motion:** the page rises into place once on load. All animation is off for visitors who ask for reduced motion.

## Deploying

GitHub Pages serves the `gh-pages` branch. Pushing to `main` does **not** update the live site; you deploy by hand, in one of two ways.

### From GitHub (recommended)

Go to **Actions → Deploy to GitHub Pages → Run workflow**, leave the branch as `main`, and click **Run workflow**. It builds `main` exactly as it is on GitHub and publishes it to `gh-pages`. The workflow is in `.github/workflows/deploy.yml` and refuses to run from any branch other than `main`.

### From your machine

```sh
npm run deploy
```

This builds the site **from your local working copy** and pushes `dist/` to `gh-pages`. Make sure you're on an up-to-date `main` with no uncommitted changes, so the live site never runs code that isn't in the repo.

If the site's look changes a lot, regenerate `public/assets/og-image.png` (a 1200×630 screenshot of the page) so link previews stay accurate.
