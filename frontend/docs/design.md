# Personal Finance Manager — Frontend Architecture

## 1. Project Overview

Build a private, single-user Personal Finance Manager web application.

The application will primarily be accessed through mobile browsers. The desktop experience should be responsive, but mobile usability is the primary design requirement.

### Main objectives

- Record income, expenses, and transfers quickly.
- Monitor daily and monthly spending.
- Manage dynamic categories and budgets.
- Track accounts, loans, investments, and savings.
- View financial reports and historical records.
- Keep the interface simple, practical, and data-focused.

The application should prioritize UX, accessibility, speed, and clarity over visual decoration.

---

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| Vite | Development server and build tool |
| React | Frontend framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| shadcn/ui | UI components |
| REST API | Backend communication |
| Native Fetch API | HTTP requests |
| React Hooks | Local and shared application state |

### Technology restrictions

- Use React with TypeScript.
- Use Vite, not Next.js.
- Use Tailwind CSS for styling.
- Use shadcn/ui as the only UI component system.
- Do not install another component library.
- Do not use Material UI, Ant Design, Bootstrap, or Chakra UI.
- Do not introduce Redux, Zustand, or React Query.
- Use native Fetch API for backend communication.
- Use React Context only when shared state is genuinely required.
- Avoid unnecessary dependencies.
- Do not create a separate design system library.

Use shadcn/ui components as the foundation and customize them through Tailwind classes.

---

## 3. Mobile-First UX Strategy

### Primary navigation

Use a fixed bottom navigation bar on mobile.

The primary navigation should contain five destinations:

1. Home
2. Activity
3. Budgets
4. Accounts
5. More

The More section should provide access to:

- Categories
- Loans
- Investments
- Savings Goals
- Reports
- Settings

### Mobile layout

- Fixed bottom navigation.
- Compact top header.
- Main content with comfortable touch spacing.
- Floating or prominent Add Transaction action.
- Full-screen forms on small screens.
- Bottom sheets for short contextual actions.
- Avoid horizontal scrolling.
- Tables should become readable stacked lists or cards on mobile.

### Desktop layout

- Sidebar navigation.
- Header with page title and contextual actions.
- Main content area with a reasonable maximum width.
- Reuse the same components and business logic as mobile.

Do not build separate mobile and desktop applications.

---

## 4. Application Screens

### Screen 1: Home / Overview

Purpose: Give the user an immediate understanding of their financial position.

Display:

- Available account balance.
- Monthly income.
- Monthly expenses.
- Remaining monthly budget.
- Savings summary.
- Upcoming payments.
- Recent transactions.

Interactions:

- Change reporting period.
- Open transaction details.
- Navigate to budget details.
- Add income, expense, or transfer.
- View financial warnings.

Avoid unnecessary charts and decorative widgets.

### Screen 2: Activity / Transactions

Purpose: Manage all financial transactions.

Features:

- Transaction history.
- Search by description.
- Filter by transaction type.
- Filter by category.
- Filter by account.
- Date range filter.
- Edit transaction.
- Delete transaction.
- CSV export.

Transaction types:

- Income
- Expense
- Transfer
- Savings
- Investment
- Loan payment

Important: Savings contributions, investment purchases, and transfers must not automatically be counted as ordinary consumption expenses. Their accounting classification must come from the backend.

### Screen 3: Add / Edit Transaction

This is one of the most important application interactions.

Use a simple form with:

- Transaction type.
- Amount.
- Category.
- Account.
- Date.
- Description.
- Optional notes.

UX requirements:

- Show only relevant fields for the selected transaction type.
- Load categories dynamically from the API.
- Load accounts dynamically from the API.
- Validate amount and required fields.
- Preserve entered values when validation fails.
- Provide clear saving and error states.
- Prevent accidental duplicate submissions.

On mobile, use a full-screen form rather than a cramped desktop modal.

### Screen 4: Budgets

Purpose: Help the user control monthly spending.

Display:

- Selected month.
- Total planned budget.
- Total actual spending.
- Remaining budget.
- Category-wise budget allocation.
- Spending progress.

Interactions:

- Change month.
- Create budget.
- Edit allocation.
- Add or remove category allocation.
- View category transactions.
- Copy a previous month's budget.
- Configure rollover rules.

All categories and budget allocations must be fetched dynamically.

### Screen 5: Accounts

Purpose: Track available money across financial accounts.

Features:

- Account list.
- Account name.
- Account type.
- Current balance.
- Opening balance.
- Transaction history.
- Add account.
- Edit account.
- Archive account.

Account types should be configurable or supported by backend data rather than fixed frontend assumptions.

### Screen 6: Loans

Purpose: Track outstanding liabilities and repayments.

Display:

- Loan provider.
- Original principal.
- Outstanding principal.
- Accrued/unpaid interest.
- Interest rate.
- EMI amount.
- Next payment date.
- Payment history.

Provide separate fields for principal repayment and interest payment.

### Screen 7: Categories

Purpose: Manage user-created financial categories.

Features:

- Create category.
- Edit category.
- Archive category.
- Parent category.
- Subcategory.
- Category type.
- Search and filtering.

Never hardcode category names or category options in frontend components.

### Screen 8: Reports

Purpose: Provide a clear understanding of financial history.

Reports:

- Income vs expenses.
- Monthly cash flow.
- Category-wise spending.
- Savings rate.
- Net worth.
- Loan repayment history.
- Investment summary.

Allow date range selection and CSV export.

The backend owns all financial calculations. The frontend only displays returned values.

### Screen 9: Investments and Savings Goals

Purpose: Track long-term financial progress.

Investments:

- Investment name.
- Investment type.
- Invested amount.
- Current value, when available.
- Investment history.

Savings goals:

- Goal name.
- Target amount.
- Current saved amount.
- Target date.
- Contribution history.
- Progress percentage.

### Screen 10: Settings

Features:

- Profile.
- Change password.
- Currency preference.
- Timezone.
- Default dashboard period.
- CSV export.
- Backup information.
- Logout.

Default currency: INR.

Default timezone: Asia/Kolkata.

---

## 5. Quick Transaction UX

The Add Transaction action should be accessible from the main application navigation.

The user should be able to:

1. Tap Add.
2. Select Income, Expense, or Transfer.
3. Enter the amount.
4. Select the required account and category.
5. Save.

Keep the common transaction workflow short.

Use contextual forms so the application does not show irrelevant fields.

---

## 6. Frontend Folder Structure

Use feature-based organization without unnecessary abstraction.

```text
src/
├── app/
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
│
├── layouts/
│   ├── AppLayout.tsx
│   ├── MobileNavigation.tsx
│   ├── DesktopSidebar.tsx
│   └── AppHeader.tsx
│
├── components/
│   ├── ui/
│   ├── shared/
│   │   ├── PageHeader.tsx
│   │   ├── EmptyState.tsx
│   │   ├── LoadingState.tsx
│   │   ├── ErrorState.tsx
│   │   └── ConfirmDialog.tsx
│   └── forms/
│
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── pages/
│   │
│   ├── transactions/
│   ├── budgets/
│   ├── accounts/
│   ├── categories/
│   ├── loans/
│   ├── investments/
│   ├── goals/
│   ├── reports/
│   └── settings/
│
├── hooks/
│   ├── useAuth.ts
│   └── useMediaQuery.ts
│
├── services/
│   ├── api.ts
│   ├── auth.service.ts
│   └── endpoints.ts
│
├── contexts/
│   └── AuthContext.tsx
│
├── types/
│   ├── api.types.ts
│   ├── transaction.types.ts
│   ├── budget.types.ts
│   └── account.types.ts
│
├── lib/
│   ├── utils.ts
│   ├── formatters.ts
│   └── validators.ts
│
├── styles/
│   └── globals.css
│
└── main.tsx
```

### Folder responsibilities

- `app/`: Application initialization and route configuration.
- `layouts/`: Responsive application navigation and layout.
- `components/ui/`: shadcn/ui generated components.
- `components/shared/`: Reusable application-level components.
- `features/`: Feature-specific pages, components, hooks, and API services.
- `services/`: Shared API client and endpoint configuration.
- `contexts/`: Only genuinely global state.
- `types/`: Shared TypeScript definitions.
- `lib/`: Formatting, validation, and utility functions.

Do not create files simply to fill the folder structure. Add them when required.

---

## 7. Responsive Design Rules

### Mobile first

Design and test at these viewport widths:

- 360px
- 375px
- 390px
- 430px

Then test tablet and desktop layouts.

### Interaction rules

- Minimum comfortable touch target: approximately 44px.
- Avoid tiny icon-only buttons without accessible labels.
- Keep primary actions within easy reach.
- Use readable font sizes.
- Keep forms vertically organized.
- Avoid unnecessary animations.
- Do not force users to use hover interactions.
- Use appropriate keyboard types for numeric inputs.
- Respect mobile safe-area insets.
- Support browser zoom and accessible focus states.

### Responsive behavior

| Component | Mobile | Desktop |
|---|---|---|
| Navigation | Bottom bar | Sidebar |
| Transaction list | Stacked rows | Table |
| Forms | Full screen | Dialog or page |
| Filters | Collapsible sheet | Inline controls |
| Summary cards | Compact vertical layout | Grid |
| Quick Add | Floating/prominent action | Header action |

---

## 8. Dynamic Data Requirements

The frontend must not contain hardcoded financial data.

Never hardcode:

- Categories.
- Accounts.
- Budget allocations.
- Transaction records.
- Loan balances.
- Investment values.
- Dashboard statistics.
- Currency balances.
- User-specific financial rules.

Use backend APIs for all financial records and calculated values.

Static UI configuration is allowed for:

- Navigation labels.
- Form labels.
- Component variants.
- Empty-state messages.
- General display preferences.

### API architecture

Use a shared native Fetch API client.

Responsibilities:

- Base URL configuration.
- JWT authentication handling.
- JSON request and response handling.
- Error normalization.
- Request cancellation where appropriate.
- Consistent response typing.

Feature-specific API calls should stay inside their respective feature service folders.

Do not place API calls directly inside large UI components.

---

## 9. State Management

Use the simplest appropriate state management.

- React `useState` for local form and component state.
- React `useReducer` for complex local workflows.
- React Context for authentication and genuinely global state.
- Fetch data when required by the screen.
- Avoid duplicating server data in multiple global contexts.
- Do not introduce Redux or Zustand without a demonstrated requirement.

The backend remains the source of truth.

---

## 10. UX States

Every data-driven screen must handle:

1. Initial loading.
2. Empty data.
3. Successful data.
4. API error.
5. Saving or updating.
6. Validation errors.
7. Network failure.

Examples:

- No transactions: Show a useful empty state with an Add Transaction action.
- No budget: Offer to create a budget.
- No accounts: Guide the user to add their first account.
- API failure: Show a retry action.
- Successful save: Show confirmation and refresh relevant data.

Do not display fake financial records as fallback data.

---

## 11. Security and Authentication UX

- Provide a login screen.
- No public registration.
- Use the backend authentication API.
- Protect authenticated application routes.
- Never store the user's password.
- Never expose JWT secrets in frontend environment variables.
- Handle expired authentication sessions.
- Do not log financial records or authentication tokens.
- Use secure, HttpOnly, SameSite cookies if the backend supports cookie-based authentication.

If bearer tokens are used instead, document the storage and XSS risks before choosing browser storage.

---

## 12. Development Phases

### Phase 1 — Foundation

- Initialize Vite React TypeScript.
- Configure Tailwind CSS.
- Initialize shadcn/ui.
- Set up application layouts.
- Implement mobile navigation.
- Implement routing and authentication.
- Create shared loading, error, and empty states.

### Phase 2 — Core Financial Operations

- Overview.
- Transactions.
- Add/Edit Transaction.
- Categories.
- Accounts.

### Phase 3 — Financial Planning

- Budgets.
- Loan management.
- Savings goals.
- Investments.

### Phase 4 — Analytics and Utilities

- Reports.
- Financial summaries.
- CSV exports.
- Settings.
- Responsive refinements.

---

## 13. Acceptance Criteria

The frontend is ready when:

- The application works comfortably on a mobile browser.
- All primary actions are accessible without desktop interaction patterns.
- Transaction creation is quick and reliable.
- Categories and budgets are fully dynamic.
- No financial data is hardcoded.
- Backend calculations are displayed without being independently recalculated.
- Loading, empty, error, and success states are implemented.
- Forms are validated and accessible.
- Desktop layouts remain usable.
- No unnecessary UI libraries or state management dependencies are introduced.

## Final Product Direction

Build a minimal, mobile-first financial utility.

The interface should feel like a practical tool for managing money, not a financial analytics showcase.

Prioritize:

1. Fast expense entry.
2. Clear remaining budget.
3. Accurate account balances.
4. Easy transaction history.
5. Simple financial reports.

**Design principle: Every screen must help the user complete a financial task or understand their financial position. If a component does neither, do not add it.**