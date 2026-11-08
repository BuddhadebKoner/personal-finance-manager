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
import { formatCurrency } from "@/lib/formatters";
import type { Account, AccountPayload } from "@/types/finance.types";
import { useAccounts, useCreateAccount, useUpdateAccount } from "@/features/api-hooks";

const accountTypes = ["savings", "current", "salary", "cash", "wallet", "other"];
const emptyAccountForm: AccountPayload = {
  name: "",
  type: "savings",
  openingBalance: 0,
  institution: "",
};

export function AccountsPage() {
  const accounts = useAccounts();
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [form, setForm] = useState<AccountPayload>(emptyAccountForm);
  const [editForm, setEditForm] = useState<AccountPayload>(emptyAccountForm);

  const totalBalance = (accounts.data ?? []).reduce(
    (sum, account) => sum + Number(account.currentBalance ?? 0),
    0
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createAccount.mutate(
      {
        ...form,
        openingBalance: Number(form.openingBalance ?? 0),
      },
      {
        onSuccess: () => {
          setForm(emptyAccountForm);
          setCreateOpen(false);
        },
      }
    );
  }

  function openEdit(account: Account) {
    setEditingAccount(account);
    setEditForm({
      name: account.name,
      type: account.type,
      institution: account.institution ?? "",
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingAccount) return;

    updateAccount.mutate(
      {
        id: editingAccount._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingAccount(null),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Accounts"
        description="Track cash, bank, salary, wallet, and other account balances."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Add account
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create account</DialogTitle>
                <DialogDescription>Add a cash, bank, salary, wallet, or other balance source.</DialogDescription>
              </DialogHeader>
              <form className="form-grid" onSubmit={handleSubmit}>
                <label>
                  Name
                  <input
                    required
                    value={String(form.name ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </label>
                <label>
                  Type
                  <select
                    required
                    value={String(form.type)}
                    onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                  >
                    {accountTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Opening balance
                  <input
                    min="0"
                    type="number"
                    value={Number(form.openingBalance ?? 0)}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, openingBalance: Number(event.target.value) }))
                    }
                  />
                </label>
                <label>
                  Institution
                  <input
                    value={String(form.institution ?? "")}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, institution: event.target.value }))
                    }
                  />
                </label>
                <DialogFooter className="form-grid__wide">
                  <DialogClose asChild>
                    <button className="button button--secondary" type="button">
                      Cancel
                    </button>
                  </DialogClose>
                  <button className="button button--primary" disabled={createAccount.isPending} type="submit">
                    {createAccount.isPending ? "Saving..." : "Create account"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <section className="stats-grid">
        <StatCard label="Total balance" value={formatCurrency(totalBalance)} />
        <StatCard label="Active accounts" value={accounts.data?.length ?? 0} />
        <StatCard label="Default currency" value="INR" />
      </section>

      <Surface>
          <SectionTitle title="Account list" />
          {accounts.isLoading ? <LoadingState label="Loading accounts" /> : null}
          {accounts.isError ? (
            <ErrorState
              error={accounts.error}
              title="Could not load accounts"
              onRetry={() => void accounts.refetch()}
            />
          ) : null}
          {!accounts.isLoading && !accounts.isError && accounts.data?.length === 0 ? (
            <EmptyState title="No accounts yet" description="Create an account before adding transactions." />
          ) : null}
          <div className="list-stack">
            {(accounts.data ?? []).map((account) => (
              <article className="list-row" key={account._id}>
                <span>
                  <strong>{account.name}</strong>
                  <small>{account.type}{account.institution ? ` - ${account.institution}` : ""}</small>
                </span>
                <div className="row-actions">
                  <b>{formatCurrency(account.currentBalance)}</b>
                  <button
                    aria-label={`Edit ${account.name}`}
                    className="icon-button"
                    type="button"
                    onClick={() => openEdit(account)}
                  >
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Surface>

      <Dialog open={Boolean(editingAccount)} onOpenChange={(open) => !open && setEditingAccount(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit account</DialogTitle>
            <DialogDescription>Update account identity fields. Balances change through transactions.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            <label>
              Name
              <input
                required
                value={String(editForm.name ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label>
              Type
              <select
                required
                value={String(editForm.type)}
                onChange={(event) => setEditForm((current) => ({ ...current, type: event.target.value }))}
              >
                {accountTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-grid__wide">
              Institution
              <input
                value={String(editForm.institution ?? "")}
                onChange={(event) =>
                  setEditForm((current) => ({ ...current, institution: event.target.value }))
                }
              />
            </label>
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateAccount.isPending} type="submit">
                {updateAccount.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
