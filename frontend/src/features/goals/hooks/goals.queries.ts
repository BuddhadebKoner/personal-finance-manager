import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { goalsApi } from "@/features/goals/api/goals.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateGoalDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.goals.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useGoals(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.goals.list(params),
    queryFn: ({ signal }) => goalsApi.list({ params, signal }),
  });
}

export function useGoal(id?: string) {
  return useQuery({
    queryKey: queryKeys.goals.detail(id ?? ""),
    queryFn: ({ signal }) => goalsApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useGoalProgress(id?: string, params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.goals.progress(id ?? "", params),
    queryFn: ({ signal }) => goalsApi.progress({ id: id as string, params, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.create,
    meta: { successMessage: "Savings goal created successfully." },
    onSuccess() {
      void invalidateGoalDependents(queryClient);
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.update,
    meta: { successMessage: "Savings goal updated successfully." },
    onSuccess() {
      void invalidateGoalDependents(queryClient);
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.remove,
    meta: { successMessage: "Savings goal cancelled successfully." },
    onSuccess() {
      void invalidateGoalDependents(queryClient);
    },
  });
}

export function useCreateGoalContribution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.createContribution,
    meta: { successMessage: "Goal contribution recorded successfully." },
    onSuccess() {
      void invalidateGoalDependents(queryClient);
    },
  });
}
