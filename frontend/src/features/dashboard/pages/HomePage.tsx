import { Link } from "react-router-dom";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { ProgressBar, StatCard } from "@/components/shared/stat-card";
import {
  asRecord,
  formatCurrency,
  formatDate,
  formatPercent,
  getArray,
  getNumber,
  getString,
} from "@/lib/formatters";
import type { UnknownRecord } from "@/types/api.types";
import type { Transaction } from "@/types/finance.types";
import {
  useDashboardFinancialHealth,
  useDashboardOverview,
} from "@/features/api-hooks";

export function HomePage() {
  const overview = useDashboardOverview();
  const health = useDashboardFinancialHealth();

  if (overview.isLoading) return <LoadingState label="Loading overview" />;

  if (overview.isError) {
    return (
      <ErrorState
        error={overview.error}
        title="Could not load overview"
        onRetry={() => void overview.refetch()}
      />
    );
  }

  if (!overview.data) {
    return (
      <EmptyState
        title="No overview data yet"
        description="Create accounts, categories, budgets, and transactions to populate your dashboard."
      />
    );
  }

  const recentTransactions = getArray<Transaction>(overview.data, "recentTransactions");
  const categoryRows = getArray<UnknownRecord>(asRecord(overview.data).expenses, "byCategory");
  const warnings = getArray<UnknownRecord>(health.data, "warnings");
  const budgetUtilization = getNumber(overview.data, "budget.utilization");

  return (
    <div className="page-stack">
      <PageHeader
        title="Home"
        description="Current month position, budget progress, recent transactions, and warnings."
        action={
          <Link className="button button--primary" to="/activity">
            Add transaction
          </Link>
        }
      />

      <section className="stats-grid" aria-label="Financial summary">
        <StatCard
          label="Available cash"
          value={formatCurrency(getNumber(overview.data, "cashFlow.accountCashBalance"))}
          hint="Across active accounts"
        />
        <StatCard
          label="Received income"
          value={formatCurrency(getNumber(overview.data, "income.received"))}
          hint="This month"
          tone="good"
        />
        <StatCard
          label="Expenses"
          value={formatCurrency(getNumber(overview.data, "expenses.total"))}
          hint="Consumption only"
        />
        <StatCard
          label="Budget remaining"
          value={formatCurrency(getNumber(overview.data, "budget.remaining"))}
          hint={formatPercent(budgetUtilization)}
          tone={budgetUtilization >= 100 ? "danger" : budgetUtilization >= 80 ? "warning" : "default"}
        />
        <StatCard
          label="Net worth"
          value={formatCurrency(getNumber(overview.data, "netWorth.netWorth"))}
          hint="Assets minus liabilities"
        />
        <StatCard
          label="Savings rate"
          value={formatPercent(getNumber(overview.data, "savings.rate"))}
          hint={formatCurrency(getNumber(overview.data, "savings.total"))}
          tone="good"
        />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle
            title="Budget"
            description="Backend-calculated utilization for the selected period."
          />
          {asRecord(overview.data).budget ? (
            <div className="budget-panel">
              <div>
                <span>Spent</span>
                <strong>{formatCurrency(getNumber(overview.data, "budget.spent"))}</strong>
              </div>
              <div>
                <span>Allocated</span>
                <strong>{formatCurrency(getNumber(overview.data, "budget.allocated"))}</strong>
              </div>
              <ProgressBar label="Budget utilization" value={budgetUtilization} />
              <small>{formatCurrency(getNumber(overview.data, "budget.unallocated"))} unallocated</small>
            </div>
          ) : (
            <EmptyState
              title="No budget for this month"
              description="Create a monthly budget to track planned vs actual spending."
              action={
                <Link className="button button--secondary" to="/budgets">
                  Open budgets
                </Link>
              }
            />
          )}
        </Surface>

        <Surface>
          <SectionTitle title="Financial health" description="Warnings from backend checks." />
          {health.isLoading ? <LoadingState label="Checking health" /> : null}
          {health.isError ? (
            <ErrorState error={health.error} title="Could not load health checks" />
          ) : null}
          {!health.isLoading && !health.isError && warnings.length === 0 ? (
            <EmptyState title="No warnings" description="No financial health warnings returned." />
          ) : null}
          <div className="warning-list">
            {warnings.map((warning, index) => (
              <article className="warning-item" key={`${getString(warning, "type")}-${index}`}>
                <strong>{getString(warning, "message", "Review financial warning")}</strong>
                <span>{getString(warning, "type")}</span>
              </article>
            ))}
          </div>
        </Surface>
      </div>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Recent transactions" />
          {recentTransactions.length === 0 ? (
            <EmptyState title="No transactions yet" description="Add your first transaction from Activity." />
          ) : (
            <div className="list-stack">
              {recentTransactions.map((transaction) => (
                <article className="list-row" key={transaction._id}>
                  <span>
                    <strong>{transaction.description || transaction.type}</strong>
                    <small>{formatDate(transaction.date)} - {transaction.type}</small>
                  </span>
                  <b>{formatCurrency(transaction.amount)}</b>
                </article>
              ))}
            </div>
          )}
        </Surface>

        <Surface>
          <SectionTitle title="Category spending" />
          {categoryRows.length === 0 ? (
            <EmptyState title="No category spending" description="Expense categories will appear here after transactions." />
          ) : (
            <div className="list-stack">
              {categoryRows.slice(0, 8).map((row) => (
                <article className="list-row" key={getString(row, "categoryId")}>
                  <span>
                    <strong>{getString(row, "categoryName", "Uncategorised")}</strong>
                    <small>{getString(row, "categoryId")}</small>
                  </span>
                  <b>{formatCurrency(getNumber(row, "total"))}</b>
                </article>
              ))}
            </div>
          )}
        </Surface>
      </div>
    </div>
  );
}
