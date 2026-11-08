import { useState, type FormEvent } from "react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { ProgressBar, StatCard } from "@/components/shared/stat-card";
import { formatCurrency, formatDate, getNumber, getString } from "@/lib/formatters";
import type { FinancialGoalPayload } from "@/types/finance.types";
import { useCreateGoal, useGoals } from "@/features/api-hooks";

export function GoalsPage() {
  const goals = useGoals();
  const createGoal = useCreateGoal();
  const [form, setForm] = useState<FinancialGoalPayload>({
    name: "",
    targetAmount: 0,
    currentAmount: 0,
    monthlyContribution: 0,
    targetDate: "",
  });

  const totalTarget = (goals.data ?? []).reduce((sum, goal) => sum + Number(goal.targetAmount ?? 0), 0);
  const totalSaved = (goals.data ?? []).reduce((sum, goal) => sum + Number(goal.currentAmount ?? 0), 0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createGoal.mutate(form, {
      onSuccess: () =>
        setForm({ name: "", targetAmount: 0, currentAmount: 0, monthlyContribution: 0, targetDate: "" }),
    });
  }

  return (
    <div className="page-stack">
      <PageHeader title="Savings Goals" description="Track target amounts, current savings, and deadlines." />

      <section className="stats-grid">
        <StatCard label="Saved" value={formatCurrency(totalSaved)} />
        <StatCard label="Target" value={formatCurrency(totalTarget)} />
        <StatCard label="Goals" value={goals.data?.length ?? 0} />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create goal" />
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Name
              <input required value={getString(form, "name")} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label>
              Target amount
              <input min="1" required type="number" value={getNumber(form, "targetAmount")} onChange={(event) => setForm((current) => ({ ...current, targetAmount: Number(event.target.value) }))} />
            </label>
            <label>
              Current saved
              <input min="0" type="number" value={getNumber(form, "currentAmount")} onChange={(event) => setForm((current) => ({ ...current, currentAmount: Number(event.target.value) }))} />
            </label>
            <label>
              Target date
              <input type="date" value={getString(form, "targetDate")} onChange={(event) => setForm((current) => ({ ...current, targetDate: event.target.value }))} />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createGoal.isPending} type="submit">
              {createGoal.isPending ? "Saving..." : "Create goal"}
            </button>
          </form>
        </Surface>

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
                    <b>{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</b>
                  </div>
                  <ProgressBar value={progress} label={`${goal.name} progress`} />
                </article>
              );
            })}
          </div>
        </Surface>
      </div>
    </div>
  );
}
