import { useState, type FormEvent } from "react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency, getNumber, getString } from "@/lib/formatters";
import type { LoanPayload } from "@/types/finance.types";
import { useCreateLoan, useLoans } from "@/features/api-hooks";

const loanTypes = ["education", "home", "personal", "vehicle", "business", "other"];

export function LoansPage() {
  const loans = useLoans();
  const createLoan = useCreateLoan();
  const [form, setForm] = useState<LoanPayload>({
    bankName: "",
    loanType: "personal",
    sanctionedAmount: 0,
    disbursedAmount: 0,
    principalOutstanding: 0,
    interestRate: 0,
    installmentAmount: 0,
  });

  const outstanding = (loans.data ?? []).reduce(
    (sum, loan) => sum + getNumber(loan, "principalOutstanding"),
    0
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createLoan.mutate(form, {
      onSuccess: () =>
        setForm({
          bankName: "",
          loanType: "personal",
          sanctionedAmount: 0,
          disbursedAmount: 0,
          principalOutstanding: 0,
          interestRate: 0,
          installmentAmount: 0,
        }),
    });
  }

  return (
    <div className="page-stack">
      <PageHeader title="Loans" description="Track liabilities, EMI amounts, interest, and outstanding balances." />

      <section className="stats-grid">
        <StatCard label="Total outstanding" value={formatCurrency(outstanding)} />
        <StatCard label="Active loans" value={loans.data?.length ?? 0} />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create loan" />
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Bank / provider
              <input required value={getString(form, "bankName")} onChange={(event) => setForm((current) => ({ ...current, bankName: event.target.value }))} />
            </label>
            <label>
              Type
              <select value={getString(form, "loanType")} onChange={(event) => setForm((current) => ({ ...current, loanType: event.target.value }))}>
                {loanTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label>
              Sanctioned amount
              <input min="1" required type="number" value={getNumber(form, "sanctionedAmount")} onChange={(event) => setForm((current) => ({ ...current, sanctionedAmount: Number(event.target.value) }))} />
            </label>
            <label>
              Principal outstanding
              <input min="0" type="number" value={getNumber(form, "principalOutstanding")} onChange={(event) => setForm((current) => ({ ...current, principalOutstanding: Number(event.target.value) }))} />
            </label>
            <label>
              Interest rate
              <input min="0" step="0.01" type="number" value={getNumber(form, "interestRate")} onChange={(event) => setForm((current) => ({ ...current, interestRate: Number(event.target.value) }))} />
            </label>
            <label>
              EMI amount
              <input min="0" type="number" value={getNumber(form, "installmentAmount")} onChange={(event) => setForm((current) => ({ ...current, installmentAmount: Number(event.target.value) }))} />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createLoan.isPending} type="submit">
              {createLoan.isPending ? "Saving..." : "Create loan"}
            </button>
          </form>
        </Surface>

        <Surface>
          <SectionTitle title="Loan list" />
          {loans.isLoading ? <LoadingState label="Loading loans" /> : null}
          {loans.isError ? <ErrorState error={loans.error} title="Could not load loans" onRetry={() => void loans.refetch()} /> : null}
          {!loans.isLoading && !loans.isError && loans.data?.length === 0 ? (
            <EmptyState title="No loans yet" description="Create a loan to track repayments and interest." />
          ) : null}
          <div className="list-stack">
            {(loans.data ?? []).map((loan) => (
              <article className="list-row" key={loan._id}>
                <span>
                  <strong>{getString(loan, "name", getString(loan, "bankName", "Loan"))}</strong>
                  <small>{getString(loan, "loanType")} - {getNumber(loan, "interestRate")}%</small>
                </span>
                <b>{formatCurrency(getNumber(loan, "principalOutstanding"))}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
