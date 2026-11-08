import { useMemo, useState, type FormEvent } from "react";
import { Edit3, Filter, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { TransactionCreateDialog, transactionTypes } from "@/features/transactions/components/TransactionCreateDialog";
import {
  dateInputValue,
  formatAccountOptionLabel,
  formatCurrency,
  formatDate,
  getNumber,
  toId,
  todayInputValue,
} from "@/lib/formatters";
import type { Account, Category, Transaction, TransactionPayload } from "@/types/finance.types";
import type { QueryParams } from "@/types/api.types";
import {
  useAccounts,
  useCategories,
  useTransactionSummary,
  useTransactions,
  useUpdateTransaction,
} from "@/features/api-hooks";

function cleanParams(params: QueryParams) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== undefined)
  );
}

export function TransactionsPage() {
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const params = useMemo(
    () => cleanParams({ page: 1, limit: 20, type, search, accountId, categoryId }),
    [accountId, categoryId, search, type]
  );

  const transactions = useTransactions(params);
  const summary = useTransactionSummary(params);
  const accounts = useAccounts();
  const categories = useCategories();
  const updateTransaction = useUpdateTransaction();
  const [editForm, setEditForm] = useState<TransactionPayload>({
    date: todayInputValue(),
    categoryId: "",
    description: "",
    notes: "",
  });

  function openEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setEditForm({
      date: dateInputValue(transaction.date),
      categoryId: toId(transaction.categoryId),
      description: transaction.description ?? "",
      notes: transaction.notes ?? "",
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingTransaction) return;

    updateTransaction.mutate(
      {
        id: editingTransaction._id,
        data: {
          date: editForm.date,
          description: editForm.description,
          notes: editForm.notes,
          ...(editForm.categoryId ? { categoryId: editForm.categoryId } : {}),
        },
      },
      {
        onSuccess: () => setEditingTransaction(null),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Activity"
        description="Search, filter, create, and review all financial transactions."
        action={
          <TransactionCreateDialog
            trigger={
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Add transaction
              </button>
            }
          />
        }
      />

      <section className="stats-grid" aria-label="Transaction summary">
        {transactionTypes.slice(0, 6).map((item) => (
          <StatCard
            key={item}
            label={item}
            value={formatCurrency(getNumber(summary.data, `${item}.total`))}
            hint={`${getNumber(summary.data, `${item}.count`)} records`}
          />
        ))}
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Filters" />
          <div className="filter-stack">
            <label>
              Search
              <input
                placeholder="Description or notes"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              Type
              <select value={type} onChange={(event) => setType(event.target.value)}>
                <option value="">All types</option>
                {transactionTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Account
              <select value={accountId} onChange={(event) => setAccountId(event.target.value)}>
                <option value="">All accounts</option>
                {(accounts.data ?? []).map((account: Account) => (
                  <option key={account._id} value={account._id}>
                    {formatAccountOptionLabel(account)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">All categories</option>
                {(categories.data ?? []).map((category: Category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="button button--secondary" type="button" onClick={() => {
              setType("");
              setSearch("");
              setAccountId("");
              setCategoryId("");
            }}>
              <Filter aria-hidden="true" size={16} />
              Clear filters
            </button>
          </div>
        </Surface>
      </div>

      <Surface>
        <SectionTitle title="Transactions" description="Server-paginated history." />
        {transactions.isLoading ? <LoadingState label="Loading transactions" /> : null}
        {transactions.isError ? (
          <ErrorState
            error={transactions.error}
            title="Could not load transactions"
            onRetry={() => void transactions.refetch()}
          />
        ) : null}
        {!transactions.isLoading && !transactions.isError && transactions.data?.items.length === 0 ? (
          <EmptyState title="No transactions found" description="Adjust filters or add a new transaction." />
        ) : null}
        <div className="list-stack">
          {(transactions.data?.items ?? []).map((transaction) => (
            <article className="list-row" key={transaction._id}>
              <span>
                <strong>{transaction.description || transaction.type}</strong>
                <small>
                  {formatDate(transaction.date)} - {transaction.type} - {toId(transaction.accountId)}
                </small>
              </span>
              <div className="row-actions">
                <b>{formatCurrency(transaction.amount)}</b>
                <button
                  aria-label={`Edit ${transaction.description || transaction.type}`}
                  className="icon-button"
                  type="button"
                  onClick={() => openEdit(transaction)}
                >
                  <Edit3 aria-hidden="true" size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </Surface>

      <Dialog open={Boolean(editingTransaction)} onOpenChange={(open) => !open && setEditingTransaction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit transaction</DialogTitle>
            <DialogDescription>Update date, category, description, and notes. Amount/type edits require recreate.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            <label>
              Date
              <input
                required
                type="date"
                value={String(editForm.date)}
                onChange={(event) => setEditForm((current) => ({ ...current, date: event.target.value }))}
              />
            </label>
            <label>
              Category
              <select
                value={String(editForm.categoryId ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, categoryId: event.target.value }))}
              >
                <option value="">Keep or no category</option>
                {(categories.data ?? []).map((category: Category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-grid__wide">
              Description
              <input
                maxLength={500}
                value={String(editForm.description ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, description: event.target.value }))}
              />
            </label>
            <label className="form-grid__wide">
              Notes
              <textarea
                rows={3}
                value={String(editForm.notes ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))}
              />
            </label>
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateTransaction.isPending} type="submit">
                {updateTransaction.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
