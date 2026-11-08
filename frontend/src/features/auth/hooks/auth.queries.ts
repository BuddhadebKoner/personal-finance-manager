import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authApi } from "@/features/auth/api/auth.api";
import { authTokenStore } from "@/lib/auth-token";
import { queryKeys } from "@/lib/query-keys";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: ({ signal }) => authApi.me({ signal }),
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    meta: {
      successMessage: "Logged in successfully.",
    },
    onSuccess(session) {
      authTokenStore.set(session.token);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    meta: {
      successMessage: "Logged out successfully.",
    },
    onSettled() {
      authTokenStore.clear();
      queryClient.clear();
    },
  });
}
