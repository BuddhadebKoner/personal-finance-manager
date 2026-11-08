import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Edit3, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { TransactionCreateDialog } from "@/features/transactions/components/TransactionCreateDialog";
import {
  dateInputValue,
  formatAccountOptionLabel,
  formatCurrency,
  formatDate,
  toId,
  todayInputValue,
} from "@/lib/formatters";
import type { Account, Category, Transaction, TransactionPayload } from "@/types/finance.types";
import { isApiError } from "@/types/api.types";
import {
  useAccounts,
  useCategories,
  useTransactions,
  useUpdateTransaction,
} from "@/features/api-hooks";
import { AmountLevelInput } from "@/features/transactions/components/AmountLevelInput";
import {
  balanceLimitedTypes,
  transactionTypes,
} from "@/features/transactions/components/TransactionCreateDialog";

type TransactionEditFormState = Omit<TransactionPayload, "amount"> & {
  amount: string;
};

function transactionErrorMessage(error: unknown) {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return "Could not update transaction.";
}

export function TransactionsPage() {
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const categoryId = searchParams.get("categoryId") ?? "";
  const accountId = searchParams.get("accountId") ?? "";
  const type = searchParams.get("type") ?? "";
  const month = searchParams.get("month") ?? "";
  const year = searchParams.get("year") ?? "";
  const hasRouteFilter = Boolean(categoryId || accountId || type || month || year);
  const params = useMemo(
    () => ({
      page,
      limit: 20,
      categoryId: categoryId || undefined,
      accountId: accountId || undefined,
      type: type || undefined,
      month: month || undefined,
      year: year || undefined,
    }),
    [accountId, categoryId, month, page, type, year]
  );

  const transactions = useTransactions(params);
  const accounts = useAccounts();
  const categories = useCategories();
  const updateTransaction = useUpdateTransaction();
  const [editForm, setEditForm] = useState<TransactionEditFormState>({
    type: "expense",
    amount: "",
    date: todayInputValue(),
    accountId: "",
    toAccountId: "",
    categoryId: "",
    description: "",
    notes: "",
  });
  const pagination = transactions.data?.pagination;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);
  const accountList = accounts.data ?? [];
  const categoryList = categories.data ?? [];
  const selectedAccountId = String(editForm.accountId ?? "");
  const selectedDestinationId = String(editForm.toAccountId ?? "");
  const selectedAccount = accountList.find((account: Account) => account._id === selectedAccountId);
  const editAmount = Number(editForm.amount);
  const amountMax = balanceLimitedTypes.includes(String(editForm.type))
    ? Math.max(Number(selectedAccount?.currentBalance ?? 0), editAmount || 0, 10_000)
    : 200_000;
  const canSubmitEdit = Boolean(
    selectedAccountId &&
      editForm.amount &&
      editAmount > 0 &&
      (editForm.type !== "transfer" || (selectedDestinationId && selectedDestinationId !== selectedAccountId)),
  );
  const errorMessage = updateTransaction.isError
    ? transactionErrorMessage(updateTransaction.error)
    : "";

  useEffect(() => {
    setPage(1);
  }, [accountId, categoryId, month, type, year]);

  function openEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    updateTransaction.reset();
    setEditForm({
      type: transaction.type,
      amount: String(transaction.amount ?? 0),
      accountId: toId(transaction.accountId),
      toAccountId: toId(transaction.toAccountId),
      date: dateInputValue(transaction.date),
      categoryId: toId(transaction.categoryId),
      description: transaction.description ?? "",
      notes: transaction.notes ?? "",
    });
  }

  function updateEditForm(key: keyof TransactionEditFormState, value: string | number) {
    setEditForm((current) => ({ ...current, [key]: value }));
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingTransaction || !canSubmitEdit) return;

    updateTransaction.mutate(
      {
        id: editingTransaction._id,
        data: {
          type: editForm.type,
          amount: editAmount,
          accountId: editForm.accountId,
          toAccountId: editForm.type === "transfer" ? editForm.toAccountId : null,
          categoryId: editForm.type === "transfer" ? null : editForm.categoryId || null,
          date: editForm.date,
          description: editForm.description,
          notes: editForm.notes,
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
        title="Transactions"
        description="Paginated transaction history."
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

      <Surface>
        <div className="section-title-row">
          <SectionTitle
            title={hasRouteFilter ? "Filtered transactions" : "Transaction history"}
            description={hasRouteFilter ? "Showing transactions from the selected dashboard context." : "Server-paginated history."}
          />
          {hasRouteFilter ? (
            <Link className="button button--secondary" to="/transactions">
              Clear
            </Link>
          ) : null}
        </div>
        {transactions.isLoading ? <LoadingState label="Loading transactions" /> : null}
        {transactions.isError ? (
          <ErrorState
            error={transactions.error}
            title="Could not load transactions"
            onRetry={() => void transactions.refetch()}
          />
        ) : null}
        {!transactions.isLoading && !transactions.isError && transactions.data?.items.length === 0 ? (
          <EmptyState title="No transactions found" description="Add a transaction to start your history." />
        ) : null}
        <div className="list-stack">
          {(transactions.data?.items ?? []).map((transaction) => (
            <article className="list-row" key={transaction._id}>
              <span>
                <strong>{transaction.description || transaction.type}</strong>
                <small>
                  {formatDate(transaction.date)} - {transaction.type}
                  {accountList.find((account: Account) => account._id === toId(transaction.accountId))?.name
                    ? ` - ${accountList.find((account: Account) => account._id === toId(transaction.accountId))?.name}`
                    : ""}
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
        {pagination ? (
          <div className="pagination-row">
            <small>
              Page {pagination.page} of {totalPages} - {pagination.total} records
            </small>
            <div className="row-actions">
              <button
                className="button button--secondary"
                disabled={page <= 1 || transactions.isFetching}
                type="button"
                onClick={() => setPage((current) => Math.max(current - 1, 1))}
              >
                <ChevronLeft aria-hidden="true" size={16} />
                Previous
              </button>
              <button
                className="button button--secondary"
                disabled={page >= totalPages || transactions.isFetching}
                type="button"
                onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
              >
                Next
                <ChevronRight aria-hidden="true" size={16} />
              </button>
            </div>
          </div>
        ) : null}
      </Surface>

      <Dialog open={Boolean(editingTransaction)} onOpenChange={(open) => !open && setEditingTransaction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit transaction</DialogTitle>
            <DialogDescription>Update amount, type, account, date, category, description, and notes.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            <label>
              Type
              <select
                required
                value={String(editForm.type ?? "expense")}
                onChange={(event) => updateEditForm("type", event.target.value)}
              >
                {transactionTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid__wide">
              <AmountLevelInput
                max={amountMax}
                value={editForm.amount}
                onChange={(nextValue) => updateEditForm("amount", nextValue)}
              />
            </div>
            <label>
              Date
              <input
                required
                type="date"
                value={String(editForm.date)}
                onChange={(event) => updateEditForm("date", event.target.value)}
              />
            </label>
            <label>
              Account
              <select
                required
                value={String(editForm.accountId ?? "")}
                onChange={(event) => updateEditForm("accountId", event.target.value)}
              >
                <option value="">Select account</option>
                {accountList.map((account: Account) => (
                  <option key={account._id} value={account._id}>
                    {formatAccountOptionLabel(account)}
                  </option>
                ))}
              </select>
            </label>
            {editForm.type === "transfer" ? (
              <label>
                To account
                <select
                  required
                  value={String(editForm.toAccountId ?? "")}
                  onChange={(event) => updateEditForm("toAccountId", event.target.value)}
                >
                  <option value="">Select destination</option>
                  {accountList.map((account: Account) => (
                    <option
                      disabled={account._id === selectedAccountId}
                      key={account._id}
                      value={account._id}
                    >
                      {formatAccountOptionLabel(account)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label>
                Category
                <select
                  value={String(editForm.categoryId ?? "")}
                  onChange={(event) => updateEditForm("categoryId", event.target.value)}
                >
                  <option value="">No category</option>
                  {categoryList.map((category: Category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Payment method
              <select
                value={String(editForm.paymentMethod ?? "")}
                onChange={(event) => updateEditForm("paymentMethod", event.target.value)}
              >
                <option value="">No payment method</option>
                <option value="cash">cash</option>
                <option value="upi">upi</option>
                <option value="card">card</option>
                <option value="netbanking">netbanking</option>
                <option value="cheque">cheque</option>
                <option value="other">other</option>
              </select>
            </label>
            <label className="form-grid__wide">
              Description
              <input
                maxLength={500}
                value={String(editForm.description ?? "")}
                onChange={(event) => updateEditForm("description", event.target.value)}
              />
            </label>
            <label className="form-grid__wide">
              Notes
              <textarea
                rows={3}
                value={String(editForm.notes ?? "")}
                onChange={(event) => updateEditForm("notes", event.target.value)}
              />
            </label>
            {errorMessage ? (
              <p className="form-message form-message--error form-grid__wide">{errorMessage}</p>
            ) : null}
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={!canSubmitEdit || updateTransaction.isPending} type="submit">
                {updateTransaction.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
