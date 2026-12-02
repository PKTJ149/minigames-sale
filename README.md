# SmartGAME: Minigames sale page

A one-screen sales page for SmartGAME minigames, handed over from the design team (PK) for development.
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

## Run it
Needs Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000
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

## Files
```
app/
  page.tsx                     the page: loads the two fonts, renders <SalePreview>
  layout.tsx, globals.css      document shell and page-wide basics (box-sizing, body padding, button font)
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
```
The asset folder is still called `minigames-preview` because that was the page's address in the design
prototype. Renaming it means changing the paths in the components too.

## How the layout scales
The page is one screen with no scrolling. Sizes are not fixed pixels: each part measures its own box with
CSS container queries and turns the Figma pixel sizes into a unit (`--h` for the heading and phone, `--s` for the
cards; see the comments at the top of `sale-preview.module.css`). The board fills the window less the body's 24 px
padding (`--page-offset`). Below 420 px of height the page scrolls.

## Known limits
- **Desktop only.** The layout was designed for desktop screens. On a phone (390 px wide) the phone frame fills the
  screen and the heading and cards don't fit. A mobile layout has not been designed yet; ask PK before building one.
- The glass effect takes a snapshot of the page with html2canvas. On very small windows html2canvas logs
  "addColorStop ... non-finite" in the console; the page still shows.
- The contact badge has no link or action yet.
- Demo numbers, dates and names inside the game screens are sample data from the design.

## Questions
Design questions (Figma, copy, which screens come next) go to PK.
