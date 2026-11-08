import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { budgetsApi } from "@/features/budgets/api/budgets.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateBudgetDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useBudgets(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.budgets.list(params),
    queryFn: ({ signal }) => budgetsApi.list({ params, signal }),
  });
}

export function useActiveBudget() {
  return useQuery({
    queryKey: queryKeys.budgets.active(),
    queryFn: ({ signal }) => budgetsApi.active({ signal }),
  });
}

export function useBudget(id?: string) {
  return useQuery({
    queryKey: queryKeys.budgets.detail(id ?? ""),
    queryFn: ({ signal }) => budgetsApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useBudgetPerformance(id?: string, params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.budgets.performance(id ?? "", params),
    queryFn: ({ signal }) =>
      budgetsApi.performance({ id: id as string, params, signal }),
    enabled: Boolean(id),
  });
}

export function useBudgetForecast(id?: string, params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.budgets.forecast(id ?? "", params),
    queryFn: ({ signal }) => budgetsApi.forecast({ id: id as string, params, signal }),
    enabled: Boolean(id),
  });
}

export function useBudgetCarryForwardPreview(id?: string, params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.budgets.carryForwardPreview(id ?? "", params),
    queryFn: ({ signal }) =>
      budgetsApi.carryForwardPreview({ id: id as string, params, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.create,
    meta: { successMessage: "Budget created successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function usePreviewNextBudgetPeriod() {
  return useMutation({
    mutationFn: budgetsApi.nextPreview,
    meta: { successMessage: "Next budget preview loaded." },
  });
}

export function useResetBudgetMonth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.resetMonth,
    meta: { successMessage: "Budget month reset successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all });
    },
  });
}

export function usePreviewBudgetMonthReset() {
  return useMutation({
    mutationFn: budgetsApi.resetMonth,
    meta: { successMessage: "Budget reset preview loaded." },
  });
}

export function useCarryForwardBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.carryForward,
    meta: { successMessage: "Budget rollover applied successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useApplyCarryForwardFromSourceBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.carryForwardFromSource,
    meta: { successMessage: "Budget rollover applied successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function usePreviewCarryForwardBudget() {
  return useMutation({
    mutationFn: budgetsApi.carryForward,
    meta: { successMessage: "Budget rollover preview loaded." },
  });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.update,
    meta: { successMessage: "Budget updated successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.remove,
    meta: { successMessage: "Budget deleted successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useActivateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.activate,
    meta: { successMessage: "Budget activated successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useAddBudgetAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.addAllocation,
    meta: { successMessage: "Budget allocation added successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useAddBudgetAllocations() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.addAllocations,
    meta: { successMessage: "Budget allocations added successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useUpdateBudgetAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.updateAllocation,
    meta: { successMessage: "Budget allocation updated successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useRemoveBudgetAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.removeAllocation,
    meta: { successMessage: "Budget allocation removed successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}

export function useCloseBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.close,
    meta: { successMessage: "Budget closed successfully." },
    onSuccess() {
      void invalidateBudgetDependents(queryClient);
    },
  });
}
