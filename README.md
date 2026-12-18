# Creators.app: login & bookings

Frontend-focused take-home: the **creator login / onboarding** and **bookings** flows from the
[Figma file](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment), built as a real
full-stack app (Next.js, Postgres, real auth) and checked against the design pixel by pixel.

**Live:** https://creators-app-delta.vercel.app &nbsp;·&nbsp; **Repo:** https://github.com/akshayurankar48/creators-app

| Demo login | |
|---|---|
| Email | `aanya@example.com` / `Demo@1234` (full bookings data; resets to the designed state on every sign-in) |
| New account | any new email + a password like `Strong@123` (goes through onboarding) |
| Mobile | any Indian number, e.g. `98765 43210`; code **`123456`** |

> Want to see the "join window" / "live call" states without waiting? Sign in as the demo creator and open
> `/bookings?demoNow=join` or `/dashboard?demoNow=live` (moves the next call to start in 8 min / 2 min ago).

## Run it locally

```bash
cp .env.example .env.local        # fill BETTER_AUTH_SECRET (openssl rand -base64 32)
docker compose up -d              # Postgres on :5433
npm install
npm run db:migrate && npm run db:seed
npm run dev                       # http://localhost:3100
```

Node 24 (`.nvmrc`). Tests: `npm test` (unit) and `npx playwright test` (e2e, desktop + mobile).

## What's in it

**Login (Figma section "01 — Creator Registration & Login", 26 frames)**
- Email-first sign in: the server decides **existing account → password** (3b) or **new account → create password** (3c), as in the design's two arrows.
- Mobile number sign in with a 6-box OTP (paste, arrow keys, `autocomplete="one-time-code"`, 30 s resend countdown).
- Every error state in the frames: invalid email, incorrect password, weak password, incorrect code.
- Forgot password → check your inbox → reset link → new password.
- Profile completion (3f) with photo upload, round crop + zoom, and all fallback states: photo required, file too large, upload failed, username taken with suggestions.
- Website preview (3g) with live colour and font switching, saved to the profile.

**Bookings (Figma section "Bookings", 19 frames)**
- First-time intro (C0) until the creator sets availability.
- Availability (C5): weekly hours with inline add (times in use greyed out), copy hours to other days (incl. "Same hours" detection), unavailable days with a range calendar and a warning listing booked calls that fall inside, booking rules, timezone, Save → Saving… → toast, and unsaved-changes guards when leaving or switching tabs (C41/C42).
- Calls (C1): requests needing a response, upcoming calls, next-call card, Brands/Fans filter, request side panel (C23), decline with reason/message/refund (C36) and a working **Undo** (C32), cancel one or all upcoming calls (C49).
- Live call states (C48/C50) and the any-page reminder / live notifications (C51/C51b), driven by real time.
- **"The first one you accept gets the slot"** is enforced by the database (partial unique index on accepted bookings per creator and start time), not just the UI.

## Design fidelity

- Specs (positions, paddings, colours, type) were pulled from the Figma REST API into `design/spec` and turned into Tailwind tokens: Geist, `#18171D` ink, `#353241`/`#5F5F69`/`#6C6C77` text, `#E2E0E6` borders, 24 px auth card radius, and so on.
- `scripts/fidelity/shot.mjs` renders each route/state at the frame's exact size and pixel-diffs it against the Figma export:

  ```bash
  node scripts/fidelity/shot.mjs --url /signin --frame 3a-signin-empty
  # → % of pixels that differ, plus design | app | diff images in fidelity-report/
  ```

| Screens | Pixels differing vs Figma |
|---|---|
| Sign in, phone, password, create password, OTP, reset | 0.5 – 2.8 % |
| Profile (3f), website preview (3g) | 1.2 – 1.6 % |
| Availability states (C5–C42) | 2.3 – 3.9 % |
| Calls, side panel, join/live states, notifications | 1.0 – 3.6 % |

Most of the remaining difference is live data (today's dates instead of "Oct 8", the signed-in creator's name instead of
"Karina Dang") and the background blur texture.

**Where the build deliberately differs from the frames**
- The Figma frames are not always consistent with each other; the build picks one version and uses it everywhere:
  - C1 uses photo avatars while the later frames use letters, so the build uses letters.
  - Five frames show a shorter sidebar, so the build always shows the full one.
  - C5 is titled "Availability" with no tabs, while C27/C41/C42 show "Availability & pricing" with tabs. Tabs are kept because Pricing exists.
- Fixed in the copy: the "2 s OPTIONAL" typo on C0; the barter line that is clipped in C5 now wraps.
- Two of the cards in the frames are placed slightly off-centre. Here, cards are centred (3a) or top-aligned (step cards) the same way on every screen.
- Call reminder at **10 minutes** before the call, as the screens show (one canvas note says 30).

**Dashboard pages beyond the Figma**
The Figma designs only Bookings in the dashboard. The other sidebar pages are simple working pages, built in the same visual language and driven by the same data, so nothing in the app is a dead end:
- **Home:** requests waiting, upcoming calls, earnings.
- **Messages:** notes sent with requests.
- **Analytics:** bar charts for calls by weekday and revenue by type and source.
- **Brands & Work:** collab requests and calls.
- **DM Automation:** auto-reply settings, saved to the database.
- **Scheduling Posts:** create and delete scheduled posts.
- **Wallet & Earnings:** earned, coming in and refunded, with a transactions list.
- **Learn & Earn:** short guides that link into the app.

The C51/C51b reminder cards still appear on every page; in the Figma they float over a skeleton dashboard, here they float over the real Home.

**Placeholders replaced with real content**
The wireframes use grey "IMAGE PLACEHOLDER" boxes, a grey logo bar and dummy copy.

- **Landing:** real product copy from the Bookings intro (C0), a creator photo with a floating booking-request card, and a "How it works" strip that the Learn More button scrolls to.
- **Sign-in card:** the checkered circle is now the Creators.app mark.
- **Website preview (3g):** the grey post tiles and Highlights are real photos.
- **Layout:** sizes and positions follow the frames.

Photos are free-licence stock, credited below.

**Added because the flow needed it (not in Figma)**
- **Pricing tab**, designed in the same visual language as Availability.
- "Set a new password" (reuses the 3c layout), 404 and error pages.
- Demo-mode hints: the OTP code under Verify, and a "demo inbox" link on Check your inbox.
- Responsive layouts. The frames are desktop only; every screen was checked at 360, 390, 768, 1024, 1280, 1440 and 1920 px for overflow and clipped text (`scripts/qa/responsive.mjs`).

## Stack & structure

Next.js 16 (App Router, server actions) · TypeScript strict · Tailwind CSS v4 · Radix primitives · Better Auth ·
Drizzle ORM + Postgres (Neon in production) · zod · Vitest · Playwright · GitHub Actions · Vercel.

```
src/app/            routes (signin, signup, onboarding, (app)/bookings, (app)/dashboard, api)
src/features/       auth · onboarding · availability · pricing · calls · shell · landing
src/components/ui/  Button, TextField, FieldError, Spinner
src/db/             schema, migrations helpers, seed + sample data
scripts/figma/      pull specs/renders from Figma, summarise specs
scripts/fidelity/   pixel diff against the frames
scripts/qa/         responsive overflow check
e2e/                Playwright specs (auth, onboarding, availability, bookings)
```

**Decisions**
- **Better Auth over a hosted auth UI:** the design has its own email-first, phone and profile screens, and a library keeps them exactly as drawn while sessions, hashing and rate limiting stay real.
- **Server actions + zod:** every mutation checks the session and ownership on the server and validates input. Times are stored in UTC and shown in the creator's timezone (default Asia/Kolkata).
- **Isolated demo data:** each new sign-up gets its own sample requests after the first availability save, so reviewers using the live link at the same time don't affect each other.

**Security notes**
- Rate limiting is on in production.
- Cookies are httpOnly.
- Security headers are set.
- The email-first step reveals whether an email is registered. The design's flow needs that; it is protected by rate limiting.

## Tests

Lighthouse (mobile, live `/signin`): **Accessibility 100 · Best Practices 100 · SEO 100**.

- **Unit (Vitest):** validators, weekly-hours overlap and copy logic, unavailable-range conflicts, pricing rules, call timing and formatting.
- **E2E (Playwright, desktop 1440 + Pixel 7):** every login path and its errors, onboarding end to end, availability (add, copy, save, unavailable days, unsaved guard), pricing, and calls (details panel, decline + undo, accept, cancel, join and live states).
- **CI:** lint → typecheck → unit → migrate + seed → build → e2e against a Postgres service.

## Not real in this demo

See [docs/FOLLOW-UPS.md](docs/FOLLOW-UPS.md) for how to switch each one on:
- Google and Apple buttons explain that they're off.
- No SMS is sent; the code is `123456`.
- No reset email is sent; the link is shown on the Check your inbox screen.
- Join opens a toast instead of a video call.

## Photo credits

All free to use under the [Unsplash](https://unsplash.com/license) and [Pexels](https://www.pexels.com/license/) licences.

- **Landing hero:** [Vitaly Gariev on Unsplash](https://unsplash.com/photos/C5cbpx97MRI).
- **Website preview, from Pexels:**
  - Market and produce: [N Voitkevich](https://www.pexels.com/photo/fresh-vegetables-on-a-woven-tray-5425794/), [Karen Longwell](https://www.pexels.com/photo/vibrant-farmers-market-in-toronto-with-fresh-produce-32465897/), [Alesia Kozik](https://www.pexels.com/photo/a-person-holding-fresh-tomatoes-7341848/), [RDNE](https://www.pexels.com/photo/vegetables-on-woven-basket-7782057/).
  - Studio and classes: [sunlit studio](https://www.pexels.com/photo/sunlit-modern-pilates-studio-with-equipment-37573625/), [silverkblack](https://www.pexels.com/photo/group-yoga-class-in-minimalist-studio-setting-39190415/), [Yan Krukau](https://www.pexels.com/photo/women-in-a-yoga-class-8436684/).
  - Food: [Nicola Barts](https://www.pexels.com/photo/a-mouthwatering-breakfast-bowl-on-a-wooden-surface-7937002/), [Piotr Arnoldes](https://www.pexels.com/photo/tasty-smoothie-bowl-with-fresh-fruits-and-coconut-flakes-6771602/).
  - Creator: [Kampus Production](https://www.pexels.com/photo/a-woman-vlogging-7514830/).

## How AI was used

The assignment allowed AI tools. Claude Code was used to:
- pull the Figma specs and build the fidelity tooling;
- write most of the code;
- run the pixel-diff loop on each screen until it matched.

Product decisions, every deviation listed above, and the final review were made by me.
