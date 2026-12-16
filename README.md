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

## Return and price-control workflows (updated)

- **Customer Return:** choose the original sales invoice and product. The app checks the original invoice's unreturned quantity. The refund is calculated from the original unit price and allocated invoice discount. The customer balance ledger is reduced by the refund amount.
- **Return destination:** choose **Return Stock In** to hold returned items separately from available stock, or **Available Stock** only when the returned item is resellable.
- **Supplier Return Out:** quantity is deducted only from `products.returnStock`; available stock is not changed. The original purchase cost is recorded as a pending supplier receivable.
- **Supplier refund:** record the actual amount received and choose Cash or Bank. Only this receipt creates a `SUPPLIER_REFUND` income/fund entry. Partial refunds are supported and cannot exceed the pending receivable.
- **Sale price guard:** unit selling price and effective unit price after discount must both be at least the current product cost price. The same check is repeated inside the Firestore transaction.

The updated Firestore rules include `supplierReceivables`, `supplierRefunds`, and `customerBalances`. Publish the included `firestore.rules` to Firebase before using these new workflows. Existing product documents without `returnStock` are treated as zero until a return is recorded. The ZIP does not include Firebase credentials; configure `.env` as described above.


## Return workflow validation update (16 Dec 2026)
- Customer returns now update the original sales invoice's `returnedQuantity` and `returnedAmount` fields atomically. Remaining return quantity is calculated from the invoice counters, avoiding unsupported Firestore transaction queries and preventing concurrent over-returns.
- New sales initialize `returnedQuantity` and `returnedAmount` to zero. Older sales without these fields are treated as having no previous returns.
- Customer return value is calculated proportionally from the original invoice net total after discount. Partial returns use the remaining invoice value, and the final return receives only the exact remaining amount. Sale transactions add the billed amount to the customer ledger; returns reduce that same ledger. This ledger is cumulative billed value less returns, not an unpaid-debt balance or payment-reconciliation module.
- Return Stock In remains separate from available stock; only the explicit Available Stock disposition increases available quantity.
- Supplier Return Out decreases Return Stock and creates a pending supplier receivable. Supplier refunds are recorded against that receivable and create an income/fund entry only when received.
- Selling price and effective unit price after discount are checked against the current product cost both before and inside the sale transaction.

Build note: source syntax was checked using the TypeScript JSX transpiler. Dependencies are not installed in this environment, so a Vite production build and live Firebase transaction test were not performed.

## Accounting corrections in this source revision
- Cash/Bank sales are recorded as fully paid; they do not create an outstanding customer receivable. The customer balance record remains at its prior net balance and stores the last sale amount/payment mode. A customer return posts the invoice-linked refund as a customer credit (negative balance) for follow-up/refund handling.
- Supplier refunds are no longer written to ordinary `incomes`, so they do not inflate operating income or profit. Each receipt is stored in `fundTransactions` with its Cash/Bank payment channel and appears in transaction reports.
- Sales reports and monthly closing calculations deduct invoice-linked returned amounts and returned quantities when calculating net revenue and COGS.
- Publish the included Firestore rules before use. A real Firebase integration test and production build still require the owner's Firebase configuration and dependency installation.

## Known scope limits
- This source records supplier refund receipts in a Cash/Bank transaction ledger; it does not yet provide a reconciled live Cash and Bank balance dashboard.
- Monthly closing locks a monthly summary. The optional 50:50 partner distribution and retained-profit investment posting are not implemented in this source revision.
- Supplier return valuation uses the product's current stored purchase cost, not a per-purchase batch/lot cost. If the same SKU is purchased at different costs, reconcile supplier return values against the original purchase invoice.

## Cash/Bank-only sales and customer refunds

Credit Sale is not supported. Each sale records a `SALE_RECEIPT` fund transaction as Cash or Bank inflow. A customer return is linked to its original sales invoice, limited to the unreturned invoice quantity/value, and records a `CUSTOMER_REFUND_PAID` fund transaction as an outflow using the same Cash/Bank method as the original invoice. Customer returns do not create or adjust a customer credit-balance ledger. Supplier refunds remain Cash/Bank inflows only when the refund is actually received.

Publish the included `firestore.rules` after reviewing it for your Firebase project. The rules allow staff to create only Cash/Bank sale receipt fund transactions; admin-only refund and supplier-fund actions remain restricted.
