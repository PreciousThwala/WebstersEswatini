# Websters Eswatini – Storefront (React + Node.js)

Responsive storefront and catalogue manager for Websters Eswatini. Built with React (Vite), Express and SQLite (requires Node.js 22.13 or newer).

## Run locally
```bash
npm run install:all
npm run dev        # client http://localhost:5173, API http://localhost:5000
npm.cmd test --prefix server
```

## Production
```bash
npm run build
npm start          # Express serves the built client + API on :5000
```

## Notes
- The unlisted staff login is at `http://localhost:5173/admn` during development (`/admin` is also supported). The local prototype password is `websters-local`; set `ADMIN_PASSWORD` before exposing the app or using production mode. Admin access is not linked from the public storefront and still requires a password.
- Product, author, database-driven category, inventory and reservation records are stored in `server/data/websters.sqlite`; uploaded cover artwork is stored in `server/uploads`.
- The catalogue seeds Books and Stationery with the requested category hierarchy on startup. Existing products are assigned to a neutral Unclassified Books/Stationery category rather than being guessed into a genre. Staff can assign a category while editing a product and manage categories under `/admin`; deactivating a category hides it and its products without deleting their records.
- The initial catalogue is seeded from `server/index.js` only when the database is empty. Added books, author links and updated covers persist across restarts.
- Contact and newsletter submissions are logged by the API. Reservations are stored in SQLite for staff follow-up; connect a payment provider and email service before launch if automated payment or customer notifications are required.
- Confirm branch contact details, product pricing, inventory and the development password with Websters before production.
- Reservation requests use a configurable commitment fee (`COMMITMENT_FEE_PERCENT`, default `20`) and expiry (`RESERVATION_HOLD_HOURS`, default `24`). Set these to the approved business policy before launch. Optional `PAYMENT_INSTRUCTIONS` can provide approved payment details; otherwise customers are directed to confirm them with their selected branch.
- Uploaded payment proofs are limited to PDF, PNG or JPEG files up to 4 MB and are stored under `server/private/payment-proofs`, outside the public uploads path. Staff must verify each payment against the actual payment record; a receipt upload never confirms payment. Restrict server filesystem access and set an approved retention policy before production.
- The staff reservation dashboard at `/admin` supports search, filtering, sorting, reservation/payment review, private proof downloads and an audit history. Customer status lookup requires the reservation reference and matching email address.
- Back controls use same-origin browser history when available and fall back to the relevant parent page on direct entry. The admin back control confirms before discarding unsaved product or category edits. The current frontend has a single admin dashboard rather than separate inventory, requisition or reporting routes; the shared control is ready to reuse if those pages are added.
- Staff maintain on-hand stock in product management. Stock is not reserved when a customer submits a request; approval requires verified payment and sufficient available stock. Approval reserves the requested quantity, while collection/delivery consumes it and cancellation/expiry releases it. Product stock cannot be reduced below its reserved quantity.
- Reservation statuses (Pending, Approved, Declined, Cancelled, Expired, Collected and Delivered) are tracked separately from payment statuses (Awaiting Payment, Proof Submitted, Verified and Rejected). Verified payment does not automatically approve a reservation. Verified-payment follow-up and customer notifications are currently handled by staff; configure an email/SMS service before promising automated notifications.
- The `/terms` and `/privacy` pages provide initial operational copy. Websters should review and approve the legal text, cancellation/refund policy, fee percentage, expiry window, payment instructions and receipt-retention schedule before launch.
- Reusable Precious status displays cover offline, server, maintenance, critical-error, warning and information states. API responses are classified by connectivity and HTTP status; technical request details are logged to the browser console while user-facing messages stay generic for server faults. Retry controls are offered for safe repeatable requests, and the local SVG fallback does not depend on network assets.
