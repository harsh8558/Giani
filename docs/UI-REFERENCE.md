# UI Reference (wireframe) — how agents must use it

## The reference files
| File | What it is | Use it for |
|---|---|---|
| `reference/wireframe/pos.html` | The POS design prototype | **The POS UI. Follow it closely** (layout, screens, flow, colours, spacing, behaviour). |
| `reference/wireframe/admin-franchise-pos-all-in-one.html` | All three panels in one screen, for feature discovery | Look and feel of /admin and /franchise (cards, tables, forms, status colours), and the list of features. **Do NOT copy its navigation.** |
| `docs/tokens/pos-tokens.css` | POS colour, radius, shadow, font tokens (light + dark), copied from `pos.html` | Source of truth for `apps/pos` styling |
| `docs/tokens/admin-tokens.css` | Admin/franchise tokens copied from the wireframe | Source of truth for `packages/ui-admin` |

Optional: put PNG screenshots of each wireframe screen in `reference/screenshots/<panel>/<screen>.png`. Agents can read images more reliably than a 1 MB HTML file.

## Rules
1. **POS follows `pos.html`.** Same screens, same order, same behaviour, same visual language. Improve only where `DOMAIN-RULES.md` requires a change, and say so.
2. **Admin and Franchise share one UI** that follows the look of the wireframe, but navigation follows `docs/NAVIGATION.md`, not the wireframe sidebar.
3. **Do not copy wireframe code.** The files are vanilla JS with in-memory data. Rebuild screens as React components using the token files. Read the wireframe for *what to show and how it behaves*.
4. **Never import** the wireframe files into the app or ship them. They live in `reference/` only.
5. **Inspecting the wireframe:** open the HTML in a browser and take screenshots, or search the file (e.g. `grep -n "renderSignin" reference/wireframe/pos.html`). Do not paste whole files into context; they are large.
6. If the wireframe and `DOMAIN-RULES.md` disagree, the rules win. If the wireframe is unclear, ask.

## POS look and feel (from `pos.html`)
- Fonts: Inter for UI, JetBrains Mono for numbers, bill numbers, PINs and codes.
- Brand colour: a red hue (OKLCH hue ~26), with soft/ink variants for backgrounds and text. Status colours: green (ok), amber (warning), red (error), blue (info), each with soft and ink variants.
- Header bar uses the brand gradient (`--hdr` to `--hdr-2`); surfaces are white on a very light warm-grey background.
- Base radius 12px, three shadow levels.
- Light and dark theme via `data-theme="light|dark"` on the root. Both must work.
- Touch-first: large targets, minimal typing, numeric keypad for PIN and cash entry.

## POS screens to reproduce (flow order)
1. **First sign-in (device setup):** owner email + password. Success binds the device.
2. **Choose outlet:** only shown if the owner has more than one outlet.
3. **Preparing counter:** progress while downloading cashiers and PIN verifiers, bill-number block, menu, prices, taxes, loyalty settings.
4. **Lock screen ("Who's at the counter?"):** staff tiles, then 6-digit PIN keypad; lockout and wrong-PIN messages; owner/manager can unlock a locked counter.
5. **Open counter:** opening cash float entry.
6. **Main screen:** header (outlet, counter code, staff name, online/offline and sync indicator, theme), tabs:
   - **Billing:** category filter, item grid, cart, order type (dine-in, takeaway, delivery incl. aggregators), add-ons, discount (approval PIN above limit), complimentary bill, customer by phone with loyalty points, tax summary, payment modes, hold bill, KOT/token, e-bill by phone, receipt print.
   - **Held:** list and resume held bills.
   - **Orders:** today's sales, search, reprint, refund (with approval).
   - **Stock:** blind stock count with submit for approval.
   - **Close counter:** cash count, expected vs counted, remark on difference, blocked by unsynced or held bills; then **Z-report**.
7. **Sync status screen / indicator:** queued bills, last sync, retry, failures.

For exact labels, empty states and micro-behaviour, read the matching `render*` function in `pos.html`.

## Admin and Franchise look (from the wireframe)
Left sidebar + top bar layout, card-based dashboards, dense data tables with status chips, filter bars, slide-over or modal forms, approval banners. Accent is the same brand red; radius 8px. Reuse patterns, not the menu structure.
