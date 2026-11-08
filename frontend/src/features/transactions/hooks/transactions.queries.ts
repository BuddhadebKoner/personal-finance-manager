import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { transactionsApi } from "@/features/transactions/api/transactions.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateTransactionDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useTransactions(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.transactions.list(params),
    queryFn: ({ signal }) => transactionsApi.list({ params, signal }),
  });
}

export function useTransactionSummary(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.transactions.summary(params),
    queryFn: ({ signal }) => transactionsApi.summary({ params, signal }),
  });
}

export function useTransaction(id?: string) {
  return useQuery({
    queryKey: queryKeys.transactions.detail(id ?? ""),
    queryFn: ({ signal }) => transactionsApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.create,
    meta: { successMessage: "Transaction created successfully." },
    onSuccess() {
      void invalidateTransactionDependents(queryClient);
    },
  });
}

export function useBulkCreateTransactions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.bulk,
    meta: { successMessage: "Transactions created successfully." },
    onSuccess() {
      void invalidateTransactionDependents(queryClient);
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.update,
    meta: { successMessage: "Transaction updated successfully." },
    onSuccess() {
      void invalidateTransactionDependents(queryClient);
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.remove,
    meta: { successMessage: "Transaction deleted successfully." },
    onSuccess() {
      void invalidateTransactionDependents(queryClient);
    },
  });
}
