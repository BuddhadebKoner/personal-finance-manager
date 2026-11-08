import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { accountsApi } from "@/features/accounts/api/accounts.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

export function useAccounts(params?: QueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.accounts.list(params),
    queryFn: ({ signal }) => accountsApi.list({ params, signal }),
    enabled: options?.enabled ?? true,
  });
}

export function useAccount(id?: string) {
  return useQuery({
    queryKey: queryKeys.accounts.detail(id ?? ""),
    queryFn: ({ signal }) => accountsApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useAccountTransactions(id?: string, params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.accounts.transactions(id ?? "", params),
    queryFn: ({ signal }) =>
      accountsApi.transactions({ id: id as string, params, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.create,
    meta: { successMessage: "Account created successfully." },
    onSuccess() {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      ]);
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.update,
    meta: { successMessage: "Account updated successfully." },
    onSuccess() {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      ]);
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.remove,
    meta: { successMessage: "Account archived successfully." },
    onSuccess() {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
      ]);
    },
  });
}
