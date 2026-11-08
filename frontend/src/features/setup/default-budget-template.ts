import type {
  AccountPayload,
  Budget,
  BudgetAllocationPayload,
  BudgetPayload,
  CategoryPayload,
  FinancialGoalPayload,
} from "@/types/finance.types";

export const defaultBudgetSetup: {
  accounts: AccountPayload[];
  categories: CategoryPayload[];
  budget: BudgetPayload;
  allocations: Array<BudgetAllocationPayload & { categoryName: string }>;
  goal: FinancialGoalPayload;
} = {
  accounts: [
    {
      name: "Salary Bank Account",
      type: "salary",
      openingBalance: 0,
      institution: "Primary Bank",
    },
    {
      name: "Emergency Savings Account",
      type: "savings",
      openingBalance: 0,
      institution: "Separate Savings",
    },
    {
      name: "Cash",
      type: "cash",
      openingBalance: 0,
      institution: "Cash",
    },
    {
      name: "UPI Wallet",
      type: "wallet",
      openingBalance: 0,
      institution: "UPI",
    },
  ],
  categories: [
    {
      name: "Salary",
      type: "income",
      parentId: null,
      description: "Monthly in-hand salary",
    },
    {
      name: "Side Income",
      type: "income",
      parentId: null,
      description: "Freelance or extra income",
    },
    {
      name: "Room Rent",
      type: "expense",
      parentId: null,
      description: "Monthly room rent",
    },
    {
      name: "Food and Groceries",
      type: "expense",
      parentId: null,
      description: "Food and grocery spending",
    },
    {
      name: "Transportation",
      type: "expense",
      parentId: null,
      description: "Travel and commute",
    },
    {
      name: "Mobile and Utilities",
      type: "expense",
      parentId: null,
      description: "Mobile recharge and utilities",
    },
    {
      name: "Personal and Shopping",
      type: "expense",
      parentId: null,
      description: "Personal shopping",
    },
    {
      name: "Technical Learning",
      type: "expense",
      parentId: null,
      description: "Courses, tools, domains, hosting",
    },
    {
      name: "Education Loan Payment",
      type: "expense",
      parentId: null,
      description: "Monthly education loan payment",
    },
    {
      name: "Emergency Savings",
      type: "expense",
      parentId: null,
      description: "Monthly emergency fund saving",
    },
    {
      name: "Medical and Misc Buffer",
      type: "expense",
      parentId: null,
      description: "Medical and unexpected buffer",
    },
  ],
  budget: {
    name: "November 2026 Stability Budget",
    month: 11,
    year: 2026,
    incomeAllocation: 22000,
  },
  allocations: [
    { categoryName: "Room Rent", plannedAmount: 4000, rolloverMode: "none" },
    { categoryName: "Food and Groceries", plannedAmount: 4500, rolloverMode: "none" },
    { categoryName: "Transportation", plannedAmount: 1500, rolloverMode: "none" },
    { categoryName: "Mobile and Utilities", plannedAmount: 700, rolloverMode: "none" },
    { categoryName: "Personal and Shopping", plannedAmount: 1000, rolloverMode: "none" },
    { categoryName: "Technical Learning", plannedAmount: 1000, rolloverMode: "none" },
    { categoryName: "Education Loan Payment", plannedAmount: 5000, rolloverMode: "none" },
    { categoryName: "Emergency Savings", plannedAmount: 2500, rolloverMode: "none" },
    { categoryName: "Medical and Misc Buffer", plannedAmount: 1800, rolloverMode: "none" },
  ],
  goal: {
    name: "Emergency Fund",
    targetAmount: 30000,
    currentAmount: 0,
    monthlyContribution: 2500,
    targetDate: "2027-11-08",
  },
};

export function templateNameKey(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

export function templateCategoryKey(name: unknown, type: unknown) {
  return `${templateNameKey(name)}:${templateNameKey(type)}`;
}

export function findDefaultBudget(budgets: Budget[]) {
  return budgets.find((budget) => {
    const nameMatches = templateNameKey(budget.name) === templateNameKey(defaultBudgetSetup.budget.name);
    const periodMatches =
      Number(budget.month) === Number(defaultBudgetSetup.budget.month) &&
      Number(budget.year) === Number(defaultBudgetSetup.budget.year);

    return nameMatches || periodMatches;
  });
}

export function getTemplateErrorMessage(error: unknown, fallback = "Template import failed.") {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function getDefaultExpenseCategories() {
  return defaultBudgetSetup.categories.filter((category) => category.type === "expense");
}

export function getTemplateImportDescription(created: number, total: number, itemLabel: string) {
  const skipped = Math.max(total - created, 0);
  return `${created} ${itemLabel} added, ${skipped} already existed.`;
}
