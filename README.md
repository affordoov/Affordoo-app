# AfforDoo – Buy Smart

React + Vite + Firebase Firestore retail management app. Currency: INR (₹). Theme: yellow, deep navy, white and light grey.

## Included modules
- Firebase Email/Password login and role-based navigation (`master`, `admin`, `staff`).
- AfforDoo dashboard model based on the approved mobile reference.
- Purchase entry with product upsert and atomic stock-in transaction.
- Sales billing with stock validation, atomic stock-out transaction, sale-time purchase-cost snapshot, invoice print preview and WhatsApp customer message.
- Product list and stock views: Available Stock, Sold Items, Unsold Items, Purchase History, Sales History, Return Stock In and Return Stock Out. No Damaged Stock module.
- Income, expense entry (Admin/Master Admin can add and edit expenses), and business withdrawal entries.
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
- **Supplier refund:** record the actual amount received and choose Cash or Bank. Only this receipt creates a `SUPPLIER_REFUND` income/fund entry. Partial refunds are supported and cannot exceed the pending receivable.
- **Sale price guard:** unit selling price and effective unit price after discount must both be at least the current product cost price. The same check is repeated inside the Firestore transaction.

The updated Firestore rules support Customer Returns and Cash/Bank refund transactions. Publish the included `firestore.rules` to Firebase before using the updated workflows. Existing product documents without `returnStock` are treated as zero until a return is recorded. The ZIP does not include Firebase credentials; configure `.env` as described above.


## Return workflow validation update (16 Dec 2026)
- Customer returns now update the original sales invoice's `returnedQuantity` and `returnedAmount` fields atomically. Remaining return quantity is calculated from the invoice counters, avoiding unsupported Firestore transaction queries and preventing concurrent over-returns.
- New sales initialize `returnedQuantity` and `returnedAmount` to zero. Older sales without these fields are treated as having no previous returns.
- Customer return value is calculated proportionally from the original invoice net total after discount. Partial returns use the remaining invoice value, and the final return receives only the exact remaining amount. Sale transactions add the billed amount to the customer ledger; returns reduce that same ledger. This ledger is cumulative billed value less returns, not an unpaid-debt balance or payment-reconciliation module.
- Return Stock In remains separate from available stock; only the explicit Available Stock disposition increases available quantity.
- Supplier Return Out and Supplier Receivable workflows are not included. Customer Return remains available.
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

## Direct password management (inside Settings)

The Settings page includes **Change Password** for all roles. The role permissions are enforced again on the server:
- `master`: change own password and any active Admin/Staff account.
- `admin`: change own password and active Staff accounts only.
- `staff`: change own password only.

Password updates use Firebase Callable Cloud Functions (`listManagedAccounts` and `setAccountPassword`); passwords are never written to Firestore. Deploy the functions from the project root with:

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

The Firebase project must have Email/Password Authentication enabled, and each account must have an active `users/{uid}` profile with `role` set to `master`, `admin`, or `staff`. Deploy using a Firebase project with Cloud Functions billing enabled. The Settings password controls will report an error until the functions are deployed.


## Expense management update (16 Dec 2026)
- Added an Expenses navigation page for Admin and Master Admin.
- Expense fields: date, category, description, amount, Cash/Bank payment type and remark.
- Admin and Master Admin can add new expense records and edit existing expense records.
- Expense records are included in the existing date-filtered reports and monthly closing expense calculation.
- No Delete Data option has been added.

## Existing test data cleanup status
The owner's live Firebase Purchase and Sales test records have **not** been deleted by preparing this ZIP. This environment does not have access to the owner's Firebase project credentials. Delete only the test documents in the `purchases` and `sales` Firestore collections from the intended Firebase project after taking a backup; do not delete `users` or other collections. Related stock quantities and stock movement history may still reflect those transactions and need a separate review before live use.

## Update: Bill Cancellation and Toast Messages (16 Dec 2026)
- Sales Billing now includes Sales Bill History with an Admin/Master Admin-only Cancel Bill action.
- Cancellation requires browser confirmation, marks the sale as cancelled (keeps the invoice for audit), restores product stock, reduces sold quantity, and creates a Cash/Bank reversal outflow in the same Firestore transaction.
- Bills with an existing customer return cannot be cancelled; process the return through the Customer Return workflow.
- Cancelled bills are excluded from Dashboard Total Sales, Reports profit calculations, and Monthly Closing calculations.
- Success and error notifications display at the top-right and automatically dismiss after 3 seconds.
- Firestore live behavior still requires deployment/testing against the user's Firebase project. Production build could not be completed in this environment because npm install timed out.


## Return Stock Out workflow (updated 16 Dec 2026)

In Stock Management, choose **Return Stock Out** as the return workflow, select the product, enter a quantity no greater than the current Return Stock In balance, provide the supplier/vendor and a reason, then save. The app decreases `products.returnStock`, creates a `returns` record with type `Return Stock Out`, and records a `RETURN_STOCK_OUT` stock movement atomically. This records the physical return to the supplier; it does not assume or create a supplier refund/payment because the app has no confirmed supplier-refund amount or payment-method input.

## Verification status

The source JSX was transpiled for syntax validation after the latest update. A full Vite production build and Firebase live tests still require dependency installation and the user's Firebase project configuration/credentials. Deploy `firestore.rules` and the callable Cloud Functions from the configured Firebase project before using password administration in production.


## Final source review updates (16 Dec 2026)
- Staff product updates are constrained to a matching stock decrease and sold-quantity increase; staff sales require a matching product stock update and Cash/Bank sale receipt in the same transaction.
- Master Admin password management is limited to the Master Admin's own password plus active Admin/Staff accounts; Admin remains limited to own password and Staff accounts; Staff can change own password only.
- Income and Withdrawal entries now also create matching Cash/Bank fund ledger transactions atomically.
- Customer returns placed into Available Stock reduce COGS; returns placed into Return Stock In remain non-resellable and do not reverse COGS.
- Date defaults use the device's local calendar date rather than UTC, avoiding date shifts for users in UAE time zones.

## Remaining deployment checks
This source archive has not been production-build tested in this environment: `npm install` timed out, so Vite dependencies were not installed. Firebase Rules have been edited but not deployed or validated by the Firebase Rules simulator, and callable Cloud Functions have not been deployed. Live Firebase behavior, including role-based access, password updates, ledger transactions, returns, and monthly closing, must be tested in the owner's Firebase project before production use. The ZIP contains `.env.example` placeholders only; it does not contain private Firebase credentials or live database data.

## Username sign-in and account username management

Users sign in with their assigned username and password. Firebase Authentication continues to use the account email internally; the `resolveUsername` callable resolves a username to that account's email before the normal Firebase password sign-in. Do not store passwords in Firestore. Deploy the updated Cloud Functions before using username sign-in. An Admin or Master Admin must assign a unique username to each active account from Settings → Username Management. Usernames are 3–24 characters and may contain letters, numbers, dots, underscores, and hyphens.

The updated `listManagedAccounts`, `resolveUsername`, and `setAccountUsername` callable functions require deploying the `functions` directory. Purchase and sales Cancel/Delete actions are Master Admin only. Delete is a reversible-ledger-preserving soft delete: it marks the source transaction and creates matching stock and Cash/Bank reversal entries rather than physically erasing financial history. Purchase reversal is blocked if the purchased quantity is no longer in available stock; sales reversal is blocked if the invoice has customer returns.
