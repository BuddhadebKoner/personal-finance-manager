# Personal Finance Manager — API Integration & Frontend Data Architecture

## 1. Architecture Overview

### Technology

- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Native Fetch API
- Node.js + Express REST API
- MongoDB

### Architecture flow

```text
React Pages
    |
Feature Components
    |
Feature Hooks
    |
TanStack Query
    |
Feature API Services
    |
Shared API Client
    |
Express REST API
    |
Controllers
    |
Services
    |
MongoDB
```

### Core principles

1. Keep backend communication separate from UI components.
2. Use a single shared API client.
3. Use one singleton QueryClient instance.
4. Use TanStack Query for all server-state management.
5. Keep API services feature-specific.
6. Keep query keys centralized and consistent.
7. Invalidate only the queries affected by mutations.
8. Never duplicate backend financial calculations in the frontend.
9. Do not mix API logic, business logic, and presentation logic.
10. Design API contracts so backend changes do not require rewriting UI components.

---

# 2. Complete REST API Inventory

Base URL:

```text
/api/v1
```

All protected endpoints require authentication.

## A. Health APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health |
| GET | `/health/ready` | Database readiness |

## B. Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Current user |
| PATCH | `/auth/password` | Change password |

## C. Dashboard APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/dashboard/overview` | Main financial summary |
| GET | `/dashboard/cash-flow` | Income and expense flow |
| GET | `/dashboard/budget-summary` | Budget overview |
| GET | `/dashboard/income-expense` | Income vs expense |
| GET | `/dashboard/category-breakdown` | Category spending |
| GET | `/dashboard/net-worth` | Assets minus liabilities |
| GET | `/dashboard/financial-health` | Financial health indicators |

## D. Transactions APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/transactions` | List transactions |
| GET | `/transactions/:id` | Transaction details |
| POST | `/transactions` | Create transaction |
| PATCH | `/transactions/:id` | Update transaction |
| DELETE | `/transactions/:id` | Delete transaction |
| GET | `/transactions/summary` | Transaction summary |
| POST | `/transactions/bulk` | Bulk transaction creation |

Supported transaction types:

- Income
- Expense
- Transfer
- Loan payment
- Savings contribution
- Investment transaction

The backend must define how each type affects account balances, budgets, income, expenses, and liabilities.

## E. Categories APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/categories` | List categories |
| GET | `/categories/tree` | Category hierarchy |
| GET | `/categories/:id` | Category details |
| POST | `/categories` | Create category |
| PATCH | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Archive or remove unused category |

Category properties:

- Name
- Type
- Parent category ID
- Description
- Status
- Created date

Category types must be managed dynamically.

## F. Accounts APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/accounts` | List accounts |
| GET | `/accounts/:id` | Account details |
| POST | `/accounts` | Create account |
| PATCH | `/accounts/:id` | Update account |
| DELETE | `/accounts/:id` | Archive account |
| GET | `/accounts/:id/transactions` | Account transaction history |
| GET | `/accounts/:id/balance` | Current account balance |

## G. Budgets APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/budgets` | List budgets |
| GET | `/budgets/:id` | Budget details |
| POST | `/budgets` | Create budget |
| PATCH | `/budgets/:id` | Update budget |
| DELETE | `/budgets/:id` | Archive budget |
| GET | `/budgets/:id/performance` | Planned vs actual |
| GET | `/budgets/:id/allocations` | Category allocations |
| PUT | `/budgets/:id/allocations` | Replace allocations |
| POST | `/budgets/:id/close` | Close monthly budget |
| GET | `/budgets/forecast` | Spending forecast |

## H. Budget Templates APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/budget-templates` | List templates |
| GET | `/budget-templates/:id` | Template details |
| POST | `/budget-templates` | Create template |
| PATCH | `/budget-templates/:id` | Update template |
| DELETE | `/budget-templates/:id` | Delete template |
| POST | `/budget-templates/:id/apply` | Apply template to a month |

## I. Loans APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/loans` | List loans |
| GET | `/loans/:id` | Loan details |
| POST | `/loans` | Create loan |
| PATCH | `/loans/:id` | Update loan |
| DELETE | `/loans/:id` | Archive loan |
| GET | `/loans/:id/summary` | Principal and interest summary |
| GET | `/loans/:id/transactions` | Loan payment history |
| POST | `/loans/:id/transactions` | Record repayment |
| GET | `/loans/:id/amortization` | Repayment schedule |

## J. Investments APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/investments` | List investments |
| GET | `/investments/:id` | Investment details |
| POST | `/investments` | Create investment |
| PATCH | `/investments/:id` | Update investment |
| DELETE | `/investments/:id` | Archive investment |
| GET | `/investments/summary` | Investment summary |
| GET | `/investments/:id/transactions` | Investment history |
| POST | `/investments/:id/transactions` | Record investment transaction |

## K. Savings Goals APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/goals` | List goals |
| GET | `/goals/:id` | Goal details |
| POST | `/goals` | Create goal |
| PATCH | `/goals/:id` | Update goal |
| DELETE | `/goals/:id` | Archive goal |
| GET | `/goals/:id/progress` | Goal progress |
| GET | `/goals/:id/transactions` | Contribution history |
| POST | `/goals/:id/transactions` | Add contribution |

## L. Recurring Transactions APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/recurring-rules` | List recurring rules |
| GET | `/recurring-rules/:id` | Rule details |
| POST | `/recurring-rules` | Create rule |
| PATCH | `/recurring-rules/:id` | Update rule |
| DELETE | `/recurring-rules/:id` | Disable or archive rule |
| POST | `/recurring-rules/:id/execute` | Execute a rule |

## M. Reports APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/reports/daily` | Daily report |
| GET | `/reports/weekly` | Weekly report |
| GET | `/reports/monthly` | Monthly report |
| GET | `/reports/yearly` | Yearly report |
| GET | `/reports/category` | Category report |
| GET | `/reports/cash-flow` | Cash flow report |
| GET | `/reports/loans` | Loan report |
| GET | `/reports/investments` | Investment report |
| GET | `/reports/net-worth` | Net worth history |

## N. Export APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/exports/transactions` | Export transactions |
| GET | `/exports/budgets` | Export budgets |
| GET | `/exports/monthly-report` | Export monthly report |
| GET | `/exports/yearly-report` | Export yearly report |

Exports should support filtered date ranges and return downloadable CSV files.

## O. System APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/system/status` | Application status |
| GET | `/system/cache` | Cache information |
| GET | `/system/audit-logs` | Audit history |

System endpoints must be protected and should expose no secrets or sensitive internal configuration.

---

# 3. Standard API Query Parameters

Use consistent query parameters across list and report endpoints wherever applicable.

| Parameter | Purpose | Example |
|---|---|---|
| `page` | Pagination page | `1` |
| `limit` | Records per page | `20` |
| `sortBy` | Sort field | `createdAt` |
| `sortOrder` | Sort direction | `desc` |
| `search` | Search records | `food` |
| `type` | Transaction/category type | `expense` |
| `categoryId` | Category filter | MongoDB ID |
| `accountId` | Account filter | MongoDB ID |
| `from` | Starting date | `2026-11-01` |
| `to` | Ending date | `2026-11-30` |
| `month` | Month filter | `11` |
| `year` | Year filter | `2026` |
| `status` | Status filter | `active` |

Example:

```http
GET /api/v1/transactions?page=1&limit=20&type=expense&from=2026-11-01&to=2026-11-30
```

The backend must validate parameters, whitelist sortable fields, and enforce pagination limits.

---

# 4. Standard API Response Contract

Keep response formats consistent across every endpoint.

### Success response

```json
{
  "success": true,
  "message": "Transactions fetched successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

For non-paginated endpoints, `meta` can be omitted.

### Error response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "amount",
      "message": "Amount must be greater than zero"
    }
  ]
}
```

### Rules

- Use appropriate HTTP status codes.
- Return consistent JSON for JSON endpoints.
- Use a consistent date format.
- Return numeric financial values with a documented precision.
- Never expose stack traces or database internals.
- Return meaningful validation errors.
- Export endpoints may return file streams instead of JSON.

---

# 5. Frontend Integration Architecture

## Singleton API Client

Create exactly one shared API client.

Location:

```text
src/services/api.ts
```

Responsibilities:

- Base API URL.
- Authentication headers or cookie credentials.
- Request configuration.
- JSON parsing.
- Error normalization.
- HTTP status handling.
- Request cancellation.
- Download response handling.

Do not create separate Fetch clients for every feature.

## Singleton QueryClient

Location:

```text
src/lib/query-client.ts
```

Create one QueryClient instance outside React components.

Configuration should centrally define:

- `staleTime`
- `gcTime`
- Retry behavior
- Refetch-on-window-focus behavior
- Mutation defaults, where appropriate

Use sensible defaults and allow feature-specific overrides.

Never instantiate QueryClient inside a component or on every render.

## Application Provider

Location:

```text
src/app/providers.tsx
```

Responsibilities:

- Provide the singleton QueryClient.
- Wrap the application in QueryClientProvider.
- Configure global authentication context if required.

---

# 6. Feature-Based API Separation

Keep API services, query hooks, components, and pages separate.

Recommended structure:

```text
src/
├── app/
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
│
├── services/
│   └── api.ts
│
├── lib/
│   ├── query-client.ts
│   ├── query-keys.ts
│   └── utils.ts
│
├── features/
│   ├── dashboard/
│   │   ├── api/
│   │   │   └── dashboard.api.ts
│   │   ├── hooks/
│   │   │   └── dashboard.queries.ts
│   │   ├── components/
│   │   ├── pages/
│   │   └── types/
│   │
│   ├── transactions/
│   │   ├── api/
│   │   │   └── transactions.api.ts
│   │   ├── hooks/
│   │   │   ├── transactions.queries.ts
│   │   │   └── transactions.mutations.ts
│   │   ├── components/
│   │   ├── pages/
│   │   └── types/
│   │
│   ├── budgets/
│   ├── categories/
│   ├── accounts/
│   ├── loans/
│   ├── investments/
│   ├── goals/
│   ├── reports/
│   └── settings/
│
├── components/
│   ├── ui/
│   └── shared/
│
├── contexts/
├── hooks/
├── types/
├── styles/
└── main.tsx
```

Apply the same feature structure to the other modules when they are implemented.

Do not create empty files or unnecessary abstraction layers.

---

# 7. TanStack Query Rules

## Query keys

Centralize query keys.

Example:

```ts
export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    overview: (params?: object) => ["dashboard", "overview", params] as const,
  },
  transactions: {
    all: ["transactions"] as const,
    lists: () => ["transactions", "list"] as const,
    list: (params: object) => ["transactions", "list", params] as const,
    detail: (id: string) => ["transactions", "detail", id] as const,
  },
  budgets: {
    all: ["budgets"] as const,
    list: (params: object) => ["budgets", "list", params] as const,
    detail: (id: string) => ["budgets", "detail", id] as const,
  },
};
```

Extend this structure for accounts, categories, loans, investments, goals, and reports.

Use stable, serializable query parameters.

## Queries

Use `useQuery` for:

- Dashboard summaries.
- Transaction lists.
- Transaction details.
- Category lists.
- Account details.
- Budget performance.
- Reports.

## Mutations

Use `useMutation` for:

- Create.
- Update.
- Delete.
- Archive.
- Payment recording.
- Budget allocation updates.
- Goal contributions.

## Cache invalidation

Invalidate only the affected data after successful mutations.

Examples:

| Mutation | Queries to invalidate |
|---|---|
| Create transaction | Transactions, dashboard, budgets, accounts, affected reports |
| Update transaction | Transactions, dashboard, budgets, accounts, affected reports |
| Delete transaction | Transactions, dashboard, budgets, accounts, affected reports |
| Create category | Categories |
| Update category | Categories |
| Update budget | Budgets, dashboard budget summary |
| Record loan payment | Loans, accounts, dashboard, reports |
| Record investment | Investments, accounts, dashboard, net worth |
| Add goal contribution | Goals, accounts, dashboard |

Use mutation variables and returned records to invalidate the relevant resources. Avoid invalidating the entire cache after every operation.

For transfers, invalidate both source and destination account data.

## Data fetching behavior

- Do not fetch the same resource separately in multiple components when a shared query key can be reused.
- Let TanStack Query deduplicate matching in-flight queries.
- Use pagination for large transaction histories.
- Use debouncing for search input where useful.
- Use `enabled` for queries dependent on IDs or required filters.
- Use `AbortSignal` from the query function for cancellable requests.
- Avoid aggressive automatic refetching.
- Use background refetching for important summaries where appropriate.
- Avoid optimistic updates for financial mutations unless rollback behavior is reliable.

---

# 8. Component Separation Rules

This is a strict architectural requirement.

### Pages

Pages are responsible for:

- Composing feature components.
- Reading route parameters.
- Passing necessary display props.
- Handling page-level layout.

Pages must not contain large API implementations.

### Components

Components are responsible for:

- Rendering UI.
- Handling user interaction.
- Displaying loading, error, and empty states.
- Calling callbacks or feature hooks through an appropriate container.

Components must not:

- Contain raw Fetch calls.
- Know API URLs.
- Handle authentication token construction.
- Perform financial calculations.
- Contain database-related logic.
- Mix unrelated features.

### API services

API services are responsible for:

- Calling endpoints.
- Sending request payloads.
- Parsing responses.
- Returning typed data.

They must not import React components or use React hooks.

### Query hooks

Query hooks are responsible for:

- Calling feature API services.
- Defining query keys.
- Configuring query behavior.
- Managing cache invalidation.
- Exposing loading, error, and data states.

They must not contain UI markup.

### Example responsibility separation

```text
TransactionsPage
    |
TransactionList
    |
useTransactions
    |
transactions.api
    |
api.ts
    |
Express API
```

A transaction form should receive its data and callbacks through clearly defined props or use a dedicated feature-level hook. Do not make it responsible for fetching unrelated dashboard or account data.

---

# 9. TypeScript API Contracts

Keep API types separate from component implementation.

Example:

```ts
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Transaction {
  _id: string;
  type: string;
  amount: number;
  categoryId: string;
  accountId: string;
  description?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}
```

Define dedicated types for:

- Transaction.
- Category.
- Account.
- Budget.
- Loan.
- Investment.
- Financial goal.
- Dashboard summary.
- Report.
- API error.
- Pagination.

Avoid `any`.

Do not assume every transaction type has identical fields. Use discriminated unions or separate payload types when their requirements differ.

The frontend types must match the actual backend contract.

---

# 10. Financial Data Integrity

The frontend must never independently calculate authoritative financial balances.

Backend responsibilities:

- Account balances.
- Available cash.
- Income totals.
- Expense totals.
- Budget utilization.
- Loan principal outstanding.
- Unpaid interest.
- Investment totals.
- Net worth.
- Savings rate.
- Historical financial reports.

Frontend responsibilities:

- Format INR currency.
- Format dates.
- Display percentages returned by the backend.
- Render charts from backend-provided datasets.
- Display loading and error states.

Do not calculate financial totals by summing whatever transaction records happen to be loaded on the current page.

---

# 11. API Versioning and Backend Flexibility

Use:

```text
/api/v1
```

Requirements:

- Keep API URLs in one configuration location.
- Keep request and response types independent from UI components.
- Use a shared response envelope.
- Keep feature services independent.
- Avoid backend-specific database structures in UI code.
- Handle optional response fields safely.
- Use centralized error handling.
- Allow base URL changes through environment configuration.

Example environment variable:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Only expose public configuration through Vite environment variables. Never put backend secrets in frontend environment files.

---

# 12. Authentication and Cache Lifecycle

When logging out:

1. Call the logout API.
2. Clear authentication state.
3. Clear the TanStack Query cache.
4. Navigate to login.

When authentication expires:

- Handle unauthorized responses centrally.
- Avoid infinite retry loops.
- Clear stale protected data.
- Redirect to login.

Do not persist sensitive financial query data in browser storage by default.

Prefer secure HttpOnly cookies if supported by the backend, with appropriate CSRF protection.

---

# 13. Development Implementation Order

### Phase 1 — Integration Foundation

- Shared API client.
- Singleton QueryClient.
- QueryClientProvider.
- API response and error types.
- Central query keys.
- Authentication integration.

### Phase 2 — Core API Modules

- Transactions.
- Categories.
- Accounts.
- Dashboard.
- Budgets.

### Phase 3 — Additional Modules

- Loans.
- Investments.
- Goals.
- Recurring rules.

### Phase 4 — Reporting

- Reports.
- CSV exports.
- Historical summaries.

### Phase 5 — Reliability

- Query cache behavior.
- Error handling.
- Network failure handling.
- Authentication expiry.
- Mobile performance testing.

---

# 14. Final Acceptance Criteria

- Exactly one shared API client.
- Exactly one QueryClient instance.
- All server data managed through TanStack Query.
- API services separated by feature.
- Query keys centrally organized.
- Components contain no direct API calls.
- Components do not mix unrelated feature logic.
- Mutations invalidate only affected queries.
- Financial calculations remain backend-owned.
- TypeScript contracts match backend responses.
- API base URL is environment-configurable.
- No unnecessary dependencies.
- No hardcoded financial data.
- Mobile-first UX remains intact.

## Final Architecture Rule

**Keep the frontend modular and the integration centralized.**

```text
UI Components  →  Feature Hooks
Feature Hooks  →  Feature API Services
Feature APIs   →  Shared API Client
Shared Client  →  Backend REST API

TanStack Query → Server State + Cache
React State    → Local UI State
Backend        → Financial Business Logic
```

Do not combine API calls, query logic, financial calculations, and UI rendering inside the same component. Each layer must have one clear responsibility.