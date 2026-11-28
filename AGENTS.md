# AGENTS.md

## Stack

- Node.js and Express 4 server (`server.js`)
- Vanilla HTML/CSS/JavaScript browser UI (`public/`)
- JSON-file persistence in `data/db.json` through `lib/store.js`
- No external test framework; use Node's built-in `node:test`

## Short module map

- `server.js`: Express setup, static UI, API router mounting, printable invoice page
- `routes/products.js`: product catalog and active coupon listing
- `routes/orders.js`: order listing/detail, order creation, cancellation
- `routes/customers.js`: Khata customer listing and settlements
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, admin export
- `lib/invoice.js`: printable invoice figures and HTML rendering
- `lib/pricing.js`: checkout subtotal, coupon discount, GST, and totals
- `lib/tax.js`: HSN GST slab resolution and CGST/SGST split
- `lib/coupons.js`: coupon normalization, validation, and discount calculation
- `lib/inventory.js`: sellable stock checks and stock mutation helpers
- `lib/orders.js`: order creation/query/cancellation/filtering logic
- `lib/ledger.js`: Khata balances, charges, reversals, settlements
- `lib/reports.js`: dashboard aggregates and invoice-vs-ledger reconciliation
- `lib/store.js`: reads/writes `data/db.json`
- `lib/dates.js`: DD/MM/YYYY date helpers
- `config.js`: port, shop metadata, tax slabs, inventory defaults, coupons

## Commands

```sh
npm install
npm start
node --test
```

The app runs at `http://localhost:3000` by default.

## Rules

- Write characterization tests before changing behaviour.
- Change only the module(s) the active ticket is about.
- Tests must use in-memory data and never touch `data/db.json`.
- Add no dependencies.
- Do not commit `package-lock.json`.
- Do not commit changes to `data/db.json` produced by manually using the app.
