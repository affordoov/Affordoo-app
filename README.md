# AfforDoo – Buy Smart (Version 1.0 starter)

A responsive React + Vite + Firebase project prepared for GitHub → Netlify deployment. Currency is INR (₹). Theme is deep navy + yellow + white. No shopping-cart logo/icon is used.

## Included
- Email/password Firebase sign-in and role lookup from `users/{uid}`.
- Role-aware navigation: Master/Admin can access Purchase, Income, Withdrawals, Reports and Monthly Closing; Staff can access Sales Billing and Stock; Settings is Master-only.
- Purchase entry: product/model, category, brand, supplier, quantity, unit cost, calculated total, Cash/Bank and remark. Existing product stock is increased; supplier is stored on the purchase record, not overwritten on the product.
- Sales entry: select product from stock, show available quantity, quantity validation, selling price, discount, customer details, Cash/Bank, remark; stock is reduced on sale.
- Products and stock listing, basic dashboard, income/withdrawal entries, basic reports counts and closing totals.
- Firestore rules starter and Netlify SPA redirect configuration.

## Required Firebase setup
1. In Firebase Console, enable **Authentication → Sign-in method → Email/Password**.
2. Create Firestore Database.
3. Add the four user documents under `users`, using the Firebase Authentication UID as each document ID. Required fields: `name` (string), `role` (`master`, `admin`, or `staff`), `active` (boolean true).
4. Create `.env` by copying `.env.example` and paste the Web App configuration from Firebase Project Settings → General → Your apps.
5. Review `firestore.rules` and publish in Firestore → Rules.
6. Run locally: `npm install` then `npm run dev`.

## GitHub → Netlify
1. Upload the project contents to a new GitHub repository (do not upload `node_modules`).
2. In Netlify, import the GitHub repository.
3. Build command: `npm run build`; publish directory: `dist`.
4. Add all six `VITE_FIREBASE_*` environment variables in Netlify Site configuration → Environment variables.
5. Deploy.

## Important implementation notes
- Firebase project configuration is intentionally not embedded in this ZIP. Add your own `.env` locally and Netlify environment variables in the dashboard.
- Do not share passwords, API keys or service-account private keys in chat or GitHub.
- This is the first deployable foundation, not a fully audited production accounting/POS system. Monthly closing currently displays live aggregate totals; final month-locking, equal partner profit allocation/reinvestment ledger, invoice print/WhatsApp, Excel exports, edit history, supplier ledger, damaged/returned stock workflows, and atomic Firestore transactions still require implementation and testing before live business use.
- Firestore rules are a starting point. Have them reviewed and test them with Firebase Rules Playground before using real business data. For strong accounting integrity, sales stock decrement and sales record creation should be performed atomically (transaction/Cloud Function) before production.
