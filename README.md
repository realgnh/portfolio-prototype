# Portfolio prototype

A personal portfolio prototype for a Computer Science student at GIU, built with Vite, React, TypeScript, React Router, and plain CSS. Sample projects, roles, hobby games, metrics, the résumé PDF, and most social links are placeholders. See [IDEAS.md](IDEAS.md) for directions to try when replacing them.

## Run locally

Use Node 24 (or run `nvm use`).

```sh
npm install
npm run dev
npm run build
npm run preview
```

Open the URL printed by Vite. Run `npm install` again whenever you pull changes that touch `package.json`; otherwise Vite reports missing imports such as fonts or logos.

## Deploy (Cloudflare Pages)

The site deploys from GitHub: every push to `main` rebuilds and publishes it.

| Setting | Value |
|---|---|
| Framework preset | None (or Vite) |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | from `.nvmrc` (24) |

### Turn on the AI for "Ask my portfolio" (optional, free)

In the Pages project: **Settings → Bindings → Add → Workers AI**, set the variable name to `AI`, save, then redeploy. Until then (and in `npm run dev`), the chat answers from an offline search of the site's content.

Direct links such as `/work/clearpath-onboarding` work because there is no `404.html`, so Pages serves the app for every route. Caching and security headers live in [`public/_headers`](public/_headers).

## Edit the content

See **[EDITING.md](EDITING.md)** for a table of exactly which file to edit for each part of the site. In short: all text and data live in `src/content/`, pictures go in `public/images/`, videos go in `public/videos/`, and design tokens live in `src/styles/tokens.css`.

## Design

Editorial meets astronomy and game craft: **Celestial Star-Chart** light mode (warm observatory paper `#f5f4f0`, deep space ink `#101218`) and **Deep Space Cosmos** dark mode (`#06070a`), paired with night-sky obsidian bands (`#090b10`) and a single **signal orange** accent (`#ff5b1f`). Headings use **Bricolage Grotesque**, body copy uses **IBM Plex Sans**, and labels/metadata use **IBM Plex Mono**.

Highlights include an interactive full-viewport cosmic canvas (twinkling starfield, spiral galaxy, shaded planets, orbiting moon, and meteors), an orbital diagram behind wandering brand-logo skill bubbles that lean toward the cursor and pop on click, onion-skin hover headings, a game-style loading screen with a playable jump mini-game (plus an endless version on 404), scene-cut page transitions, a top animation-style scroll ruler with clickable keyframes, an Experience timeline with automatic date ranges and durations, a Hobby projects page (Roblox games, Luau systems, animation reel) with a hidden Roblox easter egg, an interactive Clearpath Onboarding demo, Quick search (`Ctrl/⌘+K`), keyboard shortcuts (`?`), "Ask my portfolio", an animations on/off switch, circular light/dark reveal transitions, copy-email toasts, a ticking Cairo clock with live lunar phase, and a live GitHub contribution calendar on Contact. Brand logos come from [simple-icons](https://simpleicons.org) (CC0); the brands remain their owners' trademarks. Future ideas are in [IDEAS.md](IDEAS.md).

## Checks

```sh
npx playwright install chromium
npm test
```

Playwright covers navigation and metadata, legacy `/projects` redirects, centered header layout, the hero, skill bubbles (wander, tooltips, click pops), the animations switch, the loading screen and brick mode, the 404 jump game, scene-cut transitions, the scroll ruler, Selected work/Skills/About, Hobby projects, the Experience timeline (date ranges, durations, scroll fill), Work area filters, project detail pages and the Clearpath demo, Quick search, keyboard shortcuts, the Roblox easter egg, "Ask my portfolio" (online and offline), copy email, the Cairo clock and lunar phase, GitHub contributions and year picker, the résumé order and PDF download, theme persistence, the cosmic backdrop, WCAG AA contrast in both themes, and 360/768/1440px layouts. Set `CHROME_BIN` to use an existing Chromium executable instead. Set `PORTFOLIO_SCREENSHOTS` to an output directory to save responsive screenshots.

## Assumptions

- Home (`/`) is the personal introduction. `/about` redirects to `/`, and `/experience` is a dedicated timeline page combining roles, projects, and milestones.
- Case studies live under **Work** (`/work` and `/work/:slug`); legacy `/projects` and `/projects/:slug` links redirect to `/work`. The one-page résumé PDF (`public/resume.pdf`) is a placeholder.
- Contact puts email first, with Cairo local time, lunar phase, social links, and live GitHub activity below it.
- Two optional Cloudflare Pages Functions (`functions/api/ask.ts` and `functions/api/github-contributions.ts`) power Workers AI chat and the GitHub contribution calendar; there is no database, analytics, CMS, or contact form submission.
