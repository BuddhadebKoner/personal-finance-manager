import { Link, useNavigate } from "react-router-dom";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { ProgressBar, StatCard } from "@/components/shared/stat-card";
import { BarChart, type BarChartDatum } from "@/components/ui/bar-chart";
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
  useDashboardOverview,
} from "@/features/api-hooks";

// ---------------------------------------------------------------------------
// Inline pie chart — no new dependencies, pure SVG
// ---------------------------------------------------------------------------

interface PieSlice {
  id: string;
  label: string;
  value: number;
  displayValue: string;
  color: string;
  percentage: number;
}

function CategoryPieChart({
  slices,
  onSelect,
}: {
  slices: PieSlice[];
  onSelect: (slice: PieSlice) => void;
}) {
  if (slices.length === 0) return null;

  const SIZE = 160;
  const R = 60;
  const CX = SIZE / 2;
  const CY = SIZE / 2;

  // Build SVG arc paths
  const total = slices.reduce((s, sl) => s + sl.value, 0);
  let cumAngle = -Math.PI / 2; // start at 12 o'clock

  const paths = slices.map((sl) => {
    const fraction = total > 0 ? sl.value / total : 1 / slices.length;
    const angle = fraction * 2 * Math.PI;
    const startAngle = cumAngle;
    const endAngle = cumAngle + angle;
    cumAngle = endAngle;

    const x1 = CX + R * Math.cos(startAngle);
    const y1 = CY + R * Math.sin(startAngle);
    const x2 = CX + R * Math.cos(endAngle);
    const y2 = CY + R * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;

    // Mid-angle label position (outside the pie)
    const midAngle = startAngle + angle / 2;
    const labelR = R + 18;
    const lx = CX + labelR * Math.cos(midAngle);
    const ly = CY + labelR * Math.sin(midAngle);

    return {
      d: `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      color: sl.color,
      lx,
      ly,
      sl,
    };
  });

  return (
    <div className="category-pie-wrap">
      {/* Pie SVG */}
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        style={{ flexShrink: 0 }}
        role="img"
        aria-label="Expense distribution by category"
      >
        {paths.map(({ d, color, sl }) => (
          <path
            key={sl.id}
            d={d}
            fill={color}
            stroke="var(--surface-bg, #1a1a1a)"
            strokeWidth="1.5"
            role="button"
            tabIndex={0}
            aria-label={`${sl.label}: ${sl.displayValue}`}
            onClick={() => onSelect(sl)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(sl);
              }
            }}
          />
        ))}
      </svg>

      {/* Legend */}
      <ul className="category-pie-legend" role="list">
        {slices.map((sl) => (
          <li key={sl.id} className="category-pie-legend__item">
            <button type="button" onClick={() => onSelect(sl)}>
              <span
                className="category-pie-legend__swatch"
                style={{ background: sl.color }}
                aria-hidden="true"
              />
              <span className="category-pie-legend__label">{sl.label}</span>
              <span className="category-pie-legend__value">{sl.displayValue}</span>
              <span className="category-pie-legend__pct">
                {Math.round(sl.percentage)}%
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers (unchanged from original)
// ---------------------------------------------------------------------------

const chartColors = [
  "oklch(44% 0.1 155)",
  "oklch(52% 0.1 80)",
  "oklch(48% 0.18 27)",
  "oklch(42% 0.08 245)",
  "oklch(52% 0.08 300)",
  "oklch(50% 0.08 35)",
  "oklch(46% 0.06 190)",
  "oklch(38% 0.04 0)",
];

function categoryIcon(row: UnknownRecord) {
  return getString(row, "icon") || getString(row, "categoryName", "?").slice(0, 1).toUpperCase();
}

function categoryLink(row: UnknownRecord, period: UnknownRecord) {
  const categoryId = getString(row, "categoryId");
  const month = getNumber(period, "month");
  const year = getNumber(period, "year");
  const params = new URLSearchParams({
    type: "expense",
    month: String(month),
    year: String(year),
  });
  if (categoryId) params.set("categoryId", categoryId);
  return `/transactions?${params.toString()}`;
}

// ---------------------------------------------------------------------------
// HomePage
// ---------------------------------------------------------------------------

export function HomePage() {
  const navigate = useNavigate();
  const overview = useDashboardOverview();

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

  // ── data extraction (unchanged) ──────────────────────────────────────────
  const recentTransactions = getArray<Transaction>(overview.data, "recentTransactions");
  const categoryRows = getArray<UnknownRecord>(asRecord(overview.data).expenses, "byCategory");
  const period = asRecord(asRecord(overview.data).period);
  const survivalBudget = asRecord(asRecord(overview.data).dailySurvivalBudget);
  const accounts = getArray<UnknownRecord>(asRecord(overview.data).accountsOverview, "accounts");
  const financialHealth = asRecord(asRecord(overview.data).financialHealth);
  const warnings = getArray<UnknownRecord>(financialHealth, "warnings");
  const budgetUtilization = getNumber(overview.data, "budget.utilization");
  const totalExpenses = getNumber(overview.data, "expenses.total");

  // ── survival-budget chart (unchanged data) ───────────────────────────────
  const sortedCategoryRows = [...categoryRows].sort((a, b) => getNumber(b, "total") - getNumber(a, "total"));

  // Pie chart slices
  const pieSlices: PieSlice[] = sortedCategoryRows.slice(0, 8).map((row, index) => ({
    id: getString(row, "categoryId", `category-${index}`),
    label: `${categoryIcon(row)} ${getString(row, "categoryName", "Uncategorised")}`,
    value: getNumber(row, "total"),
    displayValue: formatCurrency(getNumber(row, "total")),
    percentage: getNumber(row, "percentage"),
    color: getString(row, "color") || chartColors[index % chartColors.length],
  }));

  const handleCategorySelect = (slice: PieSlice) => {
    const row = sortedCategoryRows.find((candidate, index) => {
      const id = getString(candidate, "categoryId", `category-${index}`);
      return id === slice.id;
    });
    if (row) navigate(categoryLink(row, period));
  };

  const survivalAvailable = Math.max(0, getNumber(survivalBudget, "availableUpiBalance"));
  const survivalSpent = Math.max(0, getNumber(survivalBudget, "totalSpentDuringPlanningPeriod"));
  const survivalDailyLimit = Math.max(0, getNumber(survivalBudget, "suggestedDailyLimit"));
  const survivalProjected = Math.max(0, getNumber(survivalBudget, "projectedEndBalance"));
  const survivalDaysLeft = Math.max(0, getNumber(survivalBudget, "remainingPlanningDays"));
  const survivalPlanningDays = Math.max(survivalDaysLeft, getNumber(survivalBudget, "planningDurationDays", 30), 1);
  const survivalAmountMax = Math.max(survivalAvailable, survivalSpent, survivalDailyLimit, survivalProjected, 1);
  const survivalChartData: BarChartDatum[] = [
    {
      id: "days-left",
      label: "Days left",
      value: survivalDaysLeft,
      displayValue: `${survivalDaysLeft} days`,
      max: survivalPlanningDays,
      color: "oklch(42% 0.08 245)",
    },
    {
      id: "available",
      label: "Available UPI",
      value: survivalAvailable,
      displayValue: formatCurrency(survivalAvailable),
      max: survivalAmountMax,
      color: "oklch(44% 0.1 155)",
    },
    {
      id: "daily-limit",
      label: "Daily limit",
      value: survivalDailyLimit,
      displayValue: formatCurrency(survivalDailyLimit),
      max: survivalAmountMax,
      color: "oklch(52% 0.1 80)",
    },
    {
      id: "spent",
      label: "Spent in plan",
      value: survivalSpent,
      displayValue: formatCurrency(survivalSpent),
      max: survivalAmountMax,
      color: "oklch(48% 0.18 27)",
    },
    {
      id: "projected",
      label: "Projected end",
      value: survivalProjected,
      displayValue: formatCurrency(survivalProjected),
      max: survivalAmountMax,
      color: "oklch(46% 0.06 190)",
    },
  ];

  const healthScore = Math.max(0, Math.min(100, getNumber(financialHealth, "score", warnings.length ? 80 : 100)));
  const healthChartData: BarChartDatum[] = [
    {
      id: "score",
      label: "Health score",
      value: healthScore,
      displayValue: `${Math.round(healthScore)} / 100`,
      max: 100,
      color: "oklch(44% 0.1 155)",
    },
    {
      id: "warnings",
      label: "Warnings",
      value: warnings.length,
      displayValue: `${warnings.length}`,
      max: Math.max(warnings.length, 5),
      color: warnings.length ? "oklch(52% 0.1 80)" : "oklch(46% 0.06 190)",
    },
  ];

  // ── accounts: cap at 3, each in its own box ──────────────────────────────
  const pinnedAccounts = accounts.slice(0, 3);

  return (
    <div className="page-stack">
      <PageHeader
        title="Home"
        description="Current month position, budget progress, recent transactions, and warnings."
      />

      {/* ── Row 1: Pinned accounts (up to 3 individual boxes) ── */}
      <section
        className="accounts-row"
        aria-label="Pinned accounts"
      >
        {pinnedAccounts.length === 0 ? (
          <article className="stat-card stat-card--default accounts-row__empty">
            <span className="stat-card__header">
              <span className="stat-card__label">Accounts</span>
            </span>
            <span>
              <strong>No starred accounts</strong>
              <small>
                Star accounts from Accounts. Home shows up to 3.
              </small>
            </span>
          </article>
        ) : (
          pinnedAccounts.map((account) => {
            const accountId = getString(account, "accountId", getString(account, "name", "account"));
            const accountType = getString(account, "type", "account");
            const institution = getString(account, "institution");
            return (
              <article className="stat-card stat-card--default" key={accountId}>
                <span className="stat-card__header">
                  <span className="stat-card__label">{getString(account, "name", "Account")}</span>
                  <span className="stat-card__meta">{accountType}</span>
                </span>
                <b className="account-balance-value">{formatCurrency(getNumber(account, "balance"))}</b>
                <small>{institution || "Available balance"}</small>
              </article>
            );
          })
        )}
      </section>

      {/* ── Row 3: Daily Survival Budget (full width) ── */}
      <section className="summary-row" aria-label="Financial summary">
        <StatCard
          label="Spent expenses"
          value={formatCurrency(totalExpenses)}
          hint="This period"
          tone={totalExpenses > getNumber(overview.data, "income.received") ? "warning" : "default"}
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
            title="Daily Survival Budget"
            description="UPI-only daily spending guideline for the current plan."
          />
          <BarChart data={survivalChartData} emptyLabel="No UPI balance yet" />
        </Surface>
      </div>

      {/* ── Row 4: Budget + Financial health ── */}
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
          <BarChart data={healthChartData} />
        </Surface>
      </div>

      {/* ── Row 5: Recent transactions + Category spending (pie) ── */}
      <div className="content-grid">
        <Surface>
          <SectionTitle title="Recent transactions" />
          {recentTransactions.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description="Add your first transaction from Activity."
            />
          ) : (
            <div className="list-stack">
              {recentTransactions.map((transaction) => (
                <article className="list-row" key={transaction._id}>
                  <span>
                    <strong>{transaction.description || transaction.type}</strong>
                    <small>
                      {formatDate(transaction.date)} - {transaction.type}
                    </small>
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
            <EmptyState
              title="No category spending"
              description="Expense categories will appear here after transactions."
            />
          ) : (
            <div
              className="spending-panel"
              style={{ cursor: "default" }}
              onClick={(e) => {
                // Keep click-to-navigate on individual legend items via data-href
                const target = (e.target as HTMLElement).closest("[data-href]") as HTMLElement | null;
                if (target?.dataset.href) navigate(target.dataset.href);
              }}
            >
              <CategoryPieChart slices={pieSlices} onSelect={handleCategorySelect} />
            </div>
          )}
        </Surface>
      </div>

      {/* Inline styles scoped to this component */}
      <style>{`
        .category-pie-wrap {
          display: flex;
          flex-direction: row;
          align-items: flex-start;
          gap: 1.25rem;
          flex-wrap: wrap;
        }
        .category-pie-legend {
          list-style: none;
          margin: 0;
          padding: 0;
          flex: 1;
          min-width: 160px;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }
        .category-pie-legend__item {
          display: grid;
          grid-template-columns: 10px 1fr auto auto;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
        }
        .category-pie-legend__swatch {
          width: 10px;
          height: 10px;
          border-radius: 2px;
          flex-shrink: 0;
        }
        .category-pie-legend__label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .category-pie-legend__value {
          font-weight: 600;
          text-align: right;
        }
        .category-pie-legend__pct {
          opacity: 0.6;
          text-align: right;
          min-width: 2.5rem;
        }
      `}</style>
    </div>
  );
}
