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
import { formatCurrency, getNumber, getString } from "@/lib/formatters";
import type { Loan, LoanPayload } from "@/types/finance.types";
import { useCreateLoan, useLoans, useUpdateLoan } from "@/features/api-hooks";

const loanTypes = ["education", "home", "personal", "vehicle", "business", "other"];
const emptyLoanForm: LoanPayload = {
  bankName: "",
  loanType: "personal",
  sanctionedAmount: 0,
  disbursedAmount: 0,
  principalOutstanding: 0,
  interestRate: 0,
  installmentAmount: 0,
};

export function LoansPage() {
  const loans = useLoans();
  const createLoan = useCreateLoan();
  const updateLoan = useUpdateLoan();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [form, setForm] = useState<LoanPayload>(emptyLoanForm);
  const [editForm, setEditForm] = useState<LoanPayload>(emptyLoanForm);

  const outstanding = (loans.data ?? []).reduce(
    (sum, loan) => sum + getNumber(loan, "principalOutstanding"),
    0
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createLoan.mutate(form, {
      onSuccess: () => {
        setForm(emptyLoanForm);
        setCreateOpen(false);
      },
    });
  }

  function openEdit(loan: Loan) {
    setEditingLoan(loan);
    setEditForm({
      bankName: getString(loan, "bankName"),
      name: getString(loan, "name"),
      loanType: getString(loan, "loanType", "personal"),
      sanctionedAmount: getNumber(loan, "sanctionedAmount"),
      disbursedAmount: getNumber(loan, "disbursedAmount"),
      principalOutstanding: getNumber(loan, "principalOutstanding"),
      interestRate: getNumber(loan, "interestRate"),
      installmentAmount: getNumber(loan, "installmentAmount"),
      notes: getString(loan, "notes"),
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingLoan) return;

    updateLoan.mutate(
      {
        id: editingLoan._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingLoan(null),
      }
    );
  }

  function renderLoanForm({
    value,
    onChange,
    isPending,
    submitLabel,
  }: {
    value: LoanPayload;
    onChange: (value: LoanPayload) => void;
    isPending: boolean;
    submitLabel: string;
  }) {
    return (
      <>
        <label>
          Bank / provider
          <input required value={getString(value, "bankName")} onChange={(event) => onChange({ ...value, bankName: event.target.value })} />
        </label>
        <label>
          Display name
          <input value={getString(value, "name")} onChange={(event) => onChange({ ...value, name: event.target.value })} />
        </label>
        <label>
          Type
          <select value={getString(value, "loanType")} onChange={(event) => onChange({ ...value, loanType: event.target.value })}>
            {loanTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label>
          Sanctioned amount
          <input min="1" required type="number" value={getNumber(value, "sanctionedAmount")} onChange={(event) => onChange({ ...value, sanctionedAmount: Number(event.target.value) })} />
        </label>
        <label>
          Principal outstanding
          <input min="0" type="number" value={getNumber(value, "principalOutstanding")} onChange={(event) => onChange({ ...value, principalOutstanding: Number(event.target.value) })} />
        </label>
        <label>
          Interest rate
          <input min="0" step="0.01" type="number" value={getNumber(value, "interestRate")} onChange={(event) => onChange({ ...value, interestRate: Number(event.target.value) })} />
        </label>
        <label>
          EMI amount
          <input min="0" type="number" value={getNumber(value, "installmentAmount")} onChange={(event) => onChange({ ...value, installmentAmount: Number(event.target.value) })} />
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
        title="Loans"
        description="Track liabilities, EMI amounts, interest, and outstanding balances."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Create loan
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create loan</DialogTitle>
                <DialogDescription>Add a liability and its current repayment details.</DialogDescription>
              </DialogHeader>
              <form className="form-grid" onSubmit={handleSubmit}>
                {renderLoanForm({
                  value: form,
                  onChange: setForm,
                  isPending: createLoan.isPending,
                  submitLabel: "Create loan",
                })}
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <section className="stats-grid">
        <StatCard label="Total outstanding" value={formatCurrency(outstanding)} />
        <StatCard label="Active loans" value={loans.data?.length ?? 0} />
      </section>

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
                <div className="row-actions">
                  <b>{formatCurrency(getNumber(loan, "principalOutstanding"))}</b>
                  <button
                    aria-label={`Edit ${getString(loan, "name", "loan")}`}
                    className="icon-button"
                    type="button"
                    onClick={() => openEdit(loan)}
                  >
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Surface>

      <Dialog open={Boolean(editingLoan)} onOpenChange={(open) => !open && setEditingLoan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit loan</DialogTitle>
            <DialogDescription>Update liability identity, balances, EMI, and interest.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            {renderLoanForm({
              value: editForm,
              onChange: setEditForm,
              isPending: updateLoan.isPending,
              submitLabel: "Save changes",
            })}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
