# Exact Budget Test Setup

Use this file while testing the website with your profile.

This guide tells you exactly what to enter in each screen. It is based on this test profile:

```text
Age: 22
Monthly CTC: Rs.25,400
Monthly in-hand salary: Rs.22,000
Education loan outstanding: Rs.3,37,000
Education loan interest rate: 10%
Education loan monthly target: Rs.5,000
Emergency fund target: Rs.30,000
Room rent: Rs.4,000
Testing month: November 2026
Testing date: 2026-11-08
```

For this test, enter amounts as plain numbers. Do not type `Rs.`, commas, or currency symbols inside amount fields.

Correct:

```text
22000
```

Wrong:

```text
Rs.22,000
22,000
```

## Before You Start

Use a fresh test account or clean database if possible.

If old test data already exists, the app may reject duplicate records. For example, the backend only allows one budget for the same month and year.

The exact test month in this guide is:

| Field | Value |
| --- | --- |
| Month | 11 |
| Year | 2026 |
| Date for first transactions | 2026-11-08 |
| Emergency fund target date | 2027-11-08 |

Important: Do not create both a `savings` transaction and a `transfer` transaction for the same Rs.2,500 emergency saving. In this test, use only the `savings` transaction because the Budget screen counts `savings` transactions in budget performance.

## Step 1: Accounts

Open `Accounts`, then create these accounts one by one.

The account form has these fields:

```text
Name
Type
Opening balance
Institution
```

### Account 1

| Field | Fill exactly |
| --- | --- |
| Name | Salary Bank Account |
| Type | salary |
| Opening balance | 0 |
| Institution | Primary Bank |

### Account 2

| Field | Fill exactly |
| --- | --- |
| Name | Emergency Savings Account |
| Type | savings |
| Opening balance | 0 |
| Institution | Separate Savings |

### Account 3

| Field | Fill exactly |
| --- | --- |
| Name | Cash |
| Type | cash |
| Opening balance | 0 |
| Institution | Cash |

### Account 4

| Field | Fill exactly |
| --- | --- |
| Name | UPI Wallet |
| Type | wallet |
| Opening balance | 0 |
| Institution | UPI |

Do not create an education loan inside `Accounts`. The loan belongs in the `Loans` section.

## Step 2: Categories

Open `Categories`, then create these categories one by one.

The category form has these fields:

```text
Name
Type
Parent
Description
```

For every category below, set:

```text
Parent: No parent
```

### Income Categories

| Name | Type | Parent | Description |
| --- | --- | --- | --- |
| Salary | income | No parent | Monthly in-hand salary |
| Side Income | income | No parent | Freelance or extra income |

### Budget Categories

Create all of these as `expense` type for this website test. The current Budget screen shows expense categories for allocation.

| Name | Type | Parent | Description |
| --- | --- | --- | --- |
| Room Rent | expense | No parent | Monthly room rent |
| Food and Groceries | expense | No parent | Food and grocery spending |
| Transportation | expense | No parent | Travel and commute |
| Mobile and Utilities | expense | No parent | Mobile recharge and utilities |
| Personal and Shopping | expense | No parent | Personal shopping |
| Technical Learning | expense | No parent | Courses, tools, domains, hosting |
| Education Loan Payment | expense | No parent | Monthly education loan payment |
| Emergency Savings | expense | No parent | Monthly emergency fund saving |
| Medical and Misc Buffer | expense | No parent | Medical and unexpected buffer |

Why `Education Loan Payment` and `Emergency Savings` are entered as `expense` here:

- The financial meaning is debt and savings.
- The current Budget page filters allocation categories as expenses.
- The transaction type will still be `loan-payment` or `savings` later.
- This keeps the Budget page test clean and complete.

## Step 3: Budget

Open `Budgets`.

### Create Budget

Use this exact form data:

| Field | Fill exactly |
| --- | --- |
| Name | November 2026 Stability Budget |
| Month | 11 |
| Year | 2026 |
| Income allocation | 22000 |

Click `Create budget`.

After creating it, select `November 2026 Stability Budget` from the budget list.

### Add Budget Allocations

In `Add allocation`, add these rows one by one.

For every row, set:

```text
Rollover: none
```

| Category | Planned amount | Rollover |
| --- | ---: | --- |
| Room Rent | 4000 | none |
| Food and Groceries | 4500 | none |
| Transportation | 1500 | none |
| Mobile and Utilities | 700 | none |
| Personal and Shopping | 1000 | none |
| Technical Learning | 1000 | none |
| Education Loan Payment | 5000 | none |
| Emergency Savings | 2500 | none |
| Medical and Misc Buffer | 1800 | none |
| Total | 22000 |  |

After all allocations are added, the Budget page should show:

| Stat | Expected value |
| --- | ---: |
| Planned | Rs.22,000 |
| Unallocated | Rs.0 |

Actual spent will remain Rs.0 until you add transactions in the Activity page.

## Step 4: Education Loan

Open `Loans`.

The loan form has these fields:

```text
Bank / provider
Type
Sanctioned amount
Principal outstanding
Interest rate
EMI amount
```

Fill it exactly like this:

| Field | Fill exactly |
| --- | --- |
| Bank / provider | Education Loan Provider |
| Type | education |
| Sanctioned amount | 280000 |
| Principal outstanding | 337000 |
| Interest rate | 10 |
| EMI amount | 5000 |

Click `Create loan`.

Note: The current website form does not show a `Disbursed amount` field, so do not look for it while testing this screen.

## Step 5: Savings Goal

Open `Goals`.

The goal form has these fields:

```text
Name
Target amount
Current saved
Target date
```

Fill it exactly like this:

| Field | Fill exactly |
| --- | --- |
| Name | Emergency Fund |
| Target amount | 30000 |
| Current saved | 0 |
| Target date | 2027-11-08 |

Click `Create goal`.

For this test, `Current saved` starts at `0`. The Activity savings transaction will test the transaction and budget calculation. If the backend later connects savings transactions directly to goals, this guide can be updated.

## Step 6: Optional Investment Test

Your current plan does not require aggressive investing. If you only want to test your real budget flow, skip this section.

If you want to test the `Investments` screen without affecting money totals much, open `Investments` and create this placeholder:

| Field | Fill exactly |
| --- | --- |
| Name | Future SIP Plan |
| Type | sip |
| Invested amount | 0 |
| Current value | 0 |
| Platform | Not started |

Click `Create investment`.

## Step 7: Activity Transactions

Open `Activity`.

Add these transactions one by one. Use the same date for all first-month test entries:

```text
Date: 2026-11-08
Account: Salary Bank Account
```

### Transaction 1: Salary

| Field | Fill exactly |
| --- | --- |
| Type | income |
| Amount | 22000 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Salary |
| Description | November salary received |

### Transaction 2: Room Rent

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 4000 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Room Rent |
| Description | November room rent |

### Transaction 3: Food And Groceries

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 4500 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Food and Groceries |
| Description | Monthly food and groceries |

### Transaction 4: Transportation

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 1500 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Transportation |
| Description | Monthly commute |

### Transaction 5: Mobile And Utilities

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 700 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Mobile and Utilities |
| Description | Mobile and utility bills |

### Transaction 6: Personal And Shopping

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 1000 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Personal and Shopping |
| Description | Personal shopping limit |

### Transaction 7: Technical Learning

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 1000 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Technical Learning |
| Description | Technical learning budget |

### Transaction 8: Education Loan Payment

| Field | Fill exactly |
| --- | --- |
| Type | loan-payment |
| Amount | 5000 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Education Loan Payment |
| Description | Education loan monthly payment |

### Transaction 9: Emergency Saving

| Field | Fill exactly |
| --- | --- |
| Type | savings |
| Amount | 2500 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Emergency Savings |
| Description | Emergency fund monthly saving |

Do not add a transfer for this same Rs.2,500 during this test.

### Transaction 10: Medical And Misc Buffer

| Field | Fill exactly |
| --- | --- |
| Type | expense |
| Amount | 1800 |
| Date | 2026-11-08 |
| Account | Salary Bank Account |
| Category | Medical and Misc Buffer |
| Description | Medical and miscellaneous buffer |

## Step 8: Recurring Rules

Open `Recurring`.

Use this section only after you have tested one-time transactions. Recurring rules are for future months.

For every rule below:

```text
Frequency: monthly
Next run: 2026-12-01
Account: Salary Bank Account
```

### Rule 1: Monthly Salary

| Field | Fill exactly |
| --- | --- |
| Rule name | Monthly Salary |
| Frequency | monthly |
| Next run | 2026-12-01 |
| Transaction type | income |
| Amount | 22000 |
| Account | Salary Bank Account |
| Category | Salary |
| Description | Monthly salary received |

### Rule 2: Room Rent

| Field | Fill exactly |
| --- | --- |
| Rule name | Room Rent |
| Frequency | monthly |
| Next run | 2026-12-01 |
| Transaction type | expense |
| Amount | 4000 |
| Account | Salary Bank Account |
| Category | Room Rent |
| Description | Monthly room rent |

### Rule 3: Education Loan Payment

| Field | Fill exactly |
| --- | --- |
| Rule name | Education Loan Payment |
| Frequency | monthly |
| Next run | 2026-12-01 |
| Transaction type | loan-payment |
| Amount | 5000 |
| Account | Salary Bank Account |
| Category | Education Loan Payment |
| Description | Monthly education loan payment |

### Rule 4: Emergency Fund Saving

| Field | Fill exactly |
| --- | --- |
| Rule name | Emergency Fund Saving |
| Frequency | monthly |
| Next run | 2026-12-01 |
| Transaction type | savings |
| Amount | 2500 |
| Account | Salary Bank Account |
| Category | Emergency Savings |
| Description | Monthly emergency fund saving |

### Rule 5: Technical Learning

| Field | Fill exactly |
| --- | --- |
| Rule name | Technical Learning |
| Frequency | monthly |
| Next run | 2026-12-01 |
| Transaction type | expense |
| Amount | 1000 |
| Account | Salary Bank Account |
| Category | Technical Learning |
| Description | Monthly technical learning budget |

Do not create recurring rules for food, transport, shopping, or medical buffer in this test. Those are better tested as actual transactions because the amounts can change.

## Step 9: What You Should See After Testing

After completing accounts, categories, budget, loan, goal, and the 10 Activity transactions, check these screens.

### Home

Expected Home stats:

| Stat | Expected value |
| --- | ---: |
| Available cash | Rs.0 |
| Received income | Rs.22,000 |
| Expenses | Rs.14,500 |
| Budget remaining | Rs.0 |
| Net worth | Around -Rs.3,37,000 |
| Savings rate | Around 11.4% |

Why expenses are Rs.14,500:

```text
4000 + 4500 + 1500 + 700 + 1000 + 1000 + 1800 = 14500
```

The Home `Expenses` card shows consumption expenses only. Loan payment and savings are shown separately in backend summaries and budget performance.

### Budgets

Expected Budget stats:

| Stat | Expected value |
| --- | ---: |
| Planned | Rs.22,000 |
| Actual spent | Rs.22,000 |
| Remaining | Rs.0 |
| Utilization | 100% |

### Activity

Expected transaction totals:

| Type | Expected value |
| --- | ---: |
| income | Rs.22,000 |
| expense | Rs.14,500 |
| savings | Rs.2,500 |
| loan-payment | Rs.5,000 |

### Accounts

Expected account result after all 10 transactions:

| Account | Expected balance |
| --- | ---: |
| Salary Bank Account | Rs.0 |
| Emergency Savings Account | Rs.0 |
| Cash | Rs.0 |
| UPI Wallet | Rs.0 |

This is expected for this specific budget test because emergency saving is entered as a `savings` transaction, not as a transfer into `Emergency Savings Account`.

### Loans

Expected loan result:

| Stat | Expected value |
| --- | ---: |
| Total outstanding | Rs.3,37,000 |
| Active loans | 1 |

The Activity `loan-payment` transaction tests monthly cash flow and budget tracking. It does not automatically reduce the loan principal in the current UI flow.

### Goals

Expected goal result:

| Goal | Expected value |
| --- | ---: |
| Emergency Fund target | Rs.30,000 |
| Current saved | Rs.0 |

The Activity `savings` transaction tests savings flow. It does not automatically update the goal amount in the current UI flow.

## Step 10: Quick Testing Checklist

Use this checklist while testing.

| Step | Expected result |
| --- | --- |
| Create 4 accounts | Accounts list shows 4 accounts |
| Create 11 categories | Category tree shows all categories |
| Create November 2026 budget | Budget list shows `November 2026 Stability Budget` |
| Add 9 allocations | Planned total becomes Rs.22,000 |
| Create education loan | Loans page shows 1 active loan |
| Create emergency fund goal | Goals page shows Rs.30,000 target |
| Add 10 transactions | Activity list shows 10 records |
| Open Home | Income Rs.22,000, expenses Rs.14,500 |
| Open Budgets | Utilization 100% |
| Open Reports | Net worth should include the education loan liability |

## If Something Looks Wrong

Use these checks:

- If budget categories do not appear, confirm you created them as `expense`.
- If the budget already exists error appears, delete old test data or use a clean database.
- If account balance is not Rs.0 after all transactions, check whether you entered all 10 transactions exactly once.
- If budget actual spent is less than Rs.22,000, check the category selected on loan-payment and savings transactions.
- If Home expenses show Rs.14,500, that is correct. Home expenses are consumption expenses only.
- If Net worth is negative, that is expected because the education loan is larger than current assets in this test.

