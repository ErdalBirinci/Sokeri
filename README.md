# Sokeri Labs

**Small tools for type 1 diabetes, none of them a server.**

The marketing site for independent, free, MIT-licensed tools: an Android Auto cockpit, a browser
extension, an exercise planner, a meal memory, a clinic report, a day you can replay and an emergency
lock screen with an offline NFC medical ID. One long page, built as a static site, with no accounts,
no analytics and no backend.

- **Live site:** https://erdalbirinci.github.io/SokeriLabs/
- **Privacy, legal and accessibility notice:** https://erdalbirinci.github.io/SokeriLabs/privacy.html
- **Status:** deployed by GitHub Actions on every push to `main`

<p align="center">
  <img src="docs/screenshots/hero.png" alt="The Sokeri Labs home page: a headline reading Small tools for type 1. Not one of them phones home, next to a rotating constellation of coloured nodes." width="880">
</p>

---

## Contents

- [What this is](#what-this-is)
- [The tools](#the-tools)
- [The page, section by section](#the-page-section-by-section)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Editing the content](#editing-the-content)
- [Design system](#design-system)
- [Privacy and compliance](#privacy-and-compliance)
- [Accessibility](#accessibility)
- [Browser support](#browser-support)
- [Licence](#licence)

---

## What this is

A single-page site that introduces separate projects and lets a visitor work out which one to start
with. It is deliberately not a product: there is no sign-up, no dashboard, no server, no database, no
tracking and no build-time dependency on a third-party service.

Everything the page states about the tools is a claim about the tools themselves — an Android Auto app
that reads the CGM notification, a Manifest V3 extension, installable PWAs, a browser-only report
generator, a plain-HTML simulation and an emergency lock screen. The site never implies medical function:
each tool is described as *not* a medical device and *not* a dosing calculator, and the footer repeats it.

**What it is not:** a medical device, a dosing calculator, medical advice, or a place to enter health
data. Nothing you type anywhere on this site is collected or transmitted.

## The tools

| # | Tool | The moment it owns | Runs on | Data stays | Links |
| --- | --- | --- | --- | --- | --- |
| 01 | **SokeriPilot** | Behind the wheel | Android 8.0+ · Android Auto | Phone storage (network only if you add Nightscout) | [site](https://erdalbirinci.github.io/SokeriPilot/) · [repo](https://github.com/ErdalBirinci/SokeriPilot) |
| 02 | **SokeriExtension** | A glance in the browser | Chrome MV3 · Libre & Dexcom | `chrome.storage` | [site](https://erdalbirinci.github.io/SokeriExtension/) · [repo](https://github.com/ErdalBirinci/SokeriExtension) |
| 03 | **SokeriSport** | Before training | Installable PWA, offline | `localStorage` | [site](https://erdalbirinci.github.io/SokeriSport/) · [repo](https://github.com/ErdalBirinci/SokeriSport) |
| 04 | **SokeriPlate** | The fourth hour of a meal | React · IndexedDB · PWA | IndexedDB | [site](https://erdalbirinci.github.io/SokeriPlate/) · [repo](https://github.com/ErdalBirinci/SokeriPlate) |
| 05 | **SokeriReport** | Before an appointment | Browser, no install | Memory, cleared with the tab | [site](https://erdalbirinci.github.io/SokeriReport/) · [repo](https://github.com/ErdalBirinci/SokeriReport) |
| 06 | **SokeriQuest** | Learning the day in advance | Plain HTML/CSS/JS, offline | `localStorage` | [site](https://erdalbirinci.github.io/SokeriQuest/) · [repo](https://github.com/ErdalBirinci/SokeriQuest) |
| 07 | **SokeriID** | The minute you cannot speak for yourself | React · Canvas · Web NFC | `localStorage` | [site](https://erdalbirinci.github.io/SokeriID/) · [repo](https://github.com/ErdalBirinci/SokeriID) |

This repository contains only the marketing site. Each tool lives in its own repository and is deployed to
its own GitHub Pages address.

## The page, section by section

| Section | Anchor | What happens there | Component |
| --- | --- | --- | --- |
| Hero | `#top` | Headline, two calls to action, a three.js constellation with one node per tool in its accent colour, and a counter row (the tool count, `00 accounts`, `00 servers`, `MIT`) | `Hero.tsx`, `HeroCanvas.tsx`, `scene/constellation.ts` |
| Marquee | — | A continuous band of keywords (`Android Auto`, `Libre & Dexcom`, `No accounts`, `MIT licensed`…), hidden from assistive technology | `Marquee.tsx` |
| 01 — The idea | `#mission` | The problem statement and three commitments: no account, numbers you can argue with, free and MIT-licensed | `Mission.tsx` |
| 02 — Find your tool | `#finder` | An interactive three-question matcher (moment, goal, device) that scores the tools and points at the best fit | `ToolFinder.tsx`, `data/toolFinder.ts` |
| 03 — The tools | `#projects` | One project card per tool, with a framed interface screenshot, an accent colour, and a modal preview | `Projects.tsx`, `ProjectCard.tsx`, `ProjectModal.tsx` |
| 04 — The spine | `#system` | An SVG with one spoke per tool that draws itself as you scroll, a demo time-in-range chart you can drag, and a "where the data lives" matrix | `System.tsx`, `TIRChart.tsx`, `DataMatrix.tsx` |
| 05 — The principles | `#approach` | Five habits the tools share: privacy as architecture, deterministic over clever, confidence as a sample size, alerts that earn an interruption, limits stated out loud | `Approach.tsx` |
| 06 — Contact | `#contact` | Closing statement, contact links, licence and the "not a medical device" note | `Closing.tsx` |
| Footer | — | The tool links, the legal paragraph, the privacy notice link | `Footer.tsx` |

Two details worth knowing if you touch the layout:

- Section watermarks (`01`–`06`) are CSS `::after` content driven by `data-num`, positioned below the
  fixed navigation bar through a single token: `--wm-top: calc(var(--nav-h) + var(--wm-gap))`. Change
  `--nav-h` and both the bar height and every watermark offset follow.
- The project modal is a native `<dialog>`, with gallery arrows, a counter, zoom on click, and Escape
  handling that closes the zoom first and the dialog second.

## Screenshots

A twelve-second tour of the home page, from the hero to the cards
([`docs/media/tour.mp4`](docs/media/tour.mp4), 432 kB):

<p align="center">
  <a href="docs/media/tour.mp4">
    <img src="docs/media/tour.png" alt="A frame from the tour video: the hero headline Small tools for type 1. Not one of them phones home, with the constellation of nodes on the right and the counters 07 tools, 00 accounts, 00 servers, MIT licence along the bottom." width="880">
  </a>
</p>

The matcher — three questions, one tool to start with, no account:

<p align="center">
  <img src="docs/screenshots/finder.png" alt="The Find your tool section: a card asking Where does type 1 ask the most of you, with five answer buttons." width="880">
</p>

The cards, each with a screen of the real interface:

<p align="center">
  <img src="docs/screenshots/projects.png" alt="The projects grid: two cards side by side, SokeriPilot and SokeriExtension, each with a framed screenshot and a View interface button." width="880">
</p>

The preview dialog — screenshot gallery, features, storage note, and links out:

<p align="center">
  <img src="docs/screenshots/modal.png" alt="The SokeriPilot preview dialog: a screenshot gallery on the left, description and feature list on the right, and Try it, How it works, GitHub and Landing page buttons." width="880">
</p>

Mobile, 390 px wide (navigation collapses to the brand, the theme switch and one menu button):

<p align="center">
  <img src="docs/screenshots/mobile-hero.png" alt="The same hero on a phone: stacked headline, description, two buttons and the constellation below." width="320">
</p>

The images were captured from the production build with headless Chrome at 1440 px wide (the phone at
390 px, 2.5× density) and live in [`docs/screenshots`](docs/screenshots). The clip was recorded from the same
site with Playwright at 1280×800 and encoded with ffmpeg; click the still to play it.

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | React 18.3 + TypeScript 5.6 | Components for the matcher, cards, modal and chart; types for the project data |
| Build | Vite 8.4 | Fast dev server, small production bundle, GitHub Pages friendly |
| 3D | three.js 0.160 | The hero constellation: instanced nodes, hover labels, click ripple |
| Styling | One hand-written `src/index.css` (~2.6k lines) | Design tokens, light and dark themes, no CSS framework |
| Routing | None | A single page with anchors; state lives in the URL hash for project links |
| Fonts | Self-hosted WOFF2 (`src/fonts`) | No font CDN, so no third-party request and no IP transfer |
| Analytics | None | There is nothing to consent to |

Production bundle: ~190 kB of JavaScript (61 kB gzipped) plus the hero scene loaded as a separate
~481 kB chunk (121 kB gzipped) on demand, and ~38 kB of CSS (8.7 kB gzipped).

## Project structure

```
.
├── .github/workflows/deploy.yml   # build + deploy to GitHub Pages
├── docs/brand/                    # the mark, the lockups, the link-preview source, the LinkedIn copy
├── docs/screenshots/              # images used by this README
├── docs/media/                    # the tour clip and its poster frame
├── index.html                     # single entry point
├── public/
│   ├── icon.svg                   # favicon source: the sugar-ring mark
│   ├── favicon-32.png             # PNG favicon for browsers without SVG support
│   ├── apple-touch-icon.png       # 180 px iOS home-screen icon
│   ├── icon-192.png               # Android and legacy launcher icon, 192 px
│   ├── icon-512.png               # Android and legacy launcher icon, 512 px
│   ├── icon-maskable-512.png      # full-bleed icon for Android's mask
│   ├── manifest.webmanifest       # PWA manifest (relative URLs)
│   ├── privacy.html               # privacy, legal and accessibility notice
│   ├── sw.js                      # offline shell, scoped to its own base path
│   └── preview/                   # interface screenshots used by the site
├── src/
│   ├── App.tsx                    # page composition, reveal observer, hash links
│   ├── index.css                  # design system: tokens, layout, components, themes
│   ├── main.tsx                   # mount + service worker registration
│   ├── components/                # Nav, Hero, Marquee, Mission, ToolFinder, Projects,
│   │                              # ProjectCard, ProjectModal, System, TIRChart,
│   │                              # DataMatrix, Approach, Closing, Footer
│   ├── data/
│   │   ├── projects.ts            # the tools: copy, links, accent colours, screenshots
│   │   ├── toolFinder.ts          # three questions and their scoring weights
│   │   └── contact.ts             # GitHub, LinkedIn, site, optional email
│   ├── fonts/                     # Inter Tight (variable) and Instrument Serif italic
│   ├── lib/useTheme.ts            # light/dark, remembered in localStorage
│   └── scene/constellation.ts     # three.js scene for the hero
├── package.json
├── tsconfig.json
└── vite.config.ts                 # base '/SokeriLabs/' in production builds
```

## Getting started

Requires **Node 20.19+ or 22.12+** (Vite 8's floor; the deploy workflow uses Node 24).

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

| Script | Does |
| --- | --- |
| `npm run dev` | Vite dev server on `127.0.0.1:5173`, base `/` |
| `npm run build` | `tsc --noEmit` then `vite build` into `dist/`, base `/SokeriLabs/` |
| `npm run build:og` | Renders `docs/brand/og-card.html` to `public/og.jpg` |
| `npm run build:icons` | Renders the PNG icons (32, 180, 192, 512, maskable 512) from the mark |
| `npm run check:icons` | Proves every declared favicon, Apple touch icon and manifest icon exists at its size |
| `npm run check:status` | Asks every published site for `status.json` and checks the version chips' source |
| `npm run check:budget` | Measures `dist/` against the size budgets in `scripts/check-budget.mjs` |
| `npm run check:screenshots` | Fails when the README images no longer match the build they came from |
| `npm run screenshots:accept` | Records the current images and build hash after a re-capture |
| `npm run check:links` | Checks every internal path and external URL the built site publishes |
| `npm run preview` | Serves the production build at `http://127.0.0.1:4173/SokeriLabs/` |
| `npm run e2e` | Playwright test of the service worker's cache rules against the production build |

Because the production base is a sub-path, a local check of the real build is:

```bash
npm run build
npm run preview
# then open http://127.0.0.1:4173/SokeriLabs/
```

Opening `dist/index.html` from the filesystem will not work: the assets are absolute under `/SokeriLabs/`.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main` (and on manual dispatch):

1. `actions/checkout` and `actions/setup-node` (Node 24, npm cache)
2. `npm ci`
3. `npm run build`
4. `actions/configure-pages`, `actions/upload-pages-artifact` (`dist/`)
5. `actions/deploy-pages` into the `github-pages` environment

`.github/workflows/checks.yml` runs on every push and pull request:

1. **`npm run e2e`** — the service worker decides what a returning visitor is served offline, so its
   cache rules (`sw.js`) are checked in a real browser rather than by reading the file. The same run
   checks both pages with axe for the WCAG 2.1 A/AA failures that block someone (missing names,
   contrast, labels).
2. **`npm run check:budget`** — the published weight is a budget in `scripts/check-budget.mjs`: total
   size, scripts and styles, the largest single asset and the preview images. A new dependency or an
   unoptimised screenshot fails the build instead of shipping.
3. **`npm run check:screenshots`** — the README screenshots are recorded in `docs/screenshots/source.json`
   with the hash of the build they came from. When the build moves on without them, the check fails.
   Re-capture the images, look at them, then run `npm run screenshots:accept`.

`.github/workflows/links.yml` checks every link the site publishes — internal paths against `dist/`,
external URLs (including every tool's site and repository) against the network. It also runs every
Monday, so a renamed repository or a site that stops answering is noticed without a push; on that run it
also fetches each tool's `status.json`, because a missing version chip is otherwise silent. All seven
tools publish one, so any 404 or malformed file fails that run instead of quietly dropping a chip. The checker
lives in `.github/actions/doc-links/`, a composite action the other Sokeri repositories can call:

```yaml
- uses: ErdalBirinci/SokeriLabs/.github/actions/doc-links@main
  with:
    dir: dist
    base: /SokeriSport/
```

The offline cache name is no longer a number edited by hand: `vite.config.ts` hashes the build output
and writes that hash into `dist/sw.js`, so a new build always invalidates the old cache.

`.github/dependabot.yml` opens grouped weekly pull requests for npm and GitHub Actions updates.

The repository's Pages source is set to **GitHub Actions**, so nothing is committed to a `gh-pages`
branch and `dist/` stays out of git.

**Renaming the repository or using a custom domain.** `vite.config.ts` sets
`base: mode === 'production' ? '/SokeriLabs/' : '/'`. For a different repository name, change that one
string. For a custom domain served from the root, set it to `'/'` and add a `public/CNAME` file.

## Editing the content

Almost all copy lives in data files rather than components:

- **`src/data/projects.ts`** — for each tool: name, index, discipline, platform, tagline, description,
  three feature bullets, tags, accent colour, live/repo/try/docs links, where data is stored, what leaves
  the device, and the preview screenshots (paths resolved through `import.meta.env.BASE_URL`).
- **`src/data/toolFinder.ts`** — the three matcher questions, their options and the score each option
  adds to each tool. `scoreAnswers` and `bestMatch` turn selections into a recommendation.
- **`src/data/contact.ts`** — the contact e-mail, GitHub, LinkedIn and site links. The e-mail is the first
  button in the closing section; emptying the field hides that button again, and the privacy notice points
  at the same address.
- **`public/preview/*.webp`** — the screenshots shown inside the cards and the modal: landscape
  shots at 976×610, plus portrait exports such as SokeriID's lock screen, which the modal recognises
  by their ratio.
- **`public/og.jpg`** — the 1200×630 link preview, rendered from `docs/brand/og-card.html`
  with `npm run build:og`.
- **`public/icon.svg` and the PNG icons** — the mark, and the sizes iOS and Android ask for;
  `npm run build:icons` redraws the PNGs from the same geometry rather than from a separate file.

Section headings, eyebrows and the principles list are inline in their components
(`Mission.tsx`, `Approach.tsx`, `Closing.tsx`), because they are prose rather than structured data.

## Design system

- **Tokens** in `:root` (`src/index.css`): `--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--teal`,
  `--violet`, `--gradient-accent`, `--ease`, `--shell`, plus the navigation tokens `--nav-h`,
  `--wm-gap`, `--wm-top`.
- **Type:** Inter Tight (variable, 400–700) for everything; Instrument Serif italic for the accented
  words in headings. Both are self-hosted with `font-display: swap`.
- **Themes:** light by default. The dark theme is applied with `data-theme="dark"` on `<html>` and the
  choice is stored in `localStorage` under `sokeri-theme`.
- **Motion:** one reveal observer for sections, a scroll-drawn spine, a hero counter, a pointer parallax
  on cards, and a view-transition theme switch. All of it is skipped when the visitor's system asks for
  reduced motion.
- **Responsive breakpoints:** 960 px (navigation collapses), 760 px (grids stack, watermarks shrink),
  with fluid `clamp()` type between them.

## Privacy and compliance

The site is built to make a consent banner unnecessary rather than to fake one:

- No cookies, no analytics, no tag manager, no advertising, no social embeds, no tracking pixels.
- No third-party requests at all. Fonts are self-hosted; images, scripts and styles come from the same
  origin. There is no font CDN and no external widget.
- The only stored value is `sokeri-theme` in `localStorage` (the light/dark choice), which is strictly
  functional and never leaves the browser.
- Hosting is GitHub Pages, which keeps technical request logs as the hosting provider; that, the legal
  basis, the EU/EEA transfer position, GDPR rights and the complaint route are written out in
  [`public/privacy.html`](public/privacy.html) (live at `/privacy.html`).
- The tools are described as not medical devices and not dosing calculators; the site makes no
  diagnostic, preventive or therapeutic claim.

<p align="center">
  <img src="docs/screenshots/privacy.png" alt="The privacy, legal and accessibility notice: a summary card stating that the site sets no cookies and runs no analytics, followed by a numbered section on who is responsible." width="720">
</p>

If you add a feature that touches personal data — a form, a newsletter, statistics — update
`public/privacy.html` first and bump the date at the top.

## Accessibility

Target: **WCAG 2.2 AA**.

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, ordered headings, a skip link.
- Visible focus rings everywhere; the modal is keyboard operable with Escape and arrow keys.
- Contrast measured at 17.8:1 for body text, 5.6:1 for secondary text and 4.6:1 for links on the page
  background in the light theme.
- `prefers-reduced-motion` disables the reveal animations, the scroll-drawn spine, the hero counter and
  the canvas motion.
- Screenshots carry alternative text, and the decorative marquee is hidden from assistive technology.
- The theme defaults to light and needs no stored value, so a fresh visit never depends on a previous
  choice.

Known gaps: the main page is a client-rendered React app, so it needs JavaScript to draw at all (the
privacy notice at `/privacy.html` is plain HTML and works without it, including the "skip to content"
route for a screen reader). The notice page uses the system font stack, the animated hero is decorative,
and nothing has been tested with a real screen reader yet — reports are welcome as issues.

## Browser support

Current evergreen browsers (Chrome, Edge, Firefox, Safari, and their mobile versions). The site uses
`color-mix()`, `clamp()`, CSS nesting-free custom properties, `<dialog>`, `IntersectionObserver` and
`ViewTransition` where available. The hero illustration needs WebGL; without it the rest of the page is
unaffected.

## Licence

Released under the [MIT licence](LICENSE), like the tools themselves: use it, fork it, translate it,
change the copy for your own projects, with the copyright notice kept in copies. Translations of the site
or of any tool are explicitly welcome — see [`src/data/contact.ts`](src/data/contact.ts) for the contact
links.
