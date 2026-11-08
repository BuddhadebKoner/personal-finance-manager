import { useState, type FormEvent, type ReactNode } from "react";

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
import { AmountLevelInput } from "@/features/transactions/components/AmountLevelInput";
import { formatAccountOptionLabel, todayInputValue } from "@/lib/formatters";
import type { Account, Category, TransactionPayload } from "@/types/finance.types";
import { isApiError } from "@/types/api.types";
import { useAccounts, useCategories, useCreateTransaction } from "@/features/api-hooks";

const transactionTypes = [
  "expense",
  "income",
  "transfer",
  "savings",
  "investment",
  "loan-payment",
  "loan-disbursement",
];
const balanceLimitedTypes = ["expense", "transfer", "savings", "investment", "loan-payment"];

type TransactionFormState = Omit<TransactionPayload, "amount"> & {
  amount: string;
};

function initialTransactionForm(): TransactionFormState {
  return {
    type: "expense",
    amount: "",
    date: todayInputValue(),
    accountId: "",
    categoryId: "",
    toAccountId: "",
    description: "",
  };
}

function transactionErrorMessage(error: unknown) {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return "Could not save transaction.";
}

export function TransactionCreateDialog({ trigger }: { trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<TransactionFormState>(() => initialTransactionForm());
  const accounts = useAccounts(undefined, { enabled: open });
  const categories = useCategories(undefined, { enabled: open });
  const createTransaction = useCreateTransaction();
  const accountList = accounts.data ?? [];
  const categoryList = categories.data ?? [];
  const selectedAccountId = String(form.accountId ?? "");
  const selectedDestinationId = String(form.toAccountId ?? "");
  const selectedAccount = accountList.find((account: Account) => account._id === selectedAccountId);
  const amountMax = balanceLimitedTypes.includes(String(form.type))
    ? Math.max(Number(selectedAccount?.currentBalance ?? 0), 10_000)
    : 200_000;
  const amountValue = Number(form.amount);
  const canSubmit = Boolean(
    selectedAccountId &&
      form.amount &&
      amountValue > 0 &&
      (form.type !== "transfer" || (selectedDestinationId && selectedDestinationId !== selectedAccountId)),
  );
  const errorMessage = createTransaction.isError
    ? transactionErrorMessage(createTransaction.error)
    : "";

  function updateForm(key: keyof TransactionFormState, value: string | number) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) createTransaction.reset();
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const payload: TransactionPayload = {
      ...form,
      amount: amountValue,
      categoryId: form.categoryId || undefined,
      toAccountId: form.type === "transfer" ? form.toAccountId : undefined,
    };

    createTransaction.mutate(payload, {
      onSuccess: () => {
        setForm(initialTransactionForm());
        setOpen(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add transaction</DialogTitle>
          <DialogDescription>Record income, expenses, transfers, savings, and investments.</DialogDescription>
        </DialogHeader>
        <form className="form-grid" onSubmit={handleCreate}>
          <label>
            Type
            <select
              required
              value={String(form.type)}
              onChange={(event) => updateForm("type", event.target.value)}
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
              value={form.amount}
              onChange={(nextValue) => updateForm("amount", nextValue)}
            />
          </div>
          <label>
            Date
            <input
              required
              type="date"
              value={String(form.date)}
              onChange={(event) => updateForm("date", event.target.value)}
            />
          </label>
          <label>
            Account
            <select
              required
              value={String(form.accountId)}
              onChange={(event) => updateForm("accountId", event.target.value)}
            >
              <option value="">Select account</option>
              {accountList.map((account: Account) => (
                <option key={account._id} value={account._id}>
                  {formatAccountOptionLabel(account)}
                </option>
              ))}
            </select>
          </label>
          {form.type === "transfer" ? (
            <label>
              To account
              <select
                required
                value={String(form.toAccountId ?? "")}
                onChange={(event) => updateForm("toAccountId", event.target.value)}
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
                value={String(form.categoryId ?? "")}
                onChange={(event) => updateForm("categoryId", event.target.value)}
              >
                <option value="">Optional category</option>
              {categoryList.map((category: Category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
              </select>
            </label>
          )}
          <label className="form-grid__wide">
            Description
            <input
              maxLength={500}
              placeholder="Short note"
              type="text"
              value={String(form.description ?? "")}
              onChange={(event) => updateForm("description", event.target.value)}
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
            <button
              className="button button--primary"
              disabled={!canSubmit || createTransaction.isPending}
              type="submit"
            >
              {createTransaction.isPending ? "Saving..." : "Save transaction"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { balanceLimitedTypes, transactionTypes };
