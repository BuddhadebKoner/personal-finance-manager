import { useEffect, useState, type FormEvent } from "react";
import { Edit3, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { ProgressBar, StatCard } from "@/components/shared/stat-card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { currentMonthYear, formatCurrency, formatPercent, getNumber } from "@/lib/formatters";
import type { Budget, BudgetAllocation, BudgetAllocationPayload, BudgetPayload, Category } from "@/types/finance.types";
import {
  useAddBudgetAllocation,
  useBudgetPerformance,
  useBudgets,
  useCategories,
  useCreateBudget,
  useUpdateBudget,
  useUpdateBudgetAllocation,
} from "@/features/api-hooks";

type PerformanceAllocation = Record<string, unknown>;

const rolloverModes = ["none", "positive", "full"];

export function BudgetsPage() {
  const now = currentMonthYear();
  const emptyBudgetForm: BudgetPayload = {
    name: "",
    month: now.month,
    year: now.year,
    incomeAllocation: 0,
  };
  const emptyAllocationForm: BudgetAllocationPayload = {
    categoryId: "",
    plannedAmount: 0,
    rolloverMode: "none",
  };
  const budgets = useBudgets();
  const categories = useCategories({ type: "expense" });
  const createBudget = useCreateBudget();
  const updateBudget = useUpdateBudget();
  const addAllocation = useAddBudgetAllocation();
  const updateAllocation = useUpdateBudgetAllocation();
  const [selectedBudgetId, setSelectedBudgetId] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [allocationOpen, setAllocationOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [editingAllocation, setEditingAllocation] = useState<BudgetAllocation | null>(null);
  const performance = useBudgetPerformance(selectedBudgetId);
  const selectedBudget = (budgets.data ?? []).find((budget) => budget._id === selectedBudgetId);
  const [budgetForm, setBudgetForm] = useState<BudgetPayload>(emptyBudgetForm);
  const [editBudgetForm, setEditBudgetForm] = useState<BudgetPayload>(emptyBudgetForm);
  const [allocationForm, setAllocationForm] = useState<BudgetAllocationPayload>(emptyAllocationForm);
  const [editAllocationForm, setEditAllocationForm] = useState<BudgetAllocationPayload>(emptyAllocationForm);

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
          setBudgetForm(emptyBudgetForm);
          setCreateOpen(false);
        },
      }
    );
  }

  function openBudgetEdit(budget: Budget) {
    setEditingBudget(budget);
    setEditBudgetForm({
      name: budget.name,
      incomeAllocation: Number(budget.incomeAllocation ?? 0),
      notes: budget.notes ?? "",
    });
  }

  function handleBudgetEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingBudget) return;

    updateBudget.mutate(
      {
        id: editingBudget._id,
        data: {
          ...editBudgetForm,
          incomeAllocation: Number(editBudgetForm.incomeAllocation ?? 0),
        },
      },
      {
        onSuccess: () => setEditingBudget(null),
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
        onSuccess: () => {
          setAllocationForm(emptyAllocationForm);
          setAllocationOpen(false);
        },
      }
    );
  }

  function findBudgetAllocation(row: PerformanceAllocation) {
    const allocationId = String(row.allocationId ?? "");
    const categoryId = String(row.categoryId ?? "");
    return (selectedBudget?.allocations ?? []).find(
      (allocation) => allocation._id === allocationId || allocation.categoryId === categoryId
    );
  }

  function openAllocationEdit(row: PerformanceAllocation) {
    const allocation = findBudgetAllocation(row);
    if (!allocation) return;
    setEditingAllocation(allocation);
    setEditAllocationForm({
      plannedAmount: Number(allocation.plannedAmount ?? row.plannedAmount ?? 0),
      rolloverMode: allocation.rolloverMode ?? String(row.rolloverMode ?? "none"),
      rolledOverAmount: Number(allocation.rolledOverAmount ?? 0),
    });
  }

  function handleAllocationEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBudgetId || !editingAllocation?._id) return;

    updateAllocation.mutate(
      {
        budgetId: selectedBudgetId,
        allocationId: editingAllocation._id,
        data: {
          ...editAllocationForm,
          plannedAmount: Number(editAllocationForm.plannedAmount ?? 0),
          rolledOverAmount: Number(editAllocationForm.rolledOverAmount ?? 0),
        },
      },
      {
        onSuccess: () => setEditingAllocation(null),
      }
    );
  }

  function renderBudgetCreateForm() {
    return (
      <>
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
      </>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Budgets"
        description="Plan monthly allocations and monitor backend-calculated performance."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Create budget
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create budget</DialogTitle>
                <DialogDescription>Create one monthly budget before adding allocations.</DialogDescription>
              </DialogHeader>
              <form className="form-grid" onSubmit={handleBudgetCreate}>
                {renderBudgetCreateForm()}
                <DialogFooter className="form-grid__wide">
                  <DialogClose asChild>
                    <button className="button button--secondary" type="button">
                      Cancel
                    </button>
                  </DialogClose>
                  <button className="button button--primary" disabled={createBudget.isPending} type="submit">
                    {createBudget.isPending ? "Saving..." : "Create budget"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <section className="stats-grid">
        <StatCard label="Planned" value={formatCurrency(getNumber(performance.data, "totals.planned"))} />
        <StatCard label="Actual spent" value={formatCurrency(getNumber(performance.data, "totals.actualSpent"))} />
        <StatCard label="Remaining" value={formatCurrency(getNumber(performance.data, "totals.remaining"))} />
        <StatCard label="Utilization" value={formatPercent(getNumber(performance.data, "totals.utilization"))} />
      </section>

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
              <article
                className={`list-row list-row--button ${selectedBudgetId === budget._id ? "is-selected" : ""}`}
                key={budget._id}
              >
                <button className="list-row__main" type="button" onClick={() => setSelectedBudgetId(budget._id)}>
                  <span>
                    <strong>{String(budget.name ?? `${budget.month}/${budget.year}`)}</strong>
                    <small>{budget.month}/{budget.year} - {budget.status}</small>
                  </span>
                  <b>{formatCurrency(budget.incomeAllocation)}</b>
                </button>
                <button
                  aria-label={`Edit ${String(budget.name ?? "budget")}`}
                  className="icon-button"
                  type="button"
                  onClick={() => openBudgetEdit(budget)}
                >
                  <Edit3 aria-hidden="true" size={16} />
                </button>
              </article>
            ))}
          </div>
        </Surface>

      <Surface>
        <SectionTitle title="Selected budget performance" />
        <div className="action-row">
          <Dialog open={allocationOpen} onOpenChange={setAllocationOpen}>
            <DialogTrigger asChild>
              <button className="button button--secondary" disabled={!selectedBudgetId} type="button">
                <Plus aria-hidden="true" size={16} />
                Add allocation
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add allocation</DialogTitle>
                <DialogDescription>Add a category allocation to the selected budget.</DialogDescription>
              </DialogHeader>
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
                    {rolloverModes.map((mode) => (
                      <option key={mode} value={mode}>{mode}</option>
                    ))}
                  </select>
                </label>
                <DialogFooter className="form-grid__wide">
                  <DialogClose asChild>
                    <button className="button button--secondary" type="button">
                      Cancel
                    </button>
                  </DialogClose>
                  <button className="button button--primary" disabled={!selectedBudgetId || addAllocation.isPending} type="submit">
                    {addAllocation.isPending ? "Saving..." : "Add allocation"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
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
                  <div className="row-actions">
                    <b>{formatCurrency(allocation.actualSpent)} / {formatCurrency(allocation.plannedAmount)}</b>
                    <button
                      aria-label={`Edit ${String(allocation.categoryName ?? "allocation")}`}
                      className="icon-button"
                      disabled={!findBudgetAllocation(allocation)}
                      type="button"
                      onClick={() => openAllocationEdit(allocation)}
                    >
                      <Edit3 aria-hidden="true" size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </Surface>

      <Dialog open={Boolean(editingBudget)} onOpenChange={(open) => !open && setEditingBudget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit budget</DialogTitle>
            <DialogDescription>Update open budget name, income allocation, and notes.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleBudgetEdit}>
            <label>
              Name
              <input
                required
                value={String(editBudgetForm.name ?? "")}
                onChange={(event) => setEditBudgetForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label>
              Income allocation
              <input
                min="1"
                required
                type="number"
                value={Number(editBudgetForm.incomeAllocation ?? 0)}
                onChange={(event) =>
                  setEditBudgetForm((current) => ({ ...current, incomeAllocation: Number(event.target.value) }))
                }
              />
            </label>
            <label className="form-grid__wide">
              Notes
              <textarea
                rows={3}
                value={String(editBudgetForm.notes ?? "")}
                onChange={(event) => setEditBudgetForm((current) => ({ ...current, notes: event.target.value }))}
              />
            </label>
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateBudget.isPending} type="submit">
                {updateBudget.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingAllocation)} onOpenChange={(open) => !open && setEditingAllocation(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit allocation</DialogTitle>
            <DialogDescription>Update planned amount, rollover mode, and current carried amount.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleAllocationEdit}>
            <label>
              Planned amount
              <input
                min="1"
                required
                type="number"
                value={Number(editAllocationForm.plannedAmount ?? 0)}
                onChange={(event) =>
                  setEditAllocationForm((current) => ({ ...current, plannedAmount: Number(event.target.value) }))
                }
              />
            </label>
            <label>
              Rollover mode
              <select
                value={String(editAllocationForm.rolloverMode ?? "none")}
                onChange={(event) => setEditAllocationForm((current) => ({ ...current, rolloverMode: event.target.value }))}
              >
                {rolloverModes.map((mode) => (
                  <option key={mode} value={mode}>{mode}</option>
                ))}
              </select>
            </label>
            <label>
              Rolled over amount
              <input
                type="number"
                value={Number(editAllocationForm.rolledOverAmount ?? 0)}
                onChange={(event) =>
                  setEditAllocationForm((current) => ({ ...current, rolledOverAmount: Number(event.target.value) }))
                }
              />
            </label>
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateAllocation.isPending} type="submit">
                {updateAllocation.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
