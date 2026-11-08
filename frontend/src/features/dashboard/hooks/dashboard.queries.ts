import { useQuery } from "@tanstack/react-query";

import { dashboardApi } from "@/features/dashboard/api/dashboard.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

const dashboardRealtimeOptions = {
  staleTime: 60_000,
  gcTime: 10 * 60_000,
};

export function useDashboardOverview(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.overview(params),
    queryFn: ({ signal }) => dashboardApi.overview({ params, signal }),
    ...dashboardRealtimeOptions,
  });
}

export function useDashboardCashFlow(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.cashFlow(params),
    queryFn: ({ signal }) => dashboardApi.cashFlow({ params, signal }),
  });
}

export function useDashboardBudgetSummary(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.budgetSummary(params),
    queryFn: ({ signal }) => dashboardApi.budgetSummary({ params, signal }),
  });
}

export function useDashboardIncomeExpense(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.incomeExpense(params),
    queryFn: ({ signal }) => dashboardApi.incomeExpense({ params, signal }),
  });
}

export function useDashboardCategoryBreakdown(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.categoryBreakdown(params),
    queryFn: ({ signal }) => dashboardApi.categoryBreakdown({ params, signal }),
  });
}

export function useDashboardNetWorth(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.netWorth(params),
    queryFn: ({ signal }) => dashboardApi.netWorth({ params, signal }),
  });
}

export function useDashboardFinancialPeriod(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.financialPeriod(params),
    queryFn: ({ signal }) => dashboardApi.financialPeriod({ params, signal }),
    ...dashboardRealtimeOptions,
  });
}

export function useDashboardFinancialHealth(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.dashboard.financialHealth(params),
    queryFn: ({ signal }) => dashboardApi.financialHealth({ params, signal }),
    ...dashboardRealtimeOptions,
  });
}
