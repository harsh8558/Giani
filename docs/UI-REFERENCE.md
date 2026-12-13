# UI Reference (wireframe) — how agents must use it

## The reference files
| File | What it is | Use it for |
|---|---|---|
| `reference/wireframe/pos.html` | The POS design prototype | **The POS UI. Follow it closely** (layout, screens, flow, colours, spacing, behaviour). |
| `reference/wireframe/admin-franchise-pos-all-in-one.html` | All three panels in one screen, for feature discovery | Look and feel of /admin and /franchise (cards, tables, forms, status colours), and the list of features. **Do NOT copy its navigation.** |
| `docs/tokens/pos-tokens.css` | POS colour, radius, shadow, font tokens (light + dark), loaded by `pos.html` | Source of truth for `apps/pos` styling |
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
- Use Inter for text and numbers, with tabular digits for amounts, PINs, bill numbers and reports.
- Use the web panel's Giani logo, navy and sky blue. Keep green, amber and red for status feedback.
- Header bar uses the brand gradient (`--hdr` to `--hdr-2`); surfaces are white on a very light cool-grey background.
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
Left sidebar + top bar layout, card-based dashboards, dense data tables with status chips, filter bars, slide-over or modal forms, approval banners. Use an 8px radius.

Use Giani ERP in the web header, sign-in screens and browser title. The shared Brand component uses a local copy of the [official Giani Ice Cream logo](https://gianiicecream.in/wp-content/uploads/2023/03/cropped-giani-logo-1-270x270.png) at `apps/web/public/giani.png`. Use navy `#15284C` and sky blue `#36B4E5` from the logo for branding. Preserve semantic error colours. Check logo loading, header fit on mobile and the active navigation contrast in both themes.

### HQ scrolling

The HQ viewport follows the active theme. Scroll the sidebar and main panel independently. When testing, scroll past both ends of each panel and verify the header stays at the top without a contrasting strip.

### HQ page transitions

Keep the session and navigation in the shared admin layout. TeamLoading renders the destination screen with inert controls while the route loads. Use the same layout for initial data loading. Render SkeletonRows in the actual table body with the visible columns so searches and filters keep their focus. The animation starts after 160 ms and respects reduced motion.

Compare heading, button, card, field, column and first-row bounding boxes before and after releasing a delayed API response at 1366px and 768px. Hide a column and search again to verify the loading rows follow the selection.

To check navigation, collapse the sidebar and switch from Users to Manage Roles, Edit, Back to Roles, New Role and Cancel. Use browser Back and confirm the same header and collapsed sidebar remain. With delayed responses, verify that role cards, rows and form placeholders match the theme.

### Record history and directory filters

Check that History slides in from the right as the backdrop fades in. With reduced motion enabled, both should appear immediately. Reopening the drawer should replay the entrance only once.

Reuse `HistoryDrawer` from `@gianis/ui-admin/history` for record timelines. Pass the entity label, record ID and name, a permission-checked API client loader and a close handler. Keep the title and Close action fixed while the timeline scrolls. Group changes by local date and show both old and new values when recorded. Show four fields initially. Contributors are counted by actor ID. Only expose reviewed display fields from audit records.

Reuse `Filters` and `Pagination` from `@gianis/ui-admin/directory-tools`. The first option in each field is its reset value. Keep selections in draft until Apply filters. Reset clears applied filters immediately. Preserve the search and active tab and return to page one. Export uses the applied filters.
