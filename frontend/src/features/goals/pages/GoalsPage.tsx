import { useState, type FormEvent } from "react";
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
import { goalsApi } from "@/features/goals/api/goals.api";
import { dateInputValue, formatCurrency, formatDate, getNumber, getString } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "@/lib/toast";
import {
  defaultBudgetSetup,
  getTemplateErrorMessage,
  templateNameKey,
} from "@/features/setup/default-budget-template";
import type { FinancialGoal, FinancialGoalPayload } from "@/types/finance.types";
import { useCreateGoal, useGoals, useUpdateGoal } from "@/features/api-hooks";

const emptyGoalForm: FinancialGoalPayload = {
  name: "",
  targetAmount: 0,
  currentAmount: 0,
  monthlyContribution: 0,
  targetDate: "",
};
const goalStatuses = ["active", "completed", "paused", "cancelled"];

export function GoalsPage() {
  const queryClient = useQueryClient();
  const goals = useGoals();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const [isImportingTemplate, setIsImportingTemplate] = useState(false);
  const [form, setForm] = useState<FinancialGoalPayload>(emptyGoalForm);
  const [editForm, setEditForm] = useState<FinancialGoalPayload>(emptyGoalForm);

  const totalTarget = (goals.data ?? []).reduce((sum, goal) => sum + Number(goal.targetAmount ?? 0), 0);
  const totalSaved = (goals.data ?? []).reduce((sum, goal) => sum + Number(goal.currentAmount ?? 0), 0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createGoal.mutate(form, {
      onSuccess: () => {
        setForm(emptyGoalForm);
        setCreateOpen(false);
      },
    });
  }

  function openEdit(goal: FinancialGoal) {
    setEditingGoal(goal);
    setEditForm({
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount ?? 0,
      monthlyContribution: getNumber(goal, "monthlyContribution"),
      targetDate: dateInputValue(goal.targetDate),
      status: goal.status ?? "active",
      notes: getString(goal, "notes"),
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingGoal) return;

    updateGoal.mutate(
      {
        id: editingGoal._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingGoal(null),
      }
    );
  }

  async function handleImportDefaultGoal() {
    const existingGoal = (goals.data ?? []).find(
      (goal) => templateNameKey(goal.name) === templateNameKey(defaultBudgetSetup.goal.name)
    );

    setIsImportingTemplate(true);
    try {
      if (existingGoal) {
        toast.info("Default goal already imported.", {
          description: `${existingGoal.name} already exists.`,
        });
        return;
      }

      await goalsApi.create(defaultBudgetSetup.goal);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.goals.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      ]);

      toast.success("Default goal imported.", {
        description: "Emergency Fund goal is ready.",
      });
    } catch (error) {
      toast.error("Default goal import failed.", {
        description: getTemplateErrorMessage(error),
      });
    } finally {
      setIsImportingTemplate(false);
    }
  }

  function renderGoalForm({
    value,
    onChange,
    isPending,
    submitLabel,
    showStatus = false,
  }: {
    value: FinancialGoalPayload;
    onChange: (value: FinancialGoalPayload) => void;
    isPending: boolean;
    submitLabel: string;
    showStatus?: boolean;
  }) {
    return (
      <>
        <label>
          Name
          <input required value={getString(value, "name")} onChange={(event) => onChange({ ...value, name: event.target.value })} />
        </label>
        <label>
          Target amount
          <input min="1" required type="number" value={getNumber(value, "targetAmount")} onChange={(event) => onChange({ ...value, targetAmount: Number(event.target.value) })} />
        </label>
        <label>
          Current saved
          <input min="0" type="number" value={getNumber(value, "currentAmount")} onChange={(event) => onChange({ ...value, currentAmount: Number(event.target.value) })} />
        </label>
        <label>
          Monthly contribution
          <input min="0" type="number" value={getNumber(value, "monthlyContribution")} onChange={(event) => onChange({ ...value, monthlyContribution: Number(event.target.value) })} />
        </label>
        <label>
          Target date
          <input type="date" value={getString(value, "targetDate")} onChange={(event) => onChange({ ...value, targetDate: event.target.value })} />
        </label>
        {showStatus ? (
          <label>
            Status
            <select value={getString(value, "status", "active")} onChange={(event) => onChange({ ...value, status: event.target.value })}>
              {goalStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
        ) : null}
        <DialogFooter className="form-grid__wide">
          <DialogClose asChild>
            <button className="button button--secondary" type="button">
              Cancel
            </button>
          </DialogClose>
          <button className="button button--primary" disabled={isPending} type="submit">
            {isPending ? "Saving..." : submitLabel}
          </button>
        </DialogFooter>
      </>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Savings Goals"
        description="Track target amounts, current savings, and deadlines."
        action={
          <div className="action-row">
            <button
              className="button button--secondary"
              disabled={isImportingTemplate || goals.isLoading}
              type="button"
              onClick={() => void handleImportDefaultGoal()}
            >
              <FileDown aria-hidden="true" size={16} />
              {isImportingTemplate ? "Importing..." : "Import default template"}
            </button>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <button className="button button--primary" type="button">
                  <Plus aria-hidden="true" size={16} />
                  Create goal
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create goal</DialogTitle>
                  <DialogDescription>Set a target amount, saved amount, and deadline.</DialogDescription>
                </DialogHeader>
                <form className="form-grid" onSubmit={handleSubmit}>
                  {renderGoalForm({
                    value: form,
                    onChange: setForm,
                    isPending: createGoal.isPending,
                    submitLabel: "Create goal",
                  })}
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <section className="stats-grid">
        <StatCard label="Saved" value={formatCurrency(totalSaved)} />
        <StatCard label="Target" value={formatCurrency(totalTarget)} />
        <StatCard label="Goals" value={goals.data?.length ?? 0} />
      </section>

      <Surface>
          <SectionTitle title="Goals" />
          {goals.isLoading ? <LoadingState label="Loading goals" /> : null}
          {goals.isError ? <ErrorState error={goals.error} title="Could not load goals" onRetry={() => void goals.refetch()} /> : null}
          {!goals.isLoading && !goals.isError && goals.data?.length === 0 ? (
            <EmptyState title="No goals yet" description="Create a target to monitor progress." />
          ) : null}
          <div className="list-stack">
            {(goals.data ?? []).map((goal) => {
              const progress = goal.targetAmount ? ((goal.currentAmount ?? 0) / goal.targetAmount) * 100 : 0;
              return (
                <article className="list-card" key={goal._id}>
                  <div className="list-row">
                    <span>
                      <strong>{goal.name}</strong>
                      <small>{formatDate(goal.targetDate)} - {goal.status}</small>
                    </span>
                    <div className="row-actions">
                      <b>{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</b>
                      <button
                        aria-label={`Edit ${goal.name}`}
                        className="icon-button"
                        type="button"
                        onClick={() => openEdit(goal)}
                      >
                        <Edit3 aria-hidden="true" size={16} />
                      </button>
                    </div>
                  </div>
                  <ProgressBar value={progress} label={`${goal.name} progress`} />
                </article>
              );
            })}
          </div>
        </Surface>

      <Dialog open={Boolean(editingGoal)} onOpenChange={(open) => !open && setEditingGoal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit goal</DialogTitle>
            <DialogDescription>Update goal target, savings, deadline, and status.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            {renderGoalForm({
              value: editForm,
              onChange: setEditForm,
              isPending: updateGoal.isPending,
              submitLabel: "Save changes",
              showStatus: true,
            })}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
