# SmartGAME: Minigames and Missions sale pages, inside the back office

A clickable prototype from the design team (PK), handed over for development. It shows where the new sale
pages live: a merchant signs in to the LSM-SYSTEM back office, and the two new items in the left menu,
**Minigames** and **ภารกิจ** (Missions), open the sale pages.

Everything runs in the browser on mock data. There is no back end: nothing is signed in, checked or saved.

## Run it
Needs Node.js 20.9 or later.

```bash
npm install
npm run dev        # then open http://localhost:3000
```

Other commands:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npx tsc --noEmit   # type check
```

## The flow to click through
1. **`/`** sends you to **`/login`**.
2. **Login**: square banner slider on the left, sign-in card on the right. Fill in anything, tick
   "ฉันไม่ใช่โปรแกรมอัตโนมัติ", press "เข้าสู่ระบบ", type any 2FA code, press Submit. (Clicking a banner jumps
   straight to the Minigames sale page.)
3. **`/dashboard`**: the back office with its top bar and left menu.
4. In the left menu, two highlighted cards are the new items:
   - **Minigames** → **`/minigames-preview`**, the Minigames sale page
   - **ภารกิจ** → **`/missions-preview`**, the Missions sale page

Both sale pages open a banner pop-up on every visit ("ไม่ต้องแสดงอีกในวันนี้" hides it until midnight in that
browser).

## What is on each page
| Route | What it is |
|---|---|
| `/login` | Login mockup. Asks for what the real login asks for (username, password, language, a "not a robot" check standing in for Google reCAPTCHA v2, then a 2FA code). The page tint and the glass wave at the bottom follow the colour of the banner on show. |
| `/dashboard` | The back office dashboard, rebuilt from the original with mock numbers. |
| `/minigames-preview` | **Minigames sale page.** Heading, eight game cards that each open a playable demo ("ทดลองเล่น"), and the sales film in a phone frame. |
| `/missions-preview` | **Missions sale page.** The same idea for missions, with its own film and mission screens. |
| any other menu item | The shell with that menu item highlighted and an empty content area. Those pages are not built. |
| `/minigames` | An older Minigames promo page, no longer linked from the menu. Its "ภารกิจ" demo embeds the player wallet site from another app (`NEXT_PUBLIC_WALLET_APP_URL`, default `http://localhost:3300`), which is not in this repo, so that one demo stays empty. |

## Stack
- Next.js 16.4.5 (App Router), React 19.3, TypeScript 5. **Next.js 16 has breaking changes from older versions**;
  the docs for this exact version are in `node_modules/next/dist/docs/`.
- `motion` (Framer Motion) for the animations.
- The back office look comes from the original LSM-SYSTEM CSS, loaded unchanged from `public/lsm-css/`
  (75 files, in order, see `app/layout.tsx`). It includes PrimeVue's theme and the PrimeIcons font (`pi pi-*`).
  The new pages (login, the two sale pages, the menu cards) use CSS Modules next to each component.
- Fonts from Google through `next/font`: Kanit and IBM Plex Sans Thai.
- `html2canvas`, used only by the liquid-glass library in `lib/vendor/liquid-glass/` (MIT, LICENSE inside).

## Files
```
app/
  layout.tsx                   document shell; loads the 75 original stylesheets
  login/                       the login page (no shell)
  (shell)/                     every page inside the back office: top bar + left menu around the content
    layout.tsx
    dashboard/
    minigames-preview/         Minigames sale page and its demos
    missions-preview/          Missions sale page
    minigames/                 older promo page (see above)
    [...slug]/                 every menu item that is not built: empty shell
components/
  shell/                       top bar, sidebar, support widget, the Minigames / ภารกิจ menu cards
  promo-banners/banners.ts     the five square banners, used by the login slider and both pop-ups
  primevue/                    React versions of the PrimeVue parts the original uses
lib/
  menu.ts                      the left menu (items, icons, routes); Minigames and ภารกิจ are marked `featured`
  api/                         async functions the pages read data from …
  mock/                        … backed by this mock data for now
  config/minigames.ts          contact link and the wallet site URL
public/
  lsm-css/                     the original CSS (do not edit)
  minigames-preview/           banners, game art and the Minigames film
  missions-preview/            art and the Missions film
  icon/, images/, background/  back office logos, flags, images
```
The asset folders are named after the routes in the prototype (`minigames-preview`, `missions-preview`).

## How the back office part was built
The shell (top bar, menu, dashboard) copies the original LSM-SYSTEM back office: same CSS files, class names,
element order and copy. Comments marked `ORIGINAL:` describe original behaviour that was not copied, and
`ORIGINAL BUG (kept on purpose …)` marks original bugs copied on purpose. The menu badge counts and account
name in `lib/mock/shell.ts` are values the original showed on one day.

## Known limits
- **Desktop first.** The sale pages were designed for desktop screens; on a phone they don't fit. Ask PK before
  designing a mobile layout.
- The login page signs nobody in, and the language picker only shows the choice.
- The contact badge on the Minigames film has no link or action yet.
- Demo numbers, dates and names inside the game screens are sample data from the design.

## Questions
Design questions (Figma, copy, which screens come next) go to PK.
