# SmartGAME: Minigames sale page and login

A one-screen sales page for SmartGAME minigames and a back-office login page that promotes it, handed over
from the design team (PK) for development.
It is a stand-alone Next.js app with no back end: everything on the page is static (images, video, sound) and
nothing is saved anywhere.

## What is on the page
- **Heading**: logo, badge, title, subtitle and lead text.
- **Eight game cards** under seven labels. Each card opens a playable demo in a pop-up ("ทดลองเล่น").
  Three are wheels (forest, space, VIP); five are pick-a-prize games, one per festival (New Year, Christmas,
  Chinese New Year, Halloween, Songkran), each with its own intro show (fireworks, Santa, firecrackers, bats, splash).
- **The sales film** playing in a phone frame on the right, with play/pause and sound buttons.
  The "สนใจติดต่อฝ่ายบริการลูกค้า" badge on it is a label only; it does not link anywhere yet.
- **A banner pop-up** that opens on every visit, with five square banners. "ไม่ต้องแสดงอีกในวันนี้" hides it until
  midnight in that browser (localStorage key in `banner-popup.tsx`).

## The login page (`/login`)
A mockup of the back-office sign-in, in two panels: the square banner slider on the left, the sign-in card on
the right (stacked on phones, card first). The page background and the glass wave at the bottom take the colour
of the banner on show (`tone` in `lib/banners.ts`).
- The slider glides every 5.5 s and pauses on hover, focus, drag and when the tab is hidden; swipe, arrows,
  dots and ← → keys move it. Clicking a banner opens the sale page.
- The card asks for what the real login asks for: username, password, language (Thai / English / Filipino),
  a "not a robot" check, then a 2FA code. **Nothing is checked or sent**: the robot box is a plain checkbox
  standing in for Google reCAPTCHA v2, and after the 2FA step the page opens `/` (the real one opens the
  back-office dashboard). The language picker only shows the choice.

## Run it
Needs Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000 (sale page), /login (login page)
```

Other commands:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npx tsc --noEmit   # type check
```

## Stack
- Next.js 16.4.5 (App Router), React 19.3, TypeScript 5. **Next.js 16 has breaking changes from older versions**;
  the docs for this exact version are in `node_modules/next/dist/docs/`.
- `motion` (Framer Motion) for the animations.
- CSS Modules for all styles. No Tailwind or UI library.
- Fonts from Google through `next/font`: IBM Plex Sans Thai (the page text) and Kanit (game screens and buttons).
- `html2canvas`, used only by the liquid-glass library below.
- `primeicons` 6.0.1 for the `pi pi-*` icons on the login page (the same icon font the back office uses).

## Files
```
app/
  page.tsx                     the sale page: loads the two fonts, renders <SalePreview> in a 24 px padded wrapper
  layout.tsx, globals.css      document shell and page-wide basics (box-sizing, .sale-page padding, button font)
  login/
    page.tsx                   the login page: loads Kanit, IBM Plex Sans Thai and PrimeIcons
    _components/
      login-page.tsx           the two panels and the sign-in card (two steps: credentials, then 2FA)
      login.module.css         its styles and the layout rules for each screen width
      banner-strip.tsx / .css  the square banner slider
      glass-wave.tsx / .css    the three glass waves along the bottom, drawn in SVG
      lang-select.tsx          the language picker
  icon.png                     browser tab icon (the SmartGAME mark)
  _components/
    sale-preview.tsx / .css    the whole page layout: heading, cards, phone with the film
    banner-popup.tsx / .css    the banner pop-up on load
    liquid-glass.tsx           React wrapper for the refracting glass on the cards and the contact badge
    try-it.tsx                 the "ทดลองเล่น" pop-up that hosts a demo (+ game-dialog.module.css)
    wheel-game.tsx             the wheel demo (spin, land on a prize), styled by play-phone.module.css
    pick-game.tsx / .css       the pick-a-prize demo used by the five festival games
    splash-show.tsx, santa-show.tsx, countdown-show.tsx, firecrackers.tsx, bat-swarm.tsx
                               the festival intro shows (canvas and motion)
    pick-sound.ts, wheel-sound.ts
                               sound effects, made in code with the Web Audio API (no audio files)
lib/
  banners.ts                   the five square banners (file, alt text, colour pair), shared by the pop-up and the login
  use-mounted.ts               true only after hydration (for the pop-up portal)
  vendor/liquid-glass/         liquid-glass-js by Armagan Amcalar, MIT licence (LICENSE inside), turned into an ES module
public/minigames-preview/
  banners/                     the pop-up banners, promo-1 to promo-5 (1040 x 1040); banner-1 to banner-4 are the
                               previous set, no longer shown
  sale/cards/                  art for the eight cards
  wheels/, pick/, popup/
                               art for the demos
  video/                       the sales film (smartgame.mp4, 720 x 1280, 60 s) and its poster
  smartgame-logo.png           the logo
public/icon/                   login page: AUTO FAST TRACK logo and the three language flags
```
The asset folder is still called `minigames-preview` because that was the page's address in the design
prototype. Renaming it means changing the paths in the components too.

## How the layout scales
The page is one screen with no scrolling. Sizes are not fixed pixels: each part measures its own box with
CSS container queries and turns the Figma pixel sizes into a unit (`--h` for the heading and phone, `--s` for the
cards; see the comments at the top of `sale-preview.module.css`). The board fills the window less the body's 24 px
padding (`--page-offset`). Below 420 px of height the page scrolls.

## Known limits
- **The sale page is desktop only.** The layout was designed for desktop screens. On a phone (390 px wide) the phone frame fills the
  screen and the heading and cards don't fit. A mobile layout has not been designed yet; ask PK before building one.
- The glass effect takes a snapshot of the page with html2canvas. On very small windows html2canvas logs
  "addColorStop ... non-finite" in the console; the page still shows.
- The contact badge has no link or action yet.
- The login page signs nobody in (see above). Its title and footnote still say LSM-SYSTEM, as in the design.
- Demo numbers, dates and names inside the game screens are sample data from the design.

## Questions
Design questions (Figma, copy, which screens come next) go to PK.
