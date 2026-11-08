import { useState, type FormEvent } from "react";
import { Edit3, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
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
import {
  dateInputValue,
  formatAccountOptionLabel,
  formatCurrency,
  formatDate,
  getString,
  todayInputValue,
} from "@/lib/formatters";
import type { RecurringRule, RecurringRulePayload } from "@/types/finance.types";
import {
  useAccounts,
  useCategories,
  useCreateRecurringRule,
  useRecurringRules,
  useUpdateRecurringRule,
} from "@/features/api-hooks";

const frequencies = ["daily", "weekly", "monthly", "yearly"];
const transactionTypes = ["expense", "income", "transfer", "savings", "investment", "loan-payment"];

export function RecurringPage() {
  const emptyRecurringForm: RecurringRulePayload = {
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
  };
  const recurring = useRecurringRules();
  const accounts = useAccounts();
  const categories = useCategories();
  const createRule = useCreateRecurringRule();
  const updateRule = useUpdateRecurringRule();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringRule | null>(null);
  const [form, setForm] = useState<RecurringRulePayload>(emptyRecurringForm);
  const [editForm, setEditForm] = useState<RecurringRulePayload>(emptyRecurringForm);

  const payload = (form.payload ?? {}) as Record<string, unknown>;
  const editPayload = (editForm.payload ?? {}) as Record<string, unknown>;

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
      onSuccess: () => {
        setForm(emptyRecurringForm);
        setCreateOpen(false);
      },
    });
  }

  function setEditPayload(key: string, value: string | number) {
    setEditForm((current) => ({
      ...current,
      payload: {
        ...((current.payload ?? {}) as Record<string, unknown>),
        [key]: value,
      },
    }));
  }

  function openEdit(rule: RecurringRule) {
    const rulePayload = (rule.payload ?? {}) as Record<string, unknown>;
    setEditingRule(rule);
    setEditForm({
      name: rule.name,
      frequency: rule.frequency,
      nextRunAt: dateInputValue(rule.nextRunAt),
      payload: {
        type: getString(rulePayload, "type", "expense"),
        amount: Number(rulePayload.amount ?? 0),
        accountId: getString(rulePayload, "accountId"),
        categoryId: getString(rulePayload, "categoryId"),
        description: getString(rulePayload, "description"),
      },
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingRule) return;

    updateRule.mutate(
      {
        id: editingRule._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingRule(null),
      }
    );
  }

  function renderPayloadFields({
    currentPayload,
    onPayloadChange,
  }: {
    currentPayload: Record<string, unknown>;
    onPayloadChange: (key: string, value: string | number) => void;
  }) {
    return (
      <>
        <label>
          Transaction type
          <select value={getString(currentPayload, "type")} onChange={(event) => onPayloadChange("type", event.target.value)}>
            {transactionTypes.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Amount
          <input min="1" required type="number" value={Number(currentPayload.amount ?? 0)} onChange={(event) => onPayloadChange("amount", Number(event.target.value))} />
        </label>
        <label>
          Account
          <select required value={getString(currentPayload, "accountId")} onChange={(event) => onPayloadChange("accountId", event.target.value)}>
            <option value="">Select account</option>
            {(accounts.data ?? []).map((account) => (
              <option key={account._id} value={account._id}>
                {formatAccountOptionLabel(account)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select value={getString(currentPayload, "categoryId")} onChange={(event) => onPayloadChange("categoryId", event.target.value)}>
            <option value="">Optional category</option>
            {(categories.data ?? []).map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
        </label>
        <label className="form-grid__wide">
          Description
          <input value={getString(currentPayload, "description")} onChange={(event) => onPayloadChange("description", event.target.value)} />
        </label>
      </>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Recurring Rules"
        description="Create repeatable transaction rules and execute them when needed."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Create rule
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create recurring transaction</DialogTitle>
                <DialogDescription>Configure the schedule and transaction payload for repeat activity.</DialogDescription>
              </DialogHeader>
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
                {renderPayloadFields({ currentPayload: payload, onPayloadChange: setPayload })}
                <DialogFooter className="form-grid__wide">
                  <DialogClose asChild>
                    <button className="button button--secondary" type="button">
                      Cancel
                    </button>
                  </DialogClose>
                  <button className="button button--primary" disabled={createRule.isPending} type="submit">
                    {createRule.isPending ? "Saving..." : "Create rule"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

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
                <div className="row-actions">
                  <b>{formatCurrency((rule.payload as Record<string, unknown> | undefined)?.amount)}</b>
                  <button
                    aria-label={`Edit ${rule.name}`}
                    className="icon-button"
                    type="button"
                    onClick={() => openEdit(rule)}
                  >
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Surface>

      <Dialog open={Boolean(editingRule)} onOpenChange={(open) => !open && setEditingRule(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit recurring rule</DialogTitle>
            <DialogDescription>Update the schedule and transaction payload for this rule.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            <label>
              Rule name
              <input required value={getString(editForm, "name")} onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label>
              Frequency
              <select value={getString(editForm, "frequency")} onChange={(event) => setEditForm((current) => ({ ...current, frequency: event.target.value }))}>
                {frequencies.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Next run
              <input required type="date" value={getString(editForm, "nextRunAt")} onChange={(event) => setEditForm((current) => ({ ...current, nextRunAt: event.target.value }))} />
            </label>
            {renderPayloadFields({ currentPayload: editPayload, onPayloadChange: setEditPayload })}
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateRule.isPending} type="submit">
                {updateRule.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
