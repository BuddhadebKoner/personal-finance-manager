import { useQuery } from "@tanstack/react-query";

import { reportsApi } from "@/features/reports/api/reports.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

export function useDailyReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.daily(params),
    queryFn: ({ signal }) => reportsApi.daily({ params, signal }),
  });
}

export function useMonthlyReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.monthly(params),
    queryFn: ({ signal }) => reportsApi.monthly({ params, signal }),
  });
}

export function useYearlyReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.yearly(params),
    queryFn: ({ signal }) => reportsApi.yearly({ params, signal }),
  });
}

export function useCategoryReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.category(params),
    queryFn: ({ signal }) => reportsApi.category({ params, signal }),
  });
}

export function useCashFlowReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.cashFlow(params),
    queryFn: ({ signal }) => reportsApi.cashFlow({ params, signal }),
  });
}

export function useLoanReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.loan(params),
    queryFn: ({ signal }) => reportsApi.loan({ params, signal }),
  });
}

export function useInvestmentsReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.investments(params),
    queryFn: ({ signal }) => reportsApi.investments({ params, signal }),
  });
}

export function useNetWorthReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.netWorth(params),
    queryFn: ({ signal }) => reportsApi.netWorth({ params, signal }),
  });
}

export function useHistoryReport(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.reports.history(params),
    queryFn: ({ signal }) => reportsApi.history({ params, signal }),
  });
}
