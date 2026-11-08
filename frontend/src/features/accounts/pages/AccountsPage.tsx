import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency } from "@/lib/formatters";
import type { AccountPayload } from "@/types/finance.types";
import { useAccounts, useCreateAccount } from "@/features/api-hooks";

const accountTypes = ["savings", "current", "salary", "cash", "wallet", "other"];

export function AccountsPage() {
  const accounts = useAccounts();
  const createAccount = useCreateAccount();
  const [form, setForm] = useState<AccountPayload>({
    name: "",
    type: "savings",
    openingBalance: 0,
    institution: "",
  });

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
        onSuccess: () =>
          setForm({ name: "", type: "savings", openingBalance: 0, institution: "" }),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Accounts"
        description="Track cash, bank, salary, wallet, and other account balances."
      />

      <section className="stats-grid">
        <StatCard label="Total balance" value={formatCurrency(totalBalance)} />
        <StatCard label="Active accounts" value={accounts.data?.length ?? 0} />
        <StatCard label="Default currency" value="INR" />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Add account" />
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
            <button className="button button--primary form-grid__wide" disabled={createAccount.isPending} type="submit">
              <Plus aria-hidden="true" size={16} />
              {createAccount.isPending ? "Saving..." : "Create account"}
            </button>
          </form>
        </Surface>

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
                <b>{formatCurrency(account.currentBalance)}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
