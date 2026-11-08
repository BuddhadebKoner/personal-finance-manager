import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import { TransactionCreateDialog, transactionTypes } from "@/features/transactions/components/TransactionCreateDialog";
import { useTransactionSummary, useTransactions } from "@/features/api-hooks";
import { formatCurrency, formatDate, getNumber, toId } from "@/lib/formatters";

export function ActivityPage() {
  const transactions = useTransactions({ page: 1, limit: 10 });
  const summary = useTransactionSummary();

  return (
    <div className="page-stack">
      <PageHeader
        title="Activity"
        description="Latest financial movement across your accounts."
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

      <Surface>
        <div className="section-title-row">
          <SectionTitle title="Latest activity" />
          <Link className="button button--secondary" to="/transactions">
            Show more
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        {transactions.isLoading ? <LoadingState label="Loading recent activity" /> : null}
        {transactions.isError ? (
          <ErrorState
            error={transactions.error}
            title="Could not load recent activity"
            onRetry={() => void transactions.refetch()}
          />
        ) : null}
        {!transactions.isLoading && !transactions.isError && transactions.data?.items.length === 0 ? (
          <EmptyState title="No activity yet" description="Add a transaction to start tracking movement." />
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
