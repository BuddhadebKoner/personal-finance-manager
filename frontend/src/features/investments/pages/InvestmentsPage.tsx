import { useState, type FormEvent } from "react";
import { Edit3, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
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
import { formatCurrency, formatPercent, getNumber, getString } from "@/lib/formatters";
import type { Investment, InvestmentPayload } from "@/types/finance.types";
import { useCreateInvestment, useInvestmentSummary, useInvestments, useUpdateInvestment } from "@/features/api-hooks";

const investmentTypes = ["mutual-fund", "sip", "stocks", "fd", "ppf", "nps", "other"];
const emptyInvestmentForm: InvestmentPayload = {
  name: "",
  type: "mutual-fund",
  amountInvested: 0,
  currentValuation: 0,
  platform: "",
};

export function InvestmentsPage() {
  const investments = useInvestments();
  const summary = useInvestmentSummary();
  const createInvestment = useCreateInvestment();
  const updateInvestment = useUpdateInvestment();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);
  const [form, setForm] = useState<InvestmentPayload>(emptyInvestmentForm);
  const [editForm, setEditForm] = useState<InvestmentPayload>(emptyInvestmentForm);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createInvestment.mutate(form, {
      onSuccess: () => {
        setForm(emptyInvestmentForm);
        setCreateOpen(false);
      },
    });
  }

  function openEdit(investment: Investment) {
    setEditingInvestment(investment);
    setEditForm({
      name: investment.name,
      type: getString(investment, "type", "mutual-fund"),
      amountInvested: getNumber(investment, "amountInvested"),
      currentValuation: getNumber(investment, "currentValuation"),
      platform: getString(investment, "platform"),
      units: getNumber(investment, "units"),
      notes: getString(investment, "notes"),
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingInvestment) return;

    updateInvestment.mutate(
      {
        id: editingInvestment._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingInvestment(null),
      }
    );
  }

  function renderInvestmentForm({
    value,
    onChange,
    isPending,
    submitLabel,
  }: {
    value: InvestmentPayload;
    onChange: (value: InvestmentPayload) => void;
    isPending: boolean;
    submitLabel: string;
  }) {
    return (
      <>
        <label>
          Name
          <input required value={getString(value, "name")} onChange={(event) => onChange({ ...value, name: event.target.value })} />
        </label>
        <label>
          Type
          <select value={getString(value, "type")} onChange={(event) => onChange({ ...value, type: event.target.value })}>
            {investmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label>
          Invested amount
          <input min="0" type="number" value={getNumber(value, "amountInvested")} onChange={(event) => onChange({ ...value, amountInvested: Number(event.target.value) })} />
        </label>
        <label>
          Current value
          <input min="0" type="number" value={getNumber(value, "currentValuation")} onChange={(event) => onChange({ ...value, currentValuation: Number(event.target.value) })} />
        </label>
        <label className="form-grid__wide">
          Platform
          <input value={getString(value, "platform")} onChange={(event) => onChange({ ...value, platform: event.target.value })} />
        </label>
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
        title="Investments"
        description="Track portfolio value, contributions, and investment history."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Create investment
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create investment</DialogTitle>
                <DialogDescription>Add a portfolio item and its current valuation.</DialogDescription>
              </DialogHeader>
              <form className="form-grid" onSubmit={handleSubmit}>
                {renderInvestmentForm({
                  value: form,
                  onChange: setForm,
                  isPending: createInvestment.isPending,
                  submitLabel: "Create investment",
                })}
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <section className="stats-grid">
        <StatCard label="Invested" value={formatCurrency(getNumber(summary.data, "totalInvested"))} />
        <StatCard label="Current value" value={formatCurrency(getNumber(summary.data, "currentValuation"))} />
        <StatCard label="Profit / loss" value={formatCurrency(getNumber(summary.data, "profitLoss"))} hint={formatPercent(getNumber(summary.data, "profitLossPercent"))} />
      </section>

      <Surface>
          <SectionTitle title="Portfolio" />
          {investments.isLoading ? <LoadingState label="Loading investments" /> : null}
          {investments.isError ? <ErrorState error={investments.error} title="Could not load investments" onRetry={() => void investments.refetch()} /> : null}
          {!investments.isLoading && !investments.isError && investments.data?.length === 0 ? (
            <EmptyState title="No investments yet" description="Create an investment to start tracking valuation." />
          ) : null}
          <div className="list-stack">
            {(investments.data ?? []).map((investment) => (
              <article className="list-row" key={investment._id}>
                <span>
                  <strong>{investment.name}</strong>
                  <small>{getString(investment, "type")} - {getString(investment, "platform", "No platform")}</small>
                </span>
                <div className="row-actions">
                  <b>{formatCurrency(getNumber(investment, "currentValuation"))}</b>
                  <button
                    aria-label={`Edit ${investment.name}`}
                    className="icon-button"
                    type="button"
                    onClick={() => openEdit(investment)}
                  >
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Surface>

      <Dialog open={Boolean(editingInvestment)} onOpenChange={(open) => !open && setEditingInvestment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit investment</DialogTitle>
            <DialogDescription>Update investment details and valuation.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            {renderInvestmentForm({
              value: editForm,
              onChange: setEditForm,
              isPending: updateInvestment.isPending,
              submitLabel: "Save changes",
            })}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
