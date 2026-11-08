# Getting Started

This guide explains how to open the app, sign in, and confirm that the frontend can talk to the backend.

## Before You Start

Make sure the backend server is running at:

```text
http://localhost:5000
```

The frontend uses the backend for login, accounts, transactions, budgets, reports, and every other data-backed screen.

## Open The Frontend

During development, the frontend is normally started from the `frontend` folder:

```bash
npm run dev
```

If a production build is being previewed, open the URL provided by the person who started the frontend server.

## Sign In

1. Open the app in your browser.
2. Enter the configured admin username or email.
3. Enter the password.
4. Select `Sign in`.

There is no public signup flow in the current frontend. Access depends on the backend admin credentials.

## First Successful Login

After signing in, you should land on the Home dashboard. If your account has no data yet, some sections will show empty states. That is normal for a fresh setup.

## Confirm The App Is Connected

The app is connected correctly when:

- Dashboard stats load without an error.
- The navigation items open their pages.
- Creating or loading records shows success or normal empty states.

If data does not load, check [Common States and Errors](13-common-states-errors.md).

## Suggested First-Time Flow

For a clean setup, follow this order:

1. Create accounts.
2. Create categories.
3. Create a budget for the current month.
4. Add transactions.
5. Add loans, investments, goals, and recurring rules if needed.
6. Review Home and Reports.

The full walkthrough is in [Recommended First Setup](14-recommended-first-setup.md).

