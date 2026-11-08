import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { loansApi } from "@/features/loans/api/loans.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateLoanDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.loans.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useLoans(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.loans.list(params),
    queryFn: ({ signal }) => loansApi.list({ params, signal }),
  });
}

export function useLoan(id?: string) {
  return useQuery({
    queryKey: queryKeys.loans.detail(id ?? ""),
    queryFn: ({ signal }) => loansApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useLoanTransactions(id?: string) {
  return useQuery({
    queryKey: queryKeys.loans.transactions(id ?? ""),
    queryFn: ({ signal }) => loansApi.transactions({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useLoanSummary(id?: string) {
  return useQuery({
    queryKey: queryKeys.loans.summary(id ?? ""),
    queryFn: ({ signal }) => loansApi.summary({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useLoanAmortization(id?: string) {
  return useQuery({
    queryKey: queryKeys.loans.amortization(id ?? ""),
    queryFn: ({ signal }) => loansApi.amortization({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loansApi.create,
    meta: { successMessage: "Loan created successfully." },
    onSuccess() {
      void invalidateLoanDependents(queryClient);
    },
  });
}

export function useUpdateLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loansApi.update,
    meta: { successMessage: "Loan updated successfully." },
    onSuccess() {
      void invalidateLoanDependents(queryClient);
    },
  });
}

export function useDeleteLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loansApi.remove,
    meta: { successMessage: "Loan archived successfully." },
    onSuccess() {
      void invalidateLoanDependents(queryClient);
    },
  });
}

export function useCreateLoanTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loansApi.createTransaction,
    meta: { successMessage: "Loan payment recorded successfully." },
    onSuccess() {
      void invalidateLoanDependents(queryClient);
    },
  });
}
