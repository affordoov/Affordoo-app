# AfforDoo – Buy Smart

React + Vite + Firebase Firestore retail management app. Currency: INR (₹). Theme: yellow, deep navy, white and light grey.

## Included modules
- Firebase Email/Password login and role-based navigation (`master`, `admin`, `staff`).
- AfforDoo dashboard model based on the approved mobile reference.
- Purchase entry with product upsert and atomic stock-in transaction.
- Sales billing with stock validation, atomic stock-out transaction, sale-time purchase-cost snapshot, invoice print preview and WhatsApp customer message.
- Product list and stock views: Available Stock, Sold Items, Unsold Items, Purchase History, Sales History, Return Stock In and Return Stock Out. No Damaged Stock module.
- Income and business withdrawal entries.
- Date-range reports, P&L summary and Excel export (`Summary` + `Transactions` sheets).
- Monthly closing summary with duplicate-close prevention and month lock. This does not distribute or retain profit.
- Firestore rules for role-based access and stock / ledger collections.

## Explicitly deferred
- 50:50 Partner Profit Sharing.
- Profit Retention / Investment Ledger.

## Setup
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and enter Firebase Web App configuration values.
4. In Firebase Console, enable Authentication → Email/Password and create a Firestore database.
5. Deploy `firestore.rules` to the Firebase project.
6. Create users in Firebase Authentication, then create `users/{uid}` in Firestore with fields such as `{ name: "Master Admin", role: "master", active: true }`. Use `role: "admin"` or `role: "staff"` for other users.
7. Run `npm run dev` or `npm run build`. Netlify publish directory: `dist`.

## Important deployment / accounting notes
- Firebase credentials, a live Firebase project, live user accounts and Netlify secrets are not included. Configure the six `VITE_FIREBASE_*` environment variables locally and in Netlify.
- Sales and purchase stock changes use Firestore transactions. Review and test the Firestore rules with the actual Firebase project and roles before production.
- P&L uses `costAtSale` snapshots for sales created by this version. Historical sales without that field require migration to calculate historical COGS accurately.
- Monthly closing records are locked in the app UI and duplicate closing is blocked. Back up Firestore before first production use.
- Invoice print preview uses the browser print dialog; it is not a tax invoice or GST/VAT-compliant invoice. WhatsApp opens a `wa.me` chat and requires a valid international-format number; it is not a WhatsApp Business API integration.
- Transaction edit screens with before/after snapshots are not implemented in this build. The audit collection is scaffolding only; transaction deletion is unavailable.
- The build must be run in an environment with npm registry access. Firebase rules and live role permissions must be tested before business use.

## Scope of this delivery (2026-12-16)

Implemented in this delivery:
- Dashboard Purchase, Sales and Return totals now follow the selected month. Current stock remains the live stock balance.
- New Purchase, Sales, Income, Withdrawal and Return entries are blocked in the app when their transaction month is closed.
- Firestore create rules also reject dated transaction documents for a closed month. Since purchase/sale/return stock changes are performed in the same Firestore transaction as their dated record, a rejected record causes that atomic transaction to fail.
- P&L is calculated from sales revenue less sale-time COGS and sales expenses, plus other income, less recorded operating expenses. Purchases are inventory acquisition and are not subtracted again as an expense; withdrawals are cash movements, not operating expenses.

Intentionally not included / not verified:
- Transaction edit screens and before/after Edit History are deferred; the existing audit collection is not represented as a completed feature.
- Live Firebase role testing is not possible without access to the user's actual Firebase project and test accounts. The supplied Firestore rules are a static ruleset for deployment and must be tested in Firebase Emulator / Rules Playground before production use.
- Production build could not be run in this environment because npm dependencies are not cached and npm registry access failed (DNS / network). Run `npm install` and `npm run build` on a machine with registry access before deployment.
- The invoice is a browser print preview, not a tax-compliant invoice. WhatsApp opens a wa.me link, not a Business API integration.

## Deferred by request
- 50:50 Partner Profit Sharing.
- Profit Retention / Investment Ledger.
- Transaction editing and Edit History.
