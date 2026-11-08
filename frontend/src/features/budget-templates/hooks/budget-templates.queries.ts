import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { budgetTemplatesApi } from "@/features/budget-templates/api/budget-templates.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

export function useBudgetTemplates(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.budgetTemplates.list(params),
    queryFn: ({ signal }) => budgetTemplatesApi.list({ params, signal }),
  });
}

export function useBudgetTemplate(id?: string) {
  return useQuery({
    queryKey: queryKeys.budgetTemplates.detail(id ?? ""),
    queryFn: ({ signal }) => budgetTemplatesApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateBudgetTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetTemplatesApi.create,
    meta: { successMessage: "Budget template created successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.budgetTemplates.all });
    },
  });
}

export function useUpdateBudgetTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetTemplatesApi.update,
    meta: { successMessage: "Budget template updated successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.budgetTemplates.all });
    },
  });
}

export function useDeleteBudgetTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetTemplatesApi.remove,
    meta: { successMessage: "Budget template deleted successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.budgetTemplates.all });
    },
  });
}

export function useApplyBudgetTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetTemplatesApi.apply,
    meta: { successMessage: "Budget template applied successfully." },
    onSuccess() {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.budgetTemplates.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}
