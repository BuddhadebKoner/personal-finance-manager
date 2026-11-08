# Implementation Prompt: Personal Finance Manager — Backend & Security Architecture

## 1. Project Objective

Build a production-conscious, lightweight personal finance management backend for configured private users.

The application will manage:

- Daily, monthly and yearly budgets.
- Dynamic income and expense categories.
- Salary and additional income.
- Financial transactions.
- Loan and debt management.
- Savings and emergency funds.
- Investments.
- Financial goals.
- Financial analytics and reporting.
- Historical financial records.

This is a private application. User access is configured by environment, with no public registration or enterprise user-management flow.

Prioritize data accuracy, security, maintainability, financial calculation consistency and future extensibility.

## 2. Technology Stack

- Runtime: Node.js
- Framework: Express.js
- Database: MongoDB
- Authentication: JWT
- Authorization: Lightweight authentication middleware
- Cache: Native JavaScript Map-based in-memory cache with TTL
- API: RESTful CRUD APIs
- Export: Native CSV generation compatible with Microsoft Excel
- Configuration: Environment variables
- Language: JavaScript (ES Modules)

### Dependency Restrictions

Do not install unnecessary libraries.

Use Node.js built-in modules wherever possible.

Use only the official MongoDB Node.js driver as the database dependency.

Do not install:
- Redis
- Mongoose
- Lodash
- Moment.js
- Day.js
- ExcelJS
- XLSX
- Helmet
- Express-rate-limit
- Morgan
- Winston
- Any unnecessary validation or utility package

Implement necessary lightweight utilities using native JavaScript and Node.js.

For Excel-compatible exports, generate properly escaped UTF-8 CSV files using native Node.js functionality. Do not claim to generate native XLSX files.

## 3. Required Folder Structure

Use the following structure without introducing unnecessary directories.

my-api/
├── scripts/
├── src/
│   ├── chat/
│   ├── config/
│   │   └── env.config.js
│   ├── constants/
│   ├── controllers/
│   ├── jobs/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   │   ├── health.routes.js
│   │   └── index.routes.js
│   ├── services/
│   ├── utils/
│   └── validators/
├── .dockerignore
├── .env.sample
├── .gitignore
├── .prettierrc
├── Dockerfile
├── healthcheck.js
├── package.json
└── server.js

Responsibilities:

- config: Environment and database configuration.
- constants: Application constants and enums.
- controllers: HTTP request and response handling.
- jobs: Scheduled or maintenance tasks.
- middlewares: Authentication, error handling, security and caching.
- models: MongoDB collection access and data operations.
- routes: REST API definitions.
- services: Business logic and financial calculations.
- utils: Common utilities, date handling, CSV generation and JWT helpers.
- validators: Request validation and sanitization.
- scripts: Database initialization and maintenance scripts.
- chat: Keep available for future conversational functionality; do not implement AI features now.

Keep controllers thin. Financial calculations must live in services, not controllers.

## 4. Authentication and Authorization

Implement lightweight JWT authentication.

### Requirements

- JWT secret must come from environment variables.
- Use HS256 signing and verification.
- Use Node.js crypto module if avoiding an additional JWT library.
- Set token expiration.
- Validate token signature, expiration, issuer and audience.
- Use constant-time signature comparison.
- Protect all financial API endpoints.
- Only allow configured private user accounts.
- Disable public registration.
- Do not expose user credentials or secrets through API responses.

### Configured-user login

Use environment-configured credentials.

Suggested variables:

AUTH_USERS_JSON=
JWT_SECRET=
JWT_EXPIRES_IN=
JWT_ISSUER=
JWT_AUDIENCE=

`AUTH_USERS_JSON` should contain an array of users with `id`, `username`, `passwordHash`, and optional `name`.

Use a built-in crypto.scrypt-based password hashing and verification mechanism. Provide a setup script to generate a secure password hash.

Do not store plaintext passwords in MongoDB.

Authentication middleware should attach the authenticated user context to the request.

Maintain ownership checks at the service/data-access level. All private data must be scoped to the authenticated user ID.

## 5. Security and Risk Management

Implement a dedicated security layer.

### 5.1 Request Security

- Validate HTTP methods and request content types.
- Set a reasonable JSON body size limit.
- Validate all query parameters.
- Validate route parameters and request bodies.
- Reject malformed MongoDB ObjectIds.
- Never pass user-provided objects directly into MongoDB queries.
- Prevent NoSQL operator injection.
- Reject unexpected fields in sensitive operations.
- Sanitize user-controlled text.
- Restrict CORS to configured frontend origins.
- Implement security-related HTTP headers manually.
- Disable unnecessary Express information headers.
- Apply sensible request timeouts.

### 5.2 Authentication Security

- Protect all private routes.
- Use short-lived JWT access tokens.
- Never put JWT secrets in source code.
- Never log access tokens.
- Return generic authentication errors.
- Add lightweight in-memory login throttling.
- Do not reveal whether a username or password was incorrect.
- Support token revocation through a lightweight server-side token-version or revocation mechanism if needed.

### 5.3 Financial Data Protection

- Never expose complete financial records through public endpoints.
- Validate transaction ownership.
- Use strict numeric validation.
- Reject negative amounts unless explicitly supported by the transaction type.
- Prevent accidental duplicate transactions through idempotency protection where appropriate.
- Maintain audit records for important financial modifications.
- Do not silently overwrite financial history.
- Protect loan, investment and account records from accidental deletion.
- Use soft deletion or archival for important financial records.

### 5.4 Data Integrity

- Use MongoDB transactions for operations requiring multiple related writes when supported by the deployment.
- Do not assume transactions are available on standalone MongoDB deployments.
- Use appropriate unique indexes.
- Add indexes for frequently queried dates, categories and transaction types.
- Use atomic updates for account balance changes.
- Avoid storing independently editable duplicate calculated balances.
- Maintain financial transaction history.

### 5.5 Error Management

Implement centralized error handling.

Use consistent API error responses.

Never expose:
- Database connection strings.
- JWT secrets.
- Stack traces in production.
- Internal database errors.
- Sensitive request payloads.

Keep detailed errors in server-side development logs without logging sensitive financial or authentication data.

## 6. In-Memory Caching

Implement a lightweight native Map-based cache.

No Redis or external caching service.

### Cache requirements

- TTL-based expiration.
- Automatic expiration cleanup.
- Cache invalidation after relevant mutations.
- Configurable cache size.
- Avoid caching sensitive authentication information.
- Cache only derived dashboard statistics and frequently requested read-only reports.
- Cache keys must include relevant query filters and date ranges.
- Do not cache transaction creation or financial mutation responses.

Important: This cache is process-local and temporary. MongoDB remains the source of truth.

Do not rely on in-memory cache for durable financial data or correctness.

## 7. Database Architecture

Use MongoDB collections for:

- accounts
- categories
- transactions
- budgets
- budgetTemplates
- loans
- loanTransactions
- investments
- investmentTransactions
- financialGoals
- goalTransactions
- recurringRules
- monthlySnapshots
- auditLogs

### Database requirements

- Use native MongoDB driver.
- Define collection indexes during initialization.
- Use consistent timestamps.
- Store financial amounts using a decimal-safe representation, preferably integer paise or MongoDB Decimal128.
- Standardize date storage and timezone handling.
- Use a configurable application timezone, defaulting to Asia/Kolkata.
- Maintain historical records.
- Use schema validation in the application layer and MongoDB validators where appropriate.

All database operations must go through the model/data-access layer.

## 8. Financial Calculation Engine

This is one of the most important requirements.

Create centralized financial calculation services.

Never duplicate financial formulas across controllers.

### 8.1 Income Calculations

Calculate:

- Daily income.
- Monthly income.
- Yearly income.
- Salary income.
- Additional income.
- Expected income.
- Received income.

Expected income must not be included in actual cash balance.

### 8.2 Expense Calculations

Calculate:

- Daily expenses.
- Weekly expenses.
- Monthly expenses.
- Yearly expenses.
- Category-wise expenses.
- Subcategory-wise expenses.
- Payment-method expenses.
- Recurring expenses.

### 8.3 Budget Calculations

Support:

- Daily budgets.
- Weekly budgets.
- Monthly budgets.
- Yearly budgets.
- Dynamic category allocation.
- Budget utilization.
- Remaining allocation.
- Zero-based budgeting.
- Positive and negative rollover.
- Over-budget detection.
- Unallocated income.

Formulas:

Remaining Budget = Planned Budget - Actual Spending

Budget Utilization = Actual Spending / Planned Budget × 100

Unallocated Amount = Available Budget Income - Total Allocations

Prevent division-by-zero errors.

Support configurable budget thresholds.

### 8.4 Cash Flow Calculations

Calculate:

- Opening cash balance.
- Total cash inflow.
- Total cash outflow.
- Closing cash balance.

Closing Cash = Opening Cash + Inflows - Outflows

Account transfers must not be treated as external income or expenses.

### 8.5 Loan Calculations

Track independently:

- Principal outstanding.
- Accrued unpaid interest.
- Interest paid.
- Principal repaid.
- Additional prepayments.
- Fees and charges.
- Total payable.

Support fixed and floating interest rates.

Support moratorium periods.

Allow manual reconciliation against lender statements.

Do not assume a bank's displayed outstanding balance represents principal alone.

Do not automatically capitalize accrued interest without an explicit recorded capitalization event.

### 8.6 Investment Calculations

Calculate:

- Total invested amount.
- Current portfolio valuation.
- Realized profit/loss.
- Unrealized profit/loss.
- Investment allocation.
- Investment growth.

Investment purchases must not be treated as ordinary consumption expenses.

### 8.7 Savings Calculations

Calculate:

- Monthly savings.
- Yearly savings.
- Emergency fund progress.
- Goal contributions.
- Savings rate.

Avoid counting internal transfers into savings accounts as new income.

### 8.8 Net Worth

Net Worth = Total Assets - Total Liabilities

Assets can include:
- Bank balances.
- Cash.
- Investments.
- Savings balances.

Liabilities can include:
- Education loans.
- Other outstanding debts.

Avoid double-counting accounts and investments.

## 9. REST API Architecture

Use standard RESTful conventions.

Base URL:

/api/v1

### Health

GET /health

GET /health/ready

### Authentication

POST /auth/login

POST /auth/logout

GET /auth/me

### Dashboard

GET /dashboard/overview

GET /dashboard/cash-flow

GET /dashboard/budget-summary

GET /dashboard/income-expense

GET /dashboard/category-breakdown

GET /dashboard/net-worth

GET /dashboard/financial-health

### Accounts

GET /accounts

POST /accounts

GET /accounts/:id

PATCH /accounts/:id

DELETE /accounts/:id

GET /accounts/:id/transactions

### Categories

GET /categories

POST /categories

GET /categories/:id

PATCH /categories/:id

DELETE /categories/:id

GET /categories/tree

### Transactions

GET /transactions

POST /transactions

GET /transactions/:id

PATCH /transactions/:id

DELETE /transactions/:id

GET /transactions/summary

POST /transactions/bulk

### Budgets

GET /budgets

POST /budgets

GET /budgets/:id

PATCH /budgets/:id

DELETE /budgets/:id

GET /budgets/:id/performance

POST /budgets/:id/allocations

PATCH /budgets/:id/allocations/:allocationId

DELETE /budgets/:id/allocations/:allocationId

POST /budgets/:id/close

GET /budgets/:id/forecast

### Budget Templates

GET /budget-templates

POST /budget-templates

GET /budget-templates/:id

PATCH /budget-templates/:id

DELETE /budget-templates/:id

POST /budget-templates/:id/apply

### Loans

GET /loans

POST /loans

GET /loans/:id

PATCH /loans/:id

DELETE /loans/:id

GET /loans/:id/transactions

POST /loans/:id/transactions

GET /loans/:id/summary

GET /loans/:id/amortization

### Investments

GET /investments

POST /investments

GET /investments/:id

PATCH /investments/:id

DELETE /investments/:id

GET /investments/summary

GET /investments/:id/transactions

POST /investments/:id/transactions

### Financial Goals

GET /goals

POST /goals

GET /goals/:id

PATCH /goals/:id

DELETE /goals/:id

POST /goals/:id/contributions

GET /goals/:id/progress

### Recurring Rules

GET /recurring

POST /recurring

PATCH /recurring/:id

DELETE /recurring/:id

POST /recurring/:id/execute

### Reports

GET /reports/daily

GET /reports/monthly

GET /reports/yearly

GET /reports/category

GET /reports/cash-flow

GET /reports/loan

GET /reports/investments

GET /reports/net-worth

GET /reports/history

### Exports

GET /exports/transactions

GET /exports/budgets

GET /exports/monthly-report

GET /exports/yearly-report

Return Excel-compatible CSV files with correct escaping, UTF-8 encoding, headers and content disposition.

Support date-range filtering.

### System

GET /system/status

GET /system/cache

DELETE /system/cache

GET /system/audit-logs

All system endpoints must require authentication.

## 10. Standard Query Parameters

Support consistent query parameters across applicable list and report endpoints.

Example:

GET /transactions?page=1&limit=20&sortBy=date&sortOrder=desc&type=expense&categoryId=ID&from=2026-11-01&to=2026-11-30

Supported parameters:

- page
- limit
- sortBy
- sortOrder
- search
- type
- categoryId
- accountId
- from
- to
- month
- year
- status

Requirements:

- Set a sensible default page size.
- Enforce a maximum page size.
- Whitelist sortable fields.
- Validate date ranges.
- Never allow arbitrary MongoDB query operators.
- Return pagination metadata.

Standard response:

{
  "success": true,
  "message": "Transactions fetched successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}

Use consistent error responses throughout the application.

## 11. Statistics API Design

Frontend must not calculate major financial statistics independently.

All important calculations must be provided by backend statistics services.

Example:

GET /api/v1/dashboard/overview?month=11&year=2026

Expected response:

{
  "success": true,
  "data": {
    "period": {
      "month": 11,
      "year": 2026
    },
    "income": {
      "total": 22000,
      "received": 22000,
      "expected": 0
    },
    "expenses": {
      "total": 9600,
      "byCategory": []
    },
    "budget": {
      "allocated": 18000,
      "spent": 9600,
      "remaining": 8400,
      "utilization": 53.33
    },
    "savings": {
      "total": 2500,
      "rate": 0
    },
    "debt": {
      "totalOutstanding": 337000
    },
    "cashFlow": {
      "openingBalance": 0,
      "inflow": 22000,
      "outflow": 9600,
      "closingBalance": 12400
    }
  }
}

These are illustrative response values. Production calculations must use verified database records and consistent accounting rules.

The frontend should only handle presentation, charts, formatting and user interaction.

Provide separate statistics endpoints for:

- Daily.
- Weekly.
- Monthly.
- Yearly.
- Custom date ranges.

All statistics must use consistent date boundaries and timezone handling.

## 12. Forecasting and Financial Risk Controls

Implement basic deterministic forecasting without AI or external financial APIs.

Support:

- Projected monthly expenses.
- Expected upcoming recurring payments.
- Budget exhaustion estimates.
- Expected monthly savings.
- Loan payoff estimates.
- Emergency fund coverage.
- Income vs expense trends.

Forecasts must be clearly labeled as estimates, never confirmed financial balances.

Implement financial warnings:

- Expenses exceeding income.
- Budget over-allocation.
- Upcoming payment obligations.
- Low emergency savings.
- Loan repayment risk.
- Unusually large transactions.
- Unexpected negative cash flow.
- Missing monthly budget.

Warnings must be informational and configurable.

Do not automatically execute financial transactions or move money.

## 13. Audit and Recovery

Implement audit records for important changes.

Track:

- Record type.
- Record ID.
- Operation.
- Previous values where appropriate.
- Updated values.
- Timestamp.
- Authenticated user context.

Do not expose sensitive information in audit records.

Provide a backup/export strategy for MongoDB data.

Document how to restore data.

Avoid destructive operations without explicit confirmation.

## 14. Environment Configuration

Create `.env.sample` containing:

PORT=5000
NODE_ENV=development
MONGODB_URI=
DB_NAME=personal_finance
JWT_SECRET=
JWT_EXPIRES_IN=1h
JWT_ISSUER=personal-finance-api
JWT_AUDIENCE=personal-finance-client
AUTH_USERS_JSON=[{"id":"admin","username":"admin","passwordHash":"<hash>","name":"Admin"}]
FRONTEND_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
CACHE_TTL=300000
CACHE_MAX_SIZE=500
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

Validate required environment variables on startup.

Never commit `.env`.

## 15. Docker and Deployment

Create a minimal Dockerfile.

Requirements:

- Use a supported Node.js LTS image.
- Run as a non-root user.
- Use production mode.
- Avoid unnecessary packages.
- Add health checks.
- Handle SIGTERM and SIGINT.
- Close MongoDB connections gracefully.
- Do not include environment secrets inside the image.

## 16. Implementation Instructions

Follow this execution sequence:

### Step 1: Foundation
- Initialize package.json.
- Configure ES modules.
- Create the server.
- Configure environment variables.
- Connect MongoDB.
- Implement health endpoints.
- Implement centralized error handling.

### Step 2: Security
- Implement authentication.
- Implement authentication middleware.
- Implement validation utilities.
- Implement request throttling.
- Implement security headers.
- Implement audit logging.

### Step 3: Financial Foundation
- Implement accounts.
- Implement categories.
- Implement transactions.
- Implement budgets.

### Step 4: Financial Services
- Implement centralized calculation services.
- Implement loan management.
- Implement savings and goals.
- Implement investments.
- Implement recurring rules.

### Step 5: Reporting
- Implement dashboard APIs.
- Implement statistics APIs.
- Implement daily/monthly/yearly reports.
- Implement CSV exports.
- Implement in-memory caching.

### Step 6: Production Readiness
- Add database indexes.
- Verify error handling.
- Verify security controls.
- Verify calculation accuracy.
- Verify data integrity.
- Create Docker configuration.
- Document all endpoints.

## 17. Testing and Acceptance Criteria

Use Node.js built-in test functionality wherever possible.

Verify:

1. Unauthorized users cannot access protected routes.
2. Invalid JWTs are rejected.
3. Invalid MongoDB filters are rejected.
4. Categories can be created dynamically.
5. Monthly budgets can use different category allocations.
6. Transactions correctly update financial statistics.
7. Transfers do not inflate income or expenses.
8. Investment purchases do not count as ordinary expenses.
9. Loan principal and interest remain distinguishable.
10. Budget rollover calculations are correct.
11. Daily, monthly and yearly date boundaries work correctly.
12. CSV exports open correctly in Excel.
13. Cache invalidation works after mutations.
14. Historical financial data remains consistent.
15. Server shutdown closes database connections.

Test edge cases involving zero amounts, missing values, duplicate transactions, negative balances, month transitions, leap years and invalid date ranges.

## 18. Required Deliverables

Create the complete working backend, not just architectural examples.

Deliver:

1. Complete folder structure.
2. All required source files.
3. package.json.
4. .env.sample.
5. MongoDB connection.
6. Authentication implementation.
7. Security middleware.
8. CRUD endpoints.
9. Centralized financial calculation services.
10. Dashboard and analytics endpoints.
11. CSV export endpoints.
12. Database indexes and initialization scripts.
13. Dockerfile.
14. Health check.
15. API documentation in a README.md.
16. Example API requests and responses.
17. Setup and execution instructions.

Create an API endpoint inventory with:

- HTTP method.
- Endpoint.
- Authentication requirement.
- Query parameters.
- Request body.
- Response format.
- Purpose.

## 19. Strict Development Rules

- Do not introduce unnecessary dependencies.
- Do not use hardcoded financial categories.
- Do not hardcode monthly budget amounts.
- Do not duplicate financial calculations.
- Do not put database operations inside controllers.
- Do not expose financial information without authentication.
- Do not silently modify historical financial records.
- Do not use frontend calculations as the source of truth.
- Do not implement unnecessary microservices.
- Do not generate fake financial records in production.
- Do not claim that security or calculations are verified unless actually tested.

Before implementation, inspect the repository and existing package configuration.

Preserve existing working code where possible.

Implement in logical phases, but complete the backend and endpoint documentation.

**Final objective:** A lightweight, secure, configured-user financial management API that can accurately manage daily, monthly and yearly finances in separate user spaces, with centralized calculations, dynamic budgeting, reliable historical records and a frontend-ready REST API.
