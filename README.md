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
```

### Adding a link card

Define a new `SocialLinkCardProps` object in `src/Components/SocialLinks.tsx`, then add it to the `SocialLinks` array in `src/App.tsx`. Each card has a `clickAction`:

- `ClickActions.openLink`: opens `SocialLink` in a new tab
- `ClickActions.copyTextToClipboard`: copies `clipboardCopyText` and briefly shows "Copied!"
- `ClickActions.displayAltToolTip`: briefly swaps the tooltip to `AltToolTip`

## Deploying

```sh
npm run deploy
```

This builds the site **from your local working copy** and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves. Commit and push your changes to `main` first, so the live site never runs code that isn't in the repo.

If the site's look changes a lot, regenerate `public/assets/og-image.png` (a 1200×630 screenshot of the page) so link previews stay accurate.
