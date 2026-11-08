# Personal Finance API Reference

Base API URL: `/api/v1`

Health endpoints are public. `POST /api/v1/auth/login` is public. Every other `/api/v1` endpoint requires:

```http
Authorization: Bearer <token>
```

## Health

### GET `/health`

Purpose: Server liveness check.

Example response:

```json
{
  "success": true,
  "status": "ok",
  "uptimeSeconds": 45
}
```

### GET `/health/ready`

Purpose: MongoDB readiness check.

## Authentication

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/v1/auth/login` | No | Login with configured user credentials |
| POST | `/api/v1/auth/logout` | Yes | Revoke active token version for the current user |
| GET | `/api/v1/auth/me` | Yes | Get current authenticated user |

## Dashboard

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/dashboard/overview` | Yes | Monthly financial overview |
| GET | `/api/v1/dashboard/cash-flow` | Yes | Cash flow summary |
| GET | `/api/v1/dashboard/budget-summary` | Yes | Budget summary for month/year |
| GET | `/api/v1/dashboard/income-expense` | Yes | Income vs expense trend |
| GET | `/api/v1/dashboard/category-breakdown` | Yes | Category-wise spending |
| GET | `/api/v1/dashboard/net-worth` | Yes | Net worth summary |
| GET | `/api/v1/dashboard/financial-health` | Yes | Financial warnings and health metrics |

## Accounts

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/accounts` | Yes | List accounts |
| POST | `/api/v1/accounts` | Yes | Create account |
| GET | `/api/v1/accounts/:id/transactions` | Yes | List account transactions |
| GET | `/api/v1/accounts/:id` | Yes | Get account by ID |
| PATCH | `/api/v1/accounts/:id` | Yes | Update account |
| DELETE | `/api/v1/accounts/:id` | Yes | Archive account |

## Categories

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/categories/tree` | Yes | Get category tree |
| GET | `/api/v1/categories` | Yes | List categories |
| POST | `/api/v1/categories` | Yes | Create category |
| GET | `/api/v1/categories/:id` | Yes | Get category by ID |
| PATCH | `/api/v1/categories/:id` | Yes | Update category |
| DELETE | `/api/v1/categories/:id` | Yes | Archive category |

## Transactions

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/transactions/summary` | Yes | Transaction totals by type |
| POST | `/api/v1/transactions/bulk` | Yes | Create multiple transactions |
| GET | `/api/v1/transactions` | Yes | List transactions |
| POST | `/api/v1/transactions` | Yes | Create transaction |
| GET | `/api/v1/transactions/:id` | Yes | Get transaction by ID |
| PATCH | `/api/v1/transactions/:id` | Yes | Update transaction metadata |
| DELETE | `/api/v1/transactions/:id` | Yes | Soft-delete transaction |

## Budgets

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/budgets` | Yes | List budgets |
| POST | `/api/v1/budgets` | Yes | Create monthly budget |
| POST | `/api/v1/budgets/reset-month` | Yes | Reset one month by soft-deleting its transactions while preserving categories and budgets |
| POST | `/api/v1/budgets/carry-forward` | Yes | Apply previous-month positive or negative rollover to the next budget |
| GET | `/api/v1/budgets/:id/performance` | Yes | Budget performance and allocations |
| POST | `/api/v1/budgets/:id/allocations` | Yes | Add budget allocation |
| PATCH | `/api/v1/budgets/:id/allocations/:allocationId` | Yes | Update budget allocation |
| DELETE | `/api/v1/budgets/:id/allocations/:allocationId` | Yes | Remove budget allocation |
| POST | `/api/v1/budgets/:id/close` | Yes | Close budget and create snapshot |
| GET | `/api/v1/budgets/:id/forecast` | Yes | Budget forecast |
| GET | `/api/v1/budgets/:id` | Yes | Get budget by ID |
| PATCH | `/api/v1/budgets/:id` | Yes | Update open budget |
| DELETE | `/api/v1/budgets/:id` | Yes | Delete open budget |

### POST `/api/v1/budgets/reset-month`

Soft-deletes all active transactions in the selected budget month, reverses their account balance effects, clears that month's closed snapshot, and keeps categories and budget documents.

Preview only:

```json
{
  "month": 11,
  "year": 2026,
  "dryRun": true
}
```

Apply reset:

```json
{
  "month": 11,
  "year": 2026,
  "confirm": true,
  "reopenBudget": false
}
```

If `month` and `year` are omitted, the server uses the current UTC month. Use explicit values from the UI when possible.

### POST `/api/v1/budgets/carry-forward`

Copies each matching category's leftover amount from a source budget into the target budget allocation's `rolledOverAmount`.

```json
{
  "fromMonth": 10,
  "fromYear": 2026,
  "toMonth": 11,
  "toYear": 2026,
  "mode": "configured",
  "dryRun": false
}
```

Modes:

```text
configured = use each source allocation's rolloverMode
positive   = carry only unused positive amount
full       = carry unused positive amount or overspent negative amount
none       = set matching target rollover amounts to 0
```

If `toMonth` and `toYear` are omitted, the target defaults to the month after `fromMonth/fromYear`.

## Budget Templates

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/budget-templates` | Yes | List budget templates |
| POST | `/api/v1/budget-templates` | Yes | Create budget template |
| POST | `/api/v1/budget-templates/:id/apply` | Yes | Apply template to a new month |
| GET | `/api/v1/budget-templates/:id` | Yes | Get template by ID |
| PATCH | `/api/v1/budget-templates/:id` | Yes | Update template |
| DELETE | `/api/v1/budget-templates/:id` | Yes | Delete template |

## Loans

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/loans` | Yes | List loans |
| POST | `/api/v1/loans` | Yes | Create loan |
| GET | `/api/v1/loans/:id/transactions` | Yes | List loan transactions |
| POST | `/api/v1/loans/:id/transactions` | Yes | Create loan transaction |
| GET | `/api/v1/loans/:id/summary` | Yes | Loan principal/interest summary |
| GET | `/api/v1/loans/:id/amortization` | Yes | Estimated amortization schedule |
| GET | `/api/v1/loans/:id` | Yes | Get loan by ID |
| PATCH | `/api/v1/loans/:id` | Yes | Update loan |
| DELETE | `/api/v1/loans/:id` | Yes | Archive loan |

## Investments

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/investments/summary` | Yes | Investment portfolio summary |
| GET | `/api/v1/investments` | Yes | List investments |
| POST | `/api/v1/investments` | Yes | Create investment |
| GET | `/api/v1/investments/:id/transactions` | Yes | List investment transactions |
| POST | `/api/v1/investments/:id/transactions` | Yes | Create investment transaction |
| GET | `/api/v1/investments/:id` | Yes | Get investment by ID |
| PATCH | `/api/v1/investments/:id` | Yes | Update investment |
| DELETE | `/api/v1/investments/:id` | Yes | Archive investment |

## Financial Goals

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/goals` | Yes | List financial goals |
| POST | `/api/v1/goals` | Yes | Create financial goal |
| POST | `/api/v1/goals/:id/contributions` | Yes | Record goal contribution or withdrawal |
| GET | `/api/v1/goals/:id/progress` | Yes | Goal progress and history |
| GET | `/api/v1/goals/:id` | Yes | Get goal by ID |
| PATCH | `/api/v1/goals/:id` | Yes | Update goal |
| DELETE | `/api/v1/goals/:id` | Yes | Cancel goal |

## Recurring Rules

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/recurring` | Yes | List recurring rules |
| POST | `/api/v1/recurring` | Yes | Create recurring rule |
| PATCH | `/api/v1/recurring/:id` | Yes | Update recurring rule |
| DELETE | `/api/v1/recurring/:id` | Yes | Archive recurring rule |
| POST | `/api/v1/recurring/:id/execute` | Yes | Execute recurring transaction rule |

## Reports

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/reports/daily` | Yes | Daily report |
| GET | `/api/v1/reports/monthly` | Yes | Monthly report |
| GET | `/api/v1/reports/yearly` | Yes | Yearly report |
| GET | `/api/v1/reports/category` | Yes | Category report |
| GET | `/api/v1/reports/cash-flow` | Yes | Cash flow report |
| GET | `/api/v1/reports/loan` | Yes | Loan report |
| GET | `/api/v1/reports/investments` | Yes | Investment report |
| GET | `/api/v1/reports/net-worth` | Yes | Net worth report |
| GET | `/api/v1/reports/history` | Yes | Closed-month snapshot history |

## Exports

These endpoints return Excel-compatible CSV files.

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/exports/transactions` | Yes | Export transactions CSV |
| GET | `/api/v1/exports/budgets` | Yes | Export budgets CSV |
| GET | `/api/v1/exports/monthly-report` | Yes | Export monthly report CSV |
| GET | `/api/v1/exports/yearly-report` | Yes | Export yearly report CSV |

## System

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/v1/system/status` | Yes | Process, cache, and rate-limit status |
| GET | `/api/v1/system/cache` | Yes | Cache stats |
| DELETE | `/api/v1/system/cache` | Yes | Clear in-memory cache |
| GET | `/api/v1/system/audit-logs` | Yes | List audit logs |

## Common Query Parameters

Supported where relevant:

```text
page, limit, sortBy, sortOrder, search, type, categoryId, accountId, from, to, month, year, status
```

## Standard JSON Response

Most JSON endpoints return:

```json
{
  "success": true,
  "message": "Resource fetched successfully",
  "data": {}
}
```

Paginated endpoints also include:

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
