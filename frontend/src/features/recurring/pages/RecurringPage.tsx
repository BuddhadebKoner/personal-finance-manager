import { useState, type FormEvent } from "react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { formatCurrency, formatDate, getString, todayInputValue } from "@/lib/formatters";
import type { RecurringRulePayload } from "@/types/finance.types";
import { useAccounts, useCategories, useCreateRecurringRule, useRecurringRules } from "@/features/api-hooks";

const frequencies = ["daily", "weekly", "monthly", "yearly"];
const transactionTypes = ["expense", "income", "transfer", "savings", "investment", "loan-payment"];

export function RecurringPage() {
  const recurring = useRecurringRules();
  const accounts = useAccounts();
  const categories = useCategories();
  const createRule = useCreateRecurringRule();
  const [form, setForm] = useState<RecurringRulePayload>({
    name: "",
    frequency: "monthly",
    nextRunAt: todayInputValue(),
    payload: {
      type: "expense",
      amount: 0,
      accountId: "",
      categoryId: "",
      description: "",
    },
  });

  const payload = (form.payload ?? {}) as Record<string, unknown>;

  function setPayload(key: string, value: string | number) {
    setForm((current) => ({
      ...current,
      payload: {
        ...((current.payload ?? {}) as Record<string, unknown>),
        [key]: value,
      },
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createRule.mutate(form, {
      onSuccess: () =>
        setForm({
          name: "",
          frequency: "monthly",
          nextRunAt: todayInputValue(),
          payload: { type: "expense", amount: 0, accountId: "", categoryId: "", description: "" },
        }),
    });
  }

  return (
    <div className="page-stack">
      <PageHeader title="Recurring Rules" description="Create repeatable transaction rules and execute them when needed." />

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create recurring transaction" />
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Rule name
              <input required value={getString(form, "name")} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label>
              Frequency
              <select value={getString(form, "frequency")} onChange={(event) => setForm((current) => ({ ...current, frequency: event.target.value }))}>
                {frequencies.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Next run
              <input required type="date" value={getString(form, "nextRunAt")} onChange={(event) => setForm((current) => ({ ...current, nextRunAt: event.target.value }))} />
            </label>
            <label>
              Transaction type
              <select value={getString(payload, "type")} onChange={(event) => setPayload("type", event.target.value)}>
                {transactionTypes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Amount
              <input min="1" required type="number" value={Number(payload.amount ?? 0)} onChange={(event) => setPayload("amount", Number(event.target.value))} />
            </label>
            <label>
              Account
              <select required value={getString(payload, "accountId")} onChange={(event) => setPayload("accountId", event.target.value)}>
                <option value="">Select account</option>
                {(accounts.data ?? []).map((account) => <option key={account._id} value={account._id}>{account.name}</option>)}
              </select>
            </label>
            <label>
              Category
              <select value={getString(payload, "categoryId")} onChange={(event) => setPayload("categoryId", event.target.value)}>
                <option value="">Optional category</option>
                {(categories.data ?? []).map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </label>
            <label>
              Description
              <input value={getString(payload, "description")} onChange={(event) => setPayload("description", event.target.value)} />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createRule.isPending} type="submit">
              {createRule.isPending ? "Saving..." : "Create rule"}
            </button>
          </form>
        </Surface>

        <Surface>
          <SectionTitle title="Rules" />
          {recurring.isLoading ? <LoadingState label="Loading rules" /> : null}
          {recurring.isError ? <ErrorState error={recurring.error} title="Could not load recurring rules" onRetry={() => void recurring.refetch()} /> : null}
          {!recurring.isLoading && !recurring.isError && recurring.data?.length === 0 ? (
            <EmptyState title="No recurring rules yet" description="Create one for rent, EMI, SIP, or income reminders." />
          ) : null}
          <div className="list-stack">
            {(recurring.data ?? []).map((rule) => (
              <article className="list-row" key={rule._id}>
                <span>
                  <strong>{rule.name}</strong>
                  <small>{rule.frequency} - next {formatDate(rule.nextRunAt)}</small>
                </span>
                <b>{formatCurrency((rule.payload as Record<string, unknown> | undefined)?.amount)}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
