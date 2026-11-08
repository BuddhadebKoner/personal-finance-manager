import { useState, type FormEvent } from "react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency, formatPercent, getNumber, getString } from "@/lib/formatters";
import type { InvestmentPayload } from "@/types/finance.types";
import { useCreateInvestment, useInvestmentSummary, useInvestments } from "@/features/api-hooks";

const investmentTypes = ["mutual-fund", "sip", "stocks", "fd", "ppf", "nps", "other"];

export function InvestmentsPage() {
  const investments = useInvestments();
  const summary = useInvestmentSummary();
  const createInvestment = useCreateInvestment();
  const [form, setForm] = useState<InvestmentPayload>({
    name: "",
    type: "mutual-fund",
    amountInvested: 0,
    currentValuation: 0,
    platform: "",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createInvestment.mutate(form, {
      onSuccess: () =>
        setForm({ name: "", type: "mutual-fund", amountInvested: 0, currentValuation: 0, platform: "" }),
    });
  }

  return (
    <div className="page-stack">
      <PageHeader title="Investments" description="Track portfolio value, contributions, and investment history." />

      <section className="stats-grid">
        <StatCard label="Invested" value={formatCurrency(getNumber(summary.data, "totalInvested"))} />
        <StatCard label="Current value" value={formatCurrency(getNumber(summary.data, "currentValuation"))} />
        <StatCard label="Profit / loss" value={formatCurrency(getNumber(summary.data, "profitLoss"))} hint={formatPercent(getNumber(summary.data, "profitLossPercent"))} />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create investment" />
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Name
              <input required value={getString(form, "name")} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label>
              Type
              <select value={getString(form, "type")} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>
                {investmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label>
              Invested amount
              <input min="0" type="number" value={getNumber(form, "amountInvested")} onChange={(event) => setForm((current) => ({ ...current, amountInvested: Number(event.target.value) }))} />
            </label>
            <label>
              Current value
              <input min="0" type="number" value={getNumber(form, "currentValuation")} onChange={(event) => setForm((current) => ({ ...current, currentValuation: Number(event.target.value) }))} />
            </label>
            <label className="form-grid__wide">
              Platform
              <input value={getString(form, "platform")} onChange={(event) => setForm((current) => ({ ...current, platform: event.target.value }))} />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createInvestment.isPending} type="submit">
              {createInvestment.isPending ? "Saving..." : "Create investment"}
            </button>
          </form>
        </Surface>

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
                <b>{formatCurrency(getNumber(investment, "currentValuation"))}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
