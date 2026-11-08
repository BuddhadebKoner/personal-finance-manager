import { useMemo, useState, type FormEvent } from "react";
import { Filter, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import {
  formatCurrency,
  formatDate,
  getNumber,
  toId,
  todayInputValue,
} from "@/lib/formatters";
import type { Account, Category, TransactionPayload } from "@/types/finance.types";
import type { QueryParams } from "@/types/api.types";
import {
  useAccounts,
  useCategories,
  useCreateTransaction,
  useTransactionSummary,
  useTransactions,
} from "@/features/api-hooks";

const transactionTypes = [
  "expense",
  "income",
  "transfer",
  "savings",
  "investment",
  "loan-payment",
  "loan-disbursement",
];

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
  const params = useMemo(
    () => cleanParams({ page: 1, limit: 20, type, search, accountId, categoryId }),
    [accountId, categoryId, search, type]
  );

  const transactions = useTransactions(params);
  const summary = useTransactionSummary(params);
  const accounts = useAccounts();
  const categories = useCategories();
  const createTransaction = useCreateTransaction();

  const [form, setForm] = useState<TransactionPayload>({
    type: "expense",
    amount: 0,
    date: todayInputValue(),
    accountId: "",
    categoryId: "",
    toAccountId: "",
    description: "",
  });

  function updateForm(key: keyof TransactionPayload, value: string | number) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: TransactionPayload = {
      ...form,
      amount: Number(form.amount),
      categoryId: form.categoryId || undefined,
      toAccountId: form.type === "transfer" ? form.toAccountId : undefined,
    };

    createTransaction.mutate(payload, {
      onSuccess: () =>
        setForm({
          type: "expense",
          amount: 0,
          date: todayInputValue(),
          accountId: "",
          categoryId: "",
          toAccountId: "",
          description: "",
        }),
    });
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Activity"
        description="Search, filter, create, and review all financial transactions."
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

      <div className="content-grid content-grid--wide-left">
        <Surface>
          <SectionTitle title="Add transaction" description="Fast entry for income, expenses, transfers, and planning flows." />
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
            <label>
              Amount
              <input
                min="1"
                required
                type="number"
                value={Number(form.amount)}
                onChange={(event) => updateForm("amount", event.target.value)}
              />
            </label>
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
                {(accounts.data ?? []).map((account: Account) => (
                  <option key={account._id} value={account._id}>
                    {account.name}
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
                  {(accounts.data ?? []).map((account: Account) => (
                    <option key={account._id} value={account._id}>
                      {account.name}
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
                  {(categories.data ?? []).map((category: Category) => (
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
                type="text"
                value={String(form.description ?? "")}
                onChange={(event) => updateForm("description", event.target.value)}
              />
            </label>
            <button className="button button--primary form-grid__wide" disabled={createTransaction.isPending} type="submit">
              <Plus aria-hidden="true" size={16} />
              {createTransaction.isPending ? "Saving..." : "Save transaction"}
            </button>
          </form>
        </Surface>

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
                    {account.name}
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
              <b>{formatCurrency(transaction.amount)}</b>
            </article>
          ))}
        </div>
      </Surface>
    </div>
  );
}
