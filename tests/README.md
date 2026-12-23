# Browser verification

Run `npm install --package-lock=false`, start the app with `npm run dev -- --hostname 0.0.0.0 --port 3300`, then run `npm run test:ui` from the repository root.

The tests use Playwright only as a development dependency. They use `/usr/bin/chromium` when installed; otherwise install Playwright's Chromium with `npx playwright install chromium`. Set `CHROMIUM_PATH` to another Chromium executable or `UI_BASE_URL` to a different running app URL when needed. No browser package is shipped to application users.

The suite intercepts `/api/data` in the browser with fictional room aliases to verify viewport-triggered counts, updated counts, live record insertion/removal and an empty result. Production API handlers, SQL and database bindings are not modified. Health and `/data` requests also run against the actual server. No MySQL credentials are required for these checks.

Coverage includes desktop/tablet/mobile widths (320–1440px), overflow and image loading, touch taps, FAQ reversal and keyboard access, modal exit timing/Esc/backdrop/focus/scroll lock, count width stability, mirrored marquee wrap geometry, pause/manual reading, and reduced motion. Run against `npm run build` followed by `npm run start -- --port 3300` for production verification. Stop the dev server before building because both use `.next`.

The motion tokens and recipe styles come from `Jakubantalik/transitions.dev` commit `8c8f245403616eea5196c07d62f91f67522d5efd` (Transitions DS). The application copies are self-contained in `app/_tokens.css` and `app/motion.css`; license terms are included in `app/transitions.LICENSE.txt`. The requested first-view count-up is an explicit 1500ms product requirement, with subtle digit changes only for subsequent updates.
