import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { investmentsApi } from "@/features/investments/api/investments.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateInvestmentDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.investments.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useInvestments(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.investments.list(params),
    queryFn: ({ signal }) => investmentsApi.list({ params, signal }),
  });
}

export function useInvestmentSummary(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.investments.summary(params),
    queryFn: ({ signal }) => investmentsApi.summary({ params, signal }),
  });
}

export function useInvestment(id?: string) {
  return useQuery({
    queryKey: queryKeys.investments.detail(id ?? ""),
    queryFn: ({ signal }) => investmentsApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useInvestmentTransactions(id?: string) {
  return useQuery({
    queryKey: queryKeys.investments.transactions(id ?? ""),
    queryFn: ({ signal }) => investmentsApi.transactions({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: investmentsApi.create,
    meta: { successMessage: "Investment created successfully." },
    onSuccess() {
      void invalidateInvestmentDependents(queryClient);
    },
  });
}

export function useUpdateInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: investmentsApi.update,
    meta: { successMessage: "Investment updated successfully." },
    onSuccess() {
      void invalidateInvestmentDependents(queryClient);
    },
  });
}

export function useDeleteInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: investmentsApi.remove,
    meta: { successMessage: "Investment archived successfully." },
    onSuccess() {
      void invalidateInvestmentDependents(queryClient);
    },
  });
}

export function useCreateInvestmentTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: investmentsApi.createTransaction,
    meta: { successMessage: "Investment transaction recorded successfully." },
    onSuccess() {
      void invalidateInvestmentDependents(queryClient);
    },
  });
}
