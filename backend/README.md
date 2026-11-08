# Personal Finance API

Lightweight private personal finance backend built with Node.js, Express, and the official MongoDB driver. Authentication supports multiple configured users, with each user getting a separate finance space.

## Setup

1. Install dependencies:

```bash
npm ci
```

2. Generate one password hash per user:

```bash
npm run setup -- "admin-password"
npm run setup -- "personal-password"
```

3. Copy `.env.sample` to `.env` and fill:

```bash
MONGODB_URI=mongodb://localhost:27017
DB_NAME=personal_finance
JWT_SECRET=<32+ character secret>
AUTH_USERS_JSON=[{"id":"admin","username":"admin","passwordHash":"<admin_hash>","name":"Admin"},{"id":"personal","username":"personal","passwordHash":"<personal_hash>","name":"Personal"}]
```

There is no public registration endpoint. To add or remove users, edit `AUTH_USERS_JSON` and restart the backend.

Each configured user must have:

| Field | Purpose |
|---|---|
| `id` | Stable internal user ID. This separates accounts, budgets, transactions, reports, and all finance data. Use letters, numbers, `_`, or `-`. |
| `username` | Login username entered on the frontend. |
| `passwordHash` | Output from `npm run setup -- "password"`. Never store plaintext passwords. |
| `name` | Optional display name. |

Backward-compatible fallback still exists: if `AUTH_USERS_JSON` is empty, the backend can use `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` for one admin user with ID `admin`.

4. Start the API:

```bash
npm run dev
```

Base URL: `/api/v1`

Health endpoints stay public. Login stays public. All financial, reporting, export, and system endpoints require `Authorization: Bearer <token>`.

## Standard Response

```json
{
  "success": true,
  "message": "Resource fetched successfully",
  "data": []
}
```

Paginated endpoints include:

```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Endpoint Inventory

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/health` | No | Liveness check |
| GET | `/health/ready` | No | MongoDB readiness check |
| POST | `/api/v1/auth/login` | No | Login with configured user credentials |
| POST | `/api/v1/auth/logout` | Yes | Revoke the current user's active token version |
| GET | `/api/v1/auth/me` | Yes | Current authenticated user profile |
| GET | `/api/v1/dashboard/overview` | Yes | Monthly financial overview |
| GET | `/api/v1/dashboard/cash-flow` | Yes | Cash flow summary |
| GET | `/api/v1/dashboard/budget-summary` | Yes | Budget utilization summary |
| GET | `/api/v1/dashboard/income-expense` | Yes | Income vs expense trend |
| GET | `/api/v1/dashboard/category-breakdown` | Yes | Category-wise spending |
| GET | `/api/v1/dashboard/net-worth` | Yes | Net worth summary |
| GET | `/api/v1/dashboard/financial-health` | Yes | Warnings and health metrics |
| GET/POST | `/api/v1/accounts` | Yes | List or create accounts |
| GET/PATCH/DELETE | `/api/v1/accounts/:id` | Yes | Read, update, or archive account |
| GET | `/api/v1/accounts/:id/transactions` | Yes | Account transactions |
| GET/POST | `/api/v1/categories` | Yes | List or create dynamic categories |
| GET | `/api/v1/categories/tree` | Yes | Parent/child category tree |
| GET/PATCH/DELETE | `/api/v1/categories/:id` | Yes | Read, update, or archive category |
| GET/POST | `/api/v1/transactions` | Yes | List or create transactions |
| GET | `/api/v1/transactions/summary` | Yes | Transaction totals by type |
| POST | `/api/v1/transactions/bulk` | Yes | Create multiple transactions |
| GET/PATCH/DELETE | `/api/v1/transactions/:id` | Yes | Read, update, or soft-delete transaction |
| GET/POST | `/api/v1/budgets` | Yes | List or create monthly budgets |
| GET/PATCH/DELETE | `/api/v1/budgets/:id` | Yes | Read, update, or delete open budget |
| GET | `/api/v1/budgets/:id/performance` | Yes | Budget allocation performance |
| POST/PATCH/DELETE | `/api/v1/budgets/:id/allocations...` | Yes | Manage budget allocations |
| POST | `/api/v1/budgets/:id/close` | Yes | Close budget and create snapshot |
| GET | `/api/v1/budgets/:id/forecast` | Yes | Deterministic budget estimate |
| GET/POST | `/api/v1/budget-templates` | Yes | List or create reusable templates |
| GET/PATCH/DELETE | `/api/v1/budget-templates/:id` | Yes | Manage template |
| POST | `/api/v1/budget-templates/:id/apply` | Yes | Create a budget from template |
| GET/POST | `/api/v1/loans` | Yes | List or create loans |
| GET/PATCH/DELETE | `/api/v1/loans/:id` | Yes | Read, update, or archive loan |
| GET/POST | `/api/v1/loans/:id/transactions` | Yes | Loan ledger entries |
| GET | `/api/v1/loans/:id/summary` | Yes | Principal/interest summary |
| GET | `/api/v1/loans/:id/amortization` | Yes | Estimated amortization schedule |
| GET/POST | `/api/v1/investments` | Yes | List or create investments |
| GET | `/api/v1/investments/summary` | Yes | Portfolio summary |
| GET/PATCH/DELETE | `/api/v1/investments/:id` | Yes | Manage investment |
| GET/POST | `/api/v1/investments/:id/transactions` | Yes | Investment activity |
| GET/POST | `/api/v1/goals` | Yes | List or create financial goals |
| GET/PATCH/DELETE | `/api/v1/goals/:id` | Yes | Manage financial goal |
| POST | `/api/v1/goals/:id/contributions` | Yes | Record contribution or withdrawal |
| GET | `/api/v1/goals/:id/progress` | Yes | Goal progress and history |
| GET/POST | `/api/v1/recurring` | Yes | List or create recurring rules |
| PATCH/DELETE | `/api/v1/recurring/:id` | Yes | Update or archive recurring rule |
| POST | `/api/v1/recurring/:id/execute` | Yes | Execute recurring transaction |
| GET | `/api/v1/reports/daily` | Yes | Daily report |
| GET | `/api/v1/reports/monthly` | Yes | Monthly report |
| GET | `/api/v1/reports/yearly` | Yes | Yearly report |
| GET | `/api/v1/reports/category` | Yes | Category report |
| GET | `/api/v1/reports/cash-flow` | Yes | Cash flow report |
| GET | `/api/v1/reports/loan` | Yes | Loan report |
| GET | `/api/v1/reports/investments` | Yes | Investments report |
| GET | `/api/v1/reports/net-worth` | Yes | Net worth report |
| GET | `/api/v1/reports/history` | Yes | Closed-month snapshots |
| GET | `/api/v1/exports/transactions` | Yes | Excel-compatible CSV export |
| GET | `/api/v1/exports/budgets` | Yes | Budget CSV export |
| GET | `/api/v1/exports/monthly-report` | Yes | Monthly CSV report |
| GET | `/api/v1/exports/yearly-report` | Yes | Yearly CSV report |
| GET | `/api/v1/system/status` | Yes | Process/cache/rate-limit status |
| GET/DELETE | `/api/v1/system/cache` | Yes | Inspect or clear in-memory cache |
| GET | `/api/v1/system/audit-logs` | Yes | Paginated audit logs |

## Common Query Parameters

List and report endpoints support relevant combinations of:

```text
page, limit, sortBy, sortOrder, search, type, categoryId, accountId, from, to, month, year, status
```

Money is accepted in rupees in API requests and stored internally as integer paise.
