import type { UnknownRecord } from "./api.types";

export type EntityId = string;

export type RecordStatus = "active" | "archived" | "deleted" | string;
export type BudgetStatus = "draft" | "active" | "closed" | string;
export type GoalStatus = "active" | "completed" | "paused" | "cancelled" | string;

export type CategoryType =
  | "income"
  | "expense"
  | "savings"
  | "investment"
  | "debt"
  | "transfer"
  | string;

export type TransactionType =
  | "income"
  | "expense"
  | "transfer"
  | "savings"
  | "investment"
  | "loan-payment"
  | "loan-disbursement"
  | string;

export type AccountType =
  | "savings"
  | "current"
  | "salary"
  | "cash"
  | "wallet"
  | "other"
  | string;

export type LoanType =
  | "education"
  | "home"
  | "personal"
  | "vehicle"
  | "business"
  | "other"
  | string;

export type InvestmentType =
  | "mutual-fund"
  | "sip"
  | "stocks"
  | "fd"
  | "ppf"
  | "nps"
  | "other"
  | string;

export type RecurringFrequency = "daily" | "weekly" | "monthly" | "yearly" | string;
export type BudgetCarryForwardMode = "configured" | "none" | "positive" | "full";

export interface BaseEntity extends UnknownRecord {
  _id: EntityId;
  userId?: EntityId;
  createdAt?: string;
  updatedAt?: string;
  status?: RecordStatus;
}

export interface Account extends BaseEntity {
  name: string;
  type: AccountType;
  openingBalance?: number;
  currentBalance?: number;
  currency?: string;
  description?: string;
  isFavorite?: boolean;
}

export interface Category extends BaseEntity {
  name: string;
  type: CategoryType;
  parentId?: EntityId | null;
  description?: string;
  children?: Category[];
}

export interface Transaction extends BaseEntity {
  type: TransactionType;
  amount: number;
  date: string;
  accountId?: EntityId;
  categoryId?: EntityId;
  toAccountId?: EntityId;
  description?: string;
  notes?: string;
  budgetMonth?: string;
  calendarMonthKey?: string;
  financialPeriodId?: EntityId | null;
}

export interface BudgetAllocation extends UnknownRecord {
  _id?: EntityId;
  categoryId: EntityId;
  plannedAmount: number;
  rolloverMode?: string;
  createdAt?: string;
}

export interface Budget extends BaseEntity {
  month: number;
  year: number;
  periodType?: "calendar" | "financial" | string;
  periodStartDate?: string;
  scheduledEndDate?: string;
  effectiveEndDate?: string;
  timezone?: string;
  approvedCarryForwardTotal?: number;
  status?: BudgetStatus;
  allocations?: BudgetAllocation[];
  totalPlanned?: number;
  totalActual?: number;
  closedAt?: string;
}

export interface BudgetTemplate extends BaseEntity {
  name: string;
  allocations?: BudgetAllocation[];
  description?: string;
}

export interface Loan extends BaseEntity {
  provider: string;
  type?: LoanType;
  principal?: number;
  outstandingPrincipal?: number;
  interestRate?: number;
  emiAmount?: number;
  nextPaymentDate?: string;
}

export interface LoanTransaction extends BaseEntity {
  loanId: EntityId;
  type: string;
  amount: number;
  date: string;
  accountId?: EntityId;
  notes?: string;
}

export interface Investment extends BaseEntity {
  name: string;
  type?: InvestmentType;
  investedAmount?: number;
  currentValue?: number;
}

export interface InvestmentTransaction extends BaseEntity {
  investmentId: EntityId;
  type: string;
  amount: number;
  date: string;
  accountId?: EntityId;
  notes?: string;
}

export interface FinancialGoal extends BaseEntity {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  targetDate?: string;
  status?: GoalStatus;
}

export interface GoalTransaction extends BaseEntity {
  goalId: EntityId;
  type: "contribution" | "withdrawal" | string;
  amount: number;
  date: string;
  accountId?: EntityId;
  notes?: string;
}

export interface RecurringRule extends BaseEntity {
  name: string;
  frequency: RecurringFrequency;
  transaction: Partial<Transaction>;
  nextRunAt?: string;
}

export type DashboardData = UnknownRecord;
export type CalendarData = UnknownRecord;
export type ReportData = UnknownRecord;
export type SystemData = UnknownRecord;
export type HealthData = UnknownRecord;

export type AccountPayload = Partial<Omit<Account, "_id" | "createdAt" | "updatedAt">> &
  UnknownRecord;
export type CategoryPayload = Partial<Omit<Category, "_id" | "createdAt" | "updatedAt">> &
  UnknownRecord;
export type TransactionPayload = Partial<
  Omit<Transaction, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type BudgetPayload = Partial<Omit<Budget, "_id" | "createdAt" | "updatedAt">> &
  UnknownRecord;
export type BudgetAllocationPayload = Partial<BudgetAllocation> & UnknownRecord;
export interface ResetBudgetMonthPayload extends UnknownRecord {
  month?: number;
  year?: number;
  confirm?: boolean;
  dryRun?: boolean;
  reopenBudget?: boolean;
}
export interface CarryForwardBudgetPayload extends UnknownRecord {
  fromMonth?: number;
  fromYear?: number;
  sourceBudgetId?: EntityId;
  fromBudgetId?: EntityId;
  toMonth?: number;
  toYear?: number;
  targetBudgetId?: EntityId;
  toBudgetId?: EntityId;
  mode?: BudgetCarryForwardMode;
  dryRun?: boolean;
}
export type BudgetMaintenanceResult = UnknownRecord;
export type BudgetTemplatePayload = Partial<
  Omit<BudgetTemplate, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type LoanPayload = Partial<Omit<Loan, "_id" | "createdAt" | "updatedAt">> &
  UnknownRecord;
export type LoanTransactionPayload = Partial<
  Omit<LoanTransaction, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type InvestmentPayload = Partial<
  Omit<Investment, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type InvestmentTransactionPayload = Partial<
  Omit<InvestmentTransaction, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type FinancialGoalPayload = Partial<
  Omit<FinancialGoal, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type GoalTransactionPayload = Partial<
  Omit<GoalTransaction, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
export type RecurringRulePayload = Partial<
  Omit<RecurringRule, "_id" | "createdAt" | "updatedAt">
> &
  UnknownRecord;
