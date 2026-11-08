import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Edit3, FileDown, Plus } from "lucide-react";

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
import { budgetsApi } from "@/features/budgets/api/budgets.api";
import { categoriesApi } from "@/features/categories/api/categories.api";
import { currentMonthYear, formatCurrency, formatPercent, getNumber } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "@/lib/toast";
import {
  defaultBudgetSetup,
  findDefaultBudget,
  getDefaultExpenseCategories,
  getTemplateErrorMessage,
  templateCategoryKey,
  templateNameKey,
} from "@/features/setup/default-budget-template";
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
  const queryClient = useQueryClient();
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
  const [isImportingBudgetTemplate, setIsImportingBudgetTemplate] = useState(false);
  const [isImportingAllocations, setIsImportingAllocations] = useState(false);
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

  async function invalidateBudgetTemplateQueries() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
    ]);
  }

  async function handleImportDefaultBudget() {
    const existingBudget = findDefaultBudget(budgets.data ?? []);

    setIsImportingBudgetTemplate(true);
    try {
      if (existingBudget) {
        setSelectedBudgetId(existingBudget._id);
        toast.info("Default budget already imported.", {
          description: `${existingBudget.name ?? defaultBudgetSetup.budget.name} is selected.`,
        });
        return;
      }

      const createdBudget = await budgetsApi.create(defaultBudgetSetup.budget);
      setSelectedBudgetId(createdBudget._id);
      await invalidateBudgetTemplateQueries();
      toast.success("Default budget imported.", {
        description: "November 2026 Stability Budget is ready for allocations.",
      });
    } catch (error) {
      toast.error("Default budget import failed.", {
        description: getTemplateErrorMessage(error),
      });
    } finally {
      setIsImportingBudgetTemplate(false);
    }
  }

  async function ensureDefaultBudgetForAllocations() {
    if (selectedBudgetId) {
      return budgetsApi.detail({ id: selectedBudgetId });
    }

    const existingDefaultBudget = findDefaultBudget(budgets.data ?? []);
    if (existingDefaultBudget) {
      setSelectedBudgetId(existingDefaultBudget._id);
      return budgetsApi.detail({ id: existingDefaultBudget._id });
    }

    const createdBudget = await budgetsApi.create(defaultBudgetSetup.budget);
    setSelectedBudgetId(createdBudget._id);
    return createdBudget;
  }

  async function ensureDefaultExpenseCategories() {
    const existingCategories = categories.data ?? [];
    const categoryByKey = new Map(
      existingCategories.map((category) => [templateCategoryKey(category.name, category.type), category])
    );
    const missingCategories = getDefaultExpenseCategories().filter(
      (category) => !categoryByKey.has(templateCategoryKey(category.name, category.type))
    );

    const createdCategories = await Promise.all(missingCategories.map((category) => categoriesApi.create(category)));

    return {
      categories: [...existingCategories, ...createdCategories],
      createdCount: createdCategories.length,
    };
  }

  async function handleImportDefaultAllocations() {
    setIsImportingAllocations(true);
    try {
      const [targetBudget, categoryResult] = await Promise.all([
        ensureDefaultBudgetForAllocations(),
        ensureDefaultExpenseCategories(),
      ]);
      const categoryByName = new Map(
        categoryResult.categories.map((category) => [templateNameKey(category.name), category])
      );
      const allocationPayloads = defaultBudgetSetup.allocations
        .map((allocation) => {
          const category = categoryByName.get(templateNameKey(allocation.categoryName));
          if (!category) return null;

          return {
            categoryId: category._id,
            plannedAmount: allocation.plannedAmount,
            rolloverMode: allocation.rolloverMode,
          };
        })
        .filter(Boolean) as BudgetAllocationPayload[];

      const importResult = await budgetsApi.addAllocations({
        budgetId: targetBudget._id,
        allocations: allocationPayloads,
        skipDuplicates: true,
      });
      await invalidateBudgetTemplateQueries();

      const createdCount = getNumber(importResult, "createdCount");
      const skippedCount = getNumber(
        importResult,
        "skippedCount",
        Math.max(defaultBudgetSetup.allocations.length - createdCount, 0)
      );
      const categoryText =
        categoryResult.createdCount > 0 ? ` ${categoryResult.createdCount} categories were created first.` : "";

      if (createdCount === 0) {
        toast.info("Default allocations already imported.", {
          description: `All template allocations already exist.${categoryText}`,
        });
      } else {
        toast.success("Default allocations imported.", {
          description: `${createdCount} allocations added, ${skippedCount} already existed.${categoryText}`,
        });
      }
    } catch (error) {
      toast.error("Default allocations import failed.", {
        description: getTemplateErrorMessage(error),
      });
    } finally {
      setIsImportingAllocations(false);
    }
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
          <div className="action-row">
            <button
              className="button button--secondary"
              disabled={isImportingBudgetTemplate || budgets.isLoading}
              type="button"
              onClick={() => void handleImportDefaultBudget()}
            >
              <FileDown aria-hidden="true" size={16} />
              {isImportingBudgetTemplate ? "Importing..." : "Import default template"}
            </button>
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
          </div>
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
          <button
            className="button button--secondary"
            disabled={isImportingAllocations || categories.isLoading || budgets.isLoading}
            type="button"
            onClick={() => void handleImportDefaultAllocations()}
          >
            <FileDown aria-hidden="true" size={16} />
            {isImportingAllocations ? "Importing..." : "Import default allocations"}
          </button>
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
