# DonnellB.dev

Source for my personal site, live at **[donnellb.dev](https://donnellb.dev)**.

A single-page React app: a name card on an animated gradient background, a live London-time clock, and links to my GitHub, e-mail and (soon) projects.

## Tech

- [React 18](https://react.dev) + TypeScript
- [Vite](https://vite.dev) for dev server and builds
- [Tailwind CSS](https://tailwindcss.com) (used through `@apply` in `src/App.css`)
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
  App.css                      Site styles
  Components/
    SocialLinks.tsx            The link cards' names, icons, URLs and tooltips
    SocialLinkCard.tsx         Renders one card and handles its click action
    Clock.tsx                  Live clock (Europe/London)
    ClickActions.tsx           The things a card can do when clicked
    SocialLinkCardProps.tsx    The settings type for one card
  main.tsx                     Entry point: mounts <App /> into #root
  index.css                    Base font settings and the Tailwind directives
vite.config.ts                 Vite config (React plugin only)
tailwind.config.js             Tells Tailwind which files to scan for class names
postcss.config.js              Runs Tailwind and Autoprefixer on the CSS
eslint.config.js               Lint rules (TypeScript, React Hooks, React Refresh)
```

## How it works

`index.html` loads `src/main.tsx`, which renders `App`. `App` draws two things:

1. **`Clock`**: the current UK time, updated just under once a second.
2. **The name card**: "DonnellB.dev", a status message, and one `SocialLinkCard` for each entry in the `SocialLinks` array.

Each card is configured by a `SocialLinkCardProps` object in `SocialLinks.tsx`, and its `clickAction` decides what a click does. The cards use `onClickCapture` and `window.open` rather than an `href`, so their destinations live in those objects, not in the HTML.

### Adding a link card

Define a new `SocialLinkCardProps` object in `src/Components/SocialLinks.tsx`, then add it to the `SocialLinks` array in `src/App.tsx`. For a social profile, build the object with `socialProfile({ name, username, url, icon })`, which opens the profile on click and shows the username on hover. Otherwise, set a `clickAction`:

- `ClickActions.openLink`: opens `SocialLink` in a new tab
- `ClickActions.copyTextToClipboard`: copies `clipboardCopyText` and briefly shows "Copied!"
- `ClickActions.displayAltToolTip`: briefly swaps the tooltip to `AltToolTip`

### Changing the status message

Edit the text in the `<div className="message">` in `src/App.tsx`.

## Styling

- Almost all styles are in `src/App.css`, split into commented sections (layout and background, name card, link cards, clock). Tailwind utilities are applied there with `@apply` rather than as class names in the JSX.
- **Background:** a six-colour gradient on `body` that drifts (`gradient` animation, 60s) and rotates (`bg-spin` animation, 180s). Change the colours in the `linear-gradient(...)` list.
- **Name card:** `.card` is a translucent, blurred panel (cyan to fuchsia). The name font size drops from 84px to 54px below 520px wide.
- **Fonts:** Quicksand (text) and VT323 (the clock), loaded from Google Fonts in `index.html`.
- **Icon hover colours:** set per icon class (`.bi-at`, `.bi-folder2-open`) under "Custom Icon colours" at the end of `App.css`.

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
