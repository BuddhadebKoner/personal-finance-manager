import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Edit3, FileDown, Plus, Star } from "lucide-react";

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
import { accountsApi } from "@/features/accounts/api/accounts.api";
import { formatCurrency } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "@/lib/toast";
import {
  defaultBudgetSetup,
  getTemplateErrorMessage,
  getTemplateImportDescription,
  templateNameKey,
} from "@/features/setup/default-budget-template";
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
  const queryClient = useQueryClient();
  const accounts = useAccounts();
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [isImportingTemplate, setIsImportingTemplate] = useState(false);
  const [form, setForm] = useState<AccountPayload>(emptyAccountForm);
  const [editForm, setEditForm] = useState<AccountPayload>(emptyAccountForm);

  const totalBalance = (accounts.data ?? []).reduce(
    (sum, account) => sum + Number(account.currentBalance ?? 0),
    0
  );
  const favoriteCount = (accounts.data ?? []).filter((account) => account.isFavorite).length;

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

  function toggleFavorite(account: Account) {
    updateAccount.mutate({
      id: account._id,
      data: { isFavorite: !account.isFavorite },
    });
  }

  async function handleImportDefaultAccounts() {
    const existingNames = new Set((accounts.data ?? []).map((account) => templateNameKey(account.name)));
    const missingAccounts = defaultBudgetSetup.accounts.filter(
      (account) => !existingNames.has(templateNameKey(account.name))
    );

    setIsImportingTemplate(true);
    try {
      await Promise.all(missingAccounts.map((account) => accountsApi.create(account)));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      ]);

      if (missingAccounts.length === 0) {
        toast.info("Default accounts already imported.", {
          description: "All template accounts already exist.",
        });
      } else {
        toast.success("Default accounts imported.", {
          description: getTemplateImportDescription(
            missingAccounts.length,
            defaultBudgetSetup.accounts.length,
            "accounts"
          ),
        });
      }
    } catch (error) {
      toast.error("Default accounts import failed.", {
        description: getTemplateErrorMessage(error),
      });
    } finally {
      setIsImportingTemplate(false);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Accounts"
        description="Track cash, bank, salary, wallet, and other account balances."
        action={
          <div className="action-row">
            <button
              className="button button--secondary"
              disabled={isImportingTemplate || accounts.isLoading}
              type="button"
              onClick={() => void handleImportDefaultAccounts()}
            >
              <FileDown aria-hidden="true" size={16} />
              {isImportingTemplate ? "Importing..." : "Import default template"}
            </button>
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
          </div>
        }
      />

      <section className="stats-grid">
        <StatCard label="Total balance" value={formatCurrency(totalBalance)} />
        <StatCard label="Active accounts" value={accounts.data?.length ?? 0} />
        <StatCard label="Starred accounts" value={`${favoriteCount} / 3`} hint="Home shows first 2" />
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
                    aria-label={account.isFavorite ? `Unstar ${account.name}` : `Star ${account.name}`}
                    aria-pressed={Boolean(account.isFavorite)}
                    className={`icon-button ${account.isFavorite ? "icon-button--active" : ""}`}
                    disabled={updateAccount.isPending}
                    title={account.isFavorite ? "Remove from Home" : "Show on Home"}
                    type="button"
                    onClick={() => toggleFavorite(account)}
                  >
                    <Star aria-hidden="true" fill={account.isFavorite ? "currentColor" : "none"} size={16} />
                  </button>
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
