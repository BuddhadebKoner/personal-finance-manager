import { useMutation } from "@tanstack/react-query";

import { exportsApi, type ExportRequest } from "@/features/exports/api/exports.api";

export function useExportTransactions() {
  return useMutation({
    mutationFn: (request?: ExportRequest) => exportsApi.transactions(request),
    meta: { successMessage: "Transactions export ready." },
  });
}

export function useExportBudgets() {
  return useMutation({
    mutationFn: (request?: ExportRequest) => exportsApi.budgets(request),
    meta: { successMessage: "Budgets export ready." },
  });
}

export function useExportMonthlyReport() {
  return useMutation({
    mutationFn: (request?: ExportRequest) => exportsApi.monthlyReport(request),
    meta: { successMessage: "Monthly report export ready." },
  });
}

export function useExportYearlyReport() {
  return useMutation({
    mutationFn: (request?: ExportRequest) => exportsApi.yearlyReport(request),
    meta: { successMessage: "Yearly report export ready." },
  });
}
