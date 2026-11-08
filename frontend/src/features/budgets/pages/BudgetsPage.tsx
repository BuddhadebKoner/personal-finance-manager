import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { ProgressBar, StatCard } from "@/components/shared/stat-card";
import { currentMonthYear, formatCurrency, formatPercent, getNumber } from "@/lib/formatters";
import type { BudgetAllocationPayload, BudgetPayload, Category } from "@/types/finance.types";
import {
  useAddBudgetAllocation,
  useBudgetPerformance,
  useBudgets,
  useCategories,
  useCreateBudget,
} from "@/features/api-hooks";

export function BudgetsPage() {
  const now = currentMonthYear();
  const budgets = useBudgets();
  const categories = useCategories({ type: "expense" });
  const createBudget = useCreateBudget();
  const addAllocation = useAddBudgetAllocation();
  const [selectedBudgetId, setSelectedBudgetId] = useState("");
  const performance = useBudgetPerformance(selectedBudgetId);
  const [budgetForm, setBudgetForm] = useState<BudgetPayload>({
    name: "",
    month: now.month,
    year: now.year,
    incomeAllocation: 0,
  });
  const [allocationForm, setAllocationForm] = useState<BudgetAllocationPayload>({
    categoryId: "",
    plannedAmount: 0,
    rolloverMode: "none",
  });

  useEffect(() => {
    if (!selectedBudgetId && budgets.data?.[0]?._id) {
      setSelectedBudgetId(budgets.data[0]._id);
    }
  }, [budgets.data, selectedBudgetId]);

  function handleBudgetCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createBudget.mutate(
      {
        ...budgetForm,
        month: Number(budgetForm.month),
        year: Number(budgetForm.year),
        incomeAllocation: Number(budgetForm.incomeAllocation ?? 0),
      },
      {
        onSuccess: (budget) => {
          setSelectedBudgetId(budget._id);
          setBudgetForm({ name: "", month: now.month, year: now.year, incomeAllocation: 0 });
        },
      }
    );
  }

  function handleAllocationCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBudgetId) return;

    addAllocation.mutate(
      {
        budgetId: selectedBudgetId,
        data: {
          ...allocationForm,
          plannedAmount: Number(allocationForm.plannedAmount ?? 0),
        },
      },
      {
        onSuccess: () =>
          setAllocationForm({ categoryId: "", plannedAmount: 0, rolloverMode: "none" }),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Budgets"
        description="Plan monthly allocations and monitor backend-calculated performance."
      />

      <section className="stats-grid">
        <StatCard label="Planned" value={formatCurrency(getNumber(performance.data, "totals.planned"))} />
        <StatCard label="Actual spent" value={formatCurrency(getNumber(performance.data, "totals.actualSpent"))} />
        <StatCard label="Remaining" value={formatCurrency(getNumber(performance.data, "totals.remaining"))} />
        <StatCard label="Utilization" value={formatPercent(getNumber(performance.data, "totals.utilization"))} />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create budget" />
          <form className="form-grid" onSubmit={handleBudgetCreate}>
            <label>
              Name
              <input
                required
                value={String(budgetForm.name ?? "")}
                onChange={(event) => setBudgetForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label>
              Month
              <input
                max="12"
                min="1"
                required
                type="number"
                value={Number(budgetForm.month)}
                onChange={(event) => setBudgetForm((current) => ({ ...current, month: Number(event.target.value) }))}
              />
            </label>
            <label>
              Year
              <input
                min="2000"
                required
                type="number"
                value={Number(budgetForm.year)}
                onChange={(event) => setBudgetForm((current) => ({ ...current, year: Number(event.target.value) }))}
              />
            </label>
            <label>
              Income allocation
              <input
                min="1"
                required
                type="number"
                value={Number(budgetForm.incomeAllocation ?? 0)}
                onChange={(event) =>
                  setBudgetForm((current) => ({ ...current, incomeAllocation: Number(event.target.value) }))
                }
              />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createBudget.isPending} type="submit">
              <Plus aria-hidden="true" size={16} />
              {createBudget.isPending ? "Saving..." : "Create budget"}
            </button>
          </form>
        </Surface>

        <Surface>
          <SectionTitle title="Budgets" />
          {budgets.isLoading ? <LoadingState label="Loading budgets" /> : null}
          {budgets.isError ? (
            <ErrorState error={budgets.error} title="Could not load budgets" onRetry={() => void budgets.refetch()} />
          ) : null}
          {!budgets.isLoading && !budgets.isError && budgets.data?.length === 0 ? (
            <EmptyState title="No budgets yet" description="Create a monthly budget to start planning." />
          ) : null}
          <div className="list-stack">
            {(budgets.data ?? []).map((budget) => (
              <button
                className={`list-row list-row--button ${selectedBudgetId === budget._id ? "is-selected" : ""}`}
                key={budget._id}
                type="button"
                onClick={() => setSelectedBudgetId(budget._id)}
              >
                <span>
                  <strong>{String(budget.name ?? `${budget.month}/${budget.year}`)}</strong>
                  <small>{budget.month}/{budget.year} - {budget.status}</small>
                </span>
                <b>{formatCurrency(budget.incomeAllocation)}</b>
              </button>
            ))}
          </div>
        </Surface>
      </div>

      <Surface>
        <SectionTitle title="Selected budget performance" />
        {performance.isLoading ? <LoadingState label="Loading performance" /> : null}
        {performance.isError ? (
          <ErrorState error={performance.error} title="Could not load budget performance" />
        ) : null}
        {!selectedBudgetId ? (
          <EmptyState title="Select a budget" description="Budget performance appears after choosing a budget." />
        ) : null}
        {performance.data ? (
          <div className="budget-panel">
            <ProgressBar value={getNumber(performance.data, "totals.utilization")} label="Budget utilization" />
            <small>{formatCurrency(getNumber(performance.data, "totals.unallocated"))} unallocated</small>
            <div className="list-stack">
              {(performance.data.allocations as Array<Record<string, unknown>> | undefined ?? []).map((allocation) => (
                <article className="list-row" key={String(allocation.allocationId)}>
                  <span>
                    <strong>{String(allocation.categoryName ?? "Category")}</strong>
                    <small>{String(allocation.status ?? "")} - {formatPercent(allocation.utilization)}</small>
                  </span>
                  <b>{formatCurrency(allocation.actualSpent)} / {formatCurrency(allocation.plannedAmount)}</b>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </Surface>

      <Surface>
        <SectionTitle title="Add allocation" />
        <form className="form-grid" onSubmit={handleAllocationCreate}>
          <label>
            Category
            <select
              required
              value={String(allocationForm.categoryId)}
              onChange={(event) => setAllocationForm((current) => ({ ...current, categoryId: event.target.value }))}
            >
              <option value="">Select category</option>
              {(categories.data ?? []).map((category: Category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Planned amount
            <input
              min="1"
              required
              type="number"
              value={Number(allocationForm.plannedAmount ?? 0)}
              onChange={(event) =>
                setAllocationForm((current) => ({ ...current, plannedAmount: Number(event.target.value) }))
              }
            />
          </label>
          <label>
            Rollover
            <select
              value={String(allocationForm.rolloverMode)}
              onChange={(event) => setAllocationForm((current) => ({ ...current, rolloverMode: event.target.value }))}
            >
              <option value="none">none</option>
              <option value="positive">positive</option>
              <option value="full">full</option>
            </select>
          </label>
          <button className="button button--primary" disabled={!selectedBudgetId || addAllocation.isPending} type="submit">
            Add allocation
          </button>
        </form>
      </Surface>
    </div>
  );
}
