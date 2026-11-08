# Personal Finance Manager
## Product Requirements & Budget Management Documentation

**Project Type:** Personal Finance Management Web Application  
**Frontend:** React.js  
**Backend:** Node.js + Express  
**Database:** MongoDB  
**Architecture:** Single-user initially, extensible to multiple users  
**Primary Currency:** INR (₹)  
**Budget Cycle:** Monthly (configurable)

---

# 1. Project Objective

Build a personal financial management application that allows the user to manage their entire financial life from one dashboard.

The application must support:

- Dynamic income and expense categories.
- Flexible monthly budget creation.
- Actual expense tracking.
- Income and side-income management.
- Loan and debt management.
- Savings and emergency funds.
- Investment tracking.
- Financial goals.
- Month-wise and year-wise analytics.
- Financial forecasting.

**Core principle:** Nothing related to categories, budget amounts, income sources, or financial goals should be hardcoded.

The user must have complete control over creating, editing, organizing, and managing financial data.

# 2. Application Modules

## 2.1 Dashboard

The dashboard provides a complete overview of the current financial month.

### Financial Overview

Display:

- Total monthly income.
- Total expenses.
- Total savings.
- Total investments.
- Total loan payments.
- Available cash balance.
- Remaining budget.
- Total liabilities.
- Total assets.
- Current net worth.

### Dashboard Widgets

1. Monthly Income vs Expenses.
2. Category-wise Spending.
3. Budget Utilization.
4. Savings Progress.
5. Loan Repayment Progress.
6. Investment Portfolio.
7. Recent Transactions.
8. Upcoming Payments.
9. Financial Goals.
10. Monthly Cash Flow.

Dashboard must support month and year selection.

---

# 3. Dynamic Category Management

This is a core requirement.

The application must NOT use predefined, hardcoded expense categories.

The user should create categories from the category management page.

## 3.1 Category Types

Support these category types:

- Income
- Expense
- Savings
- Investment
- Debt / Loan
- Transfer

Each category must belong to one financial type.

## 3.2 Create Category

Fields:

| Field | Description |
|---|---|
| Category Name | User-defined name |
| Category Type | Income / Expense / Savings / Investment / Debt |
| Parent Category | Optional parent |
| Icon | Select an icon |
| Color | Select a color |
| Description | Optional |
| Status | Active / Archived |

Example categories:

**Expense**
- Housing
- Food
- Transportation
- Shopping
- Healthcare
- Education
- Entertainment
- Technical Expenses
- Subscriptions
- Miscellaneous

**Income**
- Monthly Salary
- Freelance
- Side Projects
- Bonuses
- Other Income

These are only initial suggestions. Users can create unlimited categories.

## 3.3 Subcategories

Allow nested categories.

Example:

Housing
- Room Rent
- Electricity
- Water
- Maintenance

Food
- Groceries
- Restaurant
- Online Food
- Snacks

Technical Expenses
- Hosting
- Domain
- Software Subscriptions
- Courses
- Hardware

Support parent-child category relationships.

Recommended initial nesting depth: Two levels.

## 3.4 Category Rules

- Category names must be unique within their parent and type.
- Categories can be edited.
- Categories can be archived.
- Categories already used in transactions must not be permanently deleted.
- Archived categories remain available in historical reports.
- Category type cannot be changed if incompatible historical transactions exist.
- Dropdowns must automatically load active categories.

---

# 4. Dynamic Monthly Budget Management

The budget module should work independently of the category module.

Users should be able to create monthly budgets using any active category.

## 4.1 Create Monthly Budget

Fields:

- Budget Name.
- Budget Month.
- Budget Year.
- Income Allocation.
- Budget Categories.
- Planned Amount.
- Rollover Settings.
- Monthly Notes.

Example:

November 2026 Budget

| Category | Planned Amount |
|---|---:|
| Housing | ₹4,000 |
| Food | ₹4,500 |
| Transportation | ₹1,500 |
| Personal | ₹1,000 |
| Technical | ₹1,000 |
| Loan Payment | ₹2,300 |
| Emergency Fund | ₹2,500 |
| Other categories | User-defined |

These values must be editable.

## 4.2 Add Budget Category

When the user clicks Add Category:

1. Show a searchable category dropdown.
2. Load categories from MongoDB.
3. Allow parent or subcategory selection.
4. Enter planned budget amount.
5. Configure rollover behavior.
6. Save the allocation.

Users can add as many categories as necessary.

The same category can have different budget amounts in different months.

Example:

| Category | November | December |
|---|---:|---:|
| Food | ₹4,500 | ₹5,000 |
| Shopping | ₹1,000 | ₹500 |
| Technical | ₹1,000 | ₹2,000 |

## 4.3 Budget Calculation

For every budget category, calculate:

**Remaining Budget = Planned Budget − Actual Spending**

**Utilization = Actual Spending / Planned Budget × 100**

Example:

Food:
- Planned: ₹4,500
- Actual: ₹3,200
- Remaining: ₹1,300
- Utilization: 71.11%

Show progress indicators and warning states.

## 4.4 Budget Status

- Below 50%: Normal.
- 50–80%: Monitor.
- 80–100%: Near limit.
- Above 100%: Overspent.

Thresholds must be configurable.

## 4.5 Budget Allocation Validation

The system should compare:

Total planned allocations vs available income.

If the user allocates more money than their income, show an over-allocation warning.

Do not prevent saving automatically. Allow the user to override the warning after confirmation.

---

# 5. Advanced Budget Controls

This module differentiates the application from a basic expense tracker.

## 5.1 Zero-Based Budgeting

Allow the user to allocate every rupee of expected income.

Formula:

Expected Income − Total Allocations = Unallocated Money

Example:

Income: ₹22,000

Allocations: ₹20,000

Unallocated: ₹2,000

The dashboard should display the unallocated amount.

The user can allocate it to existing categories or create a new category.

## 5.2 Budget Rollover

Support three rollover modes:

**None**
- Unused money does not carry forward.

**Positive Rollover**
- Unused money carries forward to the next month.

**Full Rollover**
- Both unused and overspent amounts carry forward.

Example:

November food budget: ₹4,500

Actual spending: ₹4,000

Unused amount: ₹500

December budget: ₹5,000

Available spending limit with positive rollover: ₹5,500.

Rollover must be configurable separately for each category.

## 5.3 Spending Limits

Allow users to configure:

- Daily spending limits.
- Weekly spending limits.
- Monthly category limits.
- Individual transaction limits.

Example:

Food:
- Monthly limit: ₹4,500.
- Weekly guideline: ₹1,125.
- Daily guideline: ₹150.

These are configurable guidelines, not mandatory restrictions.

## 5.4 Budget Alerts

Support configurable notifications:

- 50% budget utilized.
- 80% budget utilized.
- 100% budget utilized.
- Budget exceeded.
- Upcoming recurring payment.
- Insufficient available cash.
- Monthly budget not configured.

## 5.5 Sinking Funds

Support saving money gradually for future expenses.

Example:

Laptop Upgrade:
- Target: ₹60,000.
- Current balance: ₹10,000.
- Monthly contribution: ₹5,000.
- Target date: November 2027.

The system should track contributions and withdrawals separately.

## 5.6 Budget Templates

Allow users to save budget configurations as reusable templates.

Examples:

- Standard Monthly Budget.
- Low Income Month.
- High Income Month.
- Travel Month.
- Emergency Budget.

A template can be applied to a new month and modified without changing historical budgets.

---

# 6. Income Management

Allow multiple income sources.

Fields:

- Income Source.
- Category.
- Amount.
- Received Date.
- Expected Date.
- Account.
- Recurring Status.
- Description.

Income types:

- Salary.
- Freelance.
- Contract Work.
- Bonus.
- Referral Income.
- Other.

Important features:

- Expected vs received income.
- Monthly salary history.
- Side-income tracking.
- Income growth analytics.
- Recurring salary records.

Do not count expected income as received cash.

---

# 7. Expense Management

Every transaction should capture:

| Field | Description |
|---|---|
| Amount | Transaction amount |
| Type | Expense |
| Category | Dynamic category |
| Subcategory | Optional |
| Date | Transaction date |
| Account | Cash / Bank / Wallet |
| Payment Method | UPI / Cash / Card / Other |
| Description | Transaction details |
| Notes | Optional |
| Recurring | Yes / No |
| Budget Month | Associated budget period |

Additional functionality:

- Edit and delete transactions.
- Split a transaction across multiple categories.
- Search and filter.
- Date range selection.
- Category-wise filtering.
- Monthly transaction history.
- CSV import and export.

---

# 8. Account Management

Support multiple financial accounts.

Examples:

- Savings Bank Account.
- Salary Account.
- Cash Wallet.
- UPI-linked Account.
- Other Accounts.

Capture:

- Account Name.
- Account Type.
- Opening Balance.
- Current Balance.
- Institution.
- Status.

Account transfers must not be counted as expenses or income.

For example, transferring ₹2,000 from one bank account to another should not change total net worth.

---

# 9. Loan Management

The loan module must support multiple loans.

### Loan Details

- Bank Name.
- Loan Type.
- Sanctioned Amount.
- Disbursed Amount.
- Principal Outstanding.
- Interest Rate.
- Interest Type.
- Interest Accumulated.
- Moratorium Start.
- Moratorium End.
- Repayment Start.
- Installment Amount.
- Repayment Tenure.

### Loan Transactions

Record:

- Disbursement.
- Interest Charged.
- Interest Paid.
- Principal Repayment.
- Prepayment.
- Fees and Charges.
- Balance Adjustments.

### Loan Dashboard

Show:

- Current principal.
- Unpaid interest.
- Total payable.
- Total interest paid.
- Total principal repaid.
- Next installment date.
- Repayment progress.
- Estimated payoff date.

Allow manual reconciliation against bank statements.

Never automatically assume that the bank's ledger balance is equal to principal outstanding.

---

# 10. Savings and Financial Goals

Allow unlimited financial goals.

Fields:

- Goal Name.
- Target Amount.
- Current Amount.
- Target Date.
- Monthly Contribution.
- Priority.
- Linked Account.
- Status.

Example goals:

- Emergency Fund.
- Laptop Upgrade.
- Future Education.
- Travel.
- Personal Purchases.

Track contributions and withdrawals independently.

---

# 11. Investment Management

Support different investment types:

- Mutual Funds.
- SIP.
- Stocks.
- Fixed Deposits.
- Other Investments.

Capture:

- Investment Name.
- Investment Type.
- Platform.
- Purchase Date.
- Amount Invested.
- Units.
- Current Valuation.
- Profit / Loss.

Track investment transactions separately from ordinary expenses.

Initially, valuations can be updated manually. Automatic market-price integration can be introduced later.

---

# 12. Monthly Financial Reports

Every month should have an independent financial summary.

Capture:

- Total Income.
- Total Expenses.
- Total Debt Payments.
- Total Investment Contributions.
- Total Savings Contributions.
- Actual Cash Flow.
- Budget Utilization.
- Unallocated Money.
- Closing Account Balances.
- Net Worth.

### Monthly Comparison

Allow comparisons:

- Current month vs previous month.
- Current year vs previous year.
- Income growth.
- Expense growth.
- Category-wise spending changes.
- Loan reduction.
- Savings growth.

### Month Closing

Provide a Close Month action.

When closing:

1. Verify transactions.
2. Calculate final monthly totals.
3. Save a financial snapshot.
4. Record closing account balances.
5. Preserve the month's budget.
6. Carry forward configured category balances.
7. Allow reopening with an audit record.

Historical reports must not silently change when future budgets are edited.

---

# 13. Financial Calculations

The following calculations should be consistent throughout the application.

| Metric | Calculation |
|---|---|
| Total Income | Received income transactions |
| Total Expenses | Expense transactions |
| Remaining Budget | Planned − Actual |
| Budget Utilization | Actual / Planned × 100 |
| Unallocated Income | Income − Allocations |
| Cash Balance | Sum of account balances |
| Net Worth | Assets − Liabilities |
| Savings Rate | Net Savings / Income × 100 |
| Loan Outstanding | Verified principal + unpaid interest |

Avoid double-counting:

- Account transfers are not expenses.
- Investment purchases are not consumption.
- Loan principal payments reduce liabilities.
- Loan interest is a financing expense.
- Savings contributions are transfers into savings, not consumption expenses.

---

# 14. MongoDB Collection Structure

Recommended collections:

| Collection | Responsibility |
|---|---|
| users | User profile and authentication |
| accounts | Financial accounts |
| categories | Dynamic categories |
| transactions | Income, expenses and transfers |
| budgets | Monthly budget documents |
| budgetTemplates | Reusable budget templates |
| loans | Loan master information |
| loanTransactions | Loan transaction history |
| investments | Investment holdings |
| investmentTransactions | Investment activity |
| financialGoals | Financial targets |
| goalTransactions | Contributions and withdrawals |
| recurringRules | Recurring financial entries |
| monthlySnapshots | Closed-month summaries |
| auditLogs | Important financial changes |

Use references between collections where appropriate.

All financial amounts should use a consistent decimal-safe representation rather than relying on floating-point calculations.

---

# 15. Important Business Rules

1. No hardcoded budget categories.
2. No hardcoded budget allocations.
3. All categories must be dynamically loaded.
4. A category can be reused across different months.
5. Historical transactions must retain their original category references.
6. Archived categories must remain visible in historical records.
7. Every transaction must have a date and amount.
8. Transactions must belong to an account where applicable.
9. Budget calculations must use actual transactions, not expected transactions.
10. Transfers must not inflate income or expenses.
11. Budget rollover must be independently configurable.
12. Historical monthly snapshots must be protected from accidental modifications.
13. Loan principal and interest must remain separately identifiable.
14. Financial changes must be auditable.
15. The application must support salary changes and additional income sources.

---

# 16. Development Phases

## Phase 1 — Financial Foundation
- Authentication.
- Account management.
- Dynamic categories.
- Income management.
- Expense management.
- Dashboard.

## Phase 2 — Advanced Budgeting
- Monthly budgets.
- Dynamic category allocations.
- Zero-based budgeting.
- Budget rollover.
- Spending limits.
- Alerts.
- Budget templates.

## Phase 3 — Debt Management
- Education loan.
- Interest calculations.
- Repayment history.
- Prepayment tracking.
- Loan reports.

## Phase 4 — Savings and Investments
- Savings goals.
- Emergency fund.
- Mutual funds.
- SIP tracking.
- Investment portfolio.

## Phase 5 — Analytics
- Month closing.
- Historical snapshots.
- Yearly reports.
- Net worth tracking.
- Financial forecasting.
- CSV/Excel exports.

---

# 17. Final Product Requirement

The application must work as a personal financial control center.

The user should be able to:

1. Create any financial category.
2. Add that category to any monthly budget.
3. Set a different amount every month.
4. Record actual transactions against it.
5. See remaining money in real time.
6. Carry forward unused money when desired.
7. Track salary and additional income.
8. Manage loans, savings and investments.
9. Compare historical financial performance.
10. Understand their actual financial position at any moment.

**Design principle:** The application should be configurable, data-driven, transparent and easy to operate. It should not force the user into a predefined budgeting method.