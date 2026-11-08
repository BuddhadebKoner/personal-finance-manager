import { Download } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import { formatCurrency, getArray, getNumber, getString } from "@/lib/formatters";
import type { UnknownRecord } from "@/types/api.types";
import {
  useCashFlowReport,
  useExportBudgets,
  useExportMonthlyReport,
  useExportTransactions,
  useMonthlyReport,
  useNetWorthReport,
} from "@/features/api-hooks";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const monthly = useMonthlyReport();
  const cashFlow = useCashFlowReport();
  const netWorth = useNetWorthReport();
  const exportTransactions = useExportTransactions();
  const exportBudgets = useExportBudgets();
  const exportMonthly = useExportMonthlyReport();

  return (
    <div className="page-stack">
      <PageHeader title="Reports" description="Backend-generated summaries and CSV exports." />

      <section className="stats-grid">
        <StatCard label="Net worth" value={formatCurrency(getNumber(netWorth.data, "netWorth"))} />
        <StatCard label="Cash inflow" value={formatCurrency(getNumber(cashFlow.data, "cashFlow.inflow"))} />
        <StatCard label="Cash outflow" value={formatCurrency(getNumber(cashFlow.data, "cashFlow.outflow"))} />
      </section>

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Monthly report" />
          {monthly.isLoading ? <LoadingState label="Loading monthly report" /> : null}
          {monthly.isError ? <ErrorState error={monthly.error} title="Could not load monthly report" /> : null}
          <div className="key-value-grid">
            {Object.entries(monthly.data ?? {}).slice(0, 12).map(([key, value]) => (
              <div key={key}>
                <span>{key}</span>
                <strong>{typeof value === "number" ? formatCurrency(value) : getString({ value }, "value", "Available")}</strong>
              </div>
            ))}
          </div>
        </Surface>

        <Surface>
          <SectionTitle title="Net worth" />
          {netWorth.isLoading ? <LoadingState label="Loading net worth" /> : null}
          {netWorth.isError ? <ErrorState error={netWorth.error} title="Could not load net worth" /> : null}
          <div className="list-stack">
            {getArray<UnknownRecord>(netWorth.data, "assets.byType").map((row, index) => (
              <article className="list-row" key={`${getString(row, "type")}-${index}`}>
                <span>
                  <strong>{getString(row, "type", "Asset")}</strong>
                  <small>Asset category</small>
                </span>
                <b>{formatCurrency(getNumber(row, "total"))}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>

      <Surface>
        <SectionTitle title="Exports" description="Download Excel-compatible CSV files." />
        <div className="action-row">
          <button
            className="button button--secondary"
            disabled={exportTransactions.isPending}
            type="button"
            onClick={() =>
              exportTransactions.mutate(undefined, {
                onSuccess: (blob) => downloadBlob(blob, "transactions.csv"),
              })
            }
          >
            <Download aria-hidden="true" size={16} />
            Transactions CSV
          </button>
          <button
            className="button button--secondary"
            disabled={exportBudgets.isPending}
            type="button"
            onClick={() =>
              exportBudgets.mutate(undefined, {
                onSuccess: (blob) => downloadBlob(blob, "budgets.csv"),
              })
            }
          >
            <Download aria-hidden="true" size={16} />
            Budgets CSV
          </button>
          <button
            className="button button--secondary"
            disabled={exportMonthly.isPending}
            type="button"
            onClick={() =>
              exportMonthly.mutate(undefined, {
                onSuccess: (blob) => downloadBlob(blob, "monthly-report.csv"),
              })
            }
          >
            <Download aria-hidden="true" size={16} />
            Monthly report CSV
          </button>
        </div>
      </Surface>
    </div>
  );
}
