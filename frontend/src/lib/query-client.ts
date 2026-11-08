import {
  MutationCache,
  QueryCache,
  QueryClient,
  type QueryKey,
} from "@tanstack/react-query";

import { authTokenStore } from "@/lib/auth-token";
import { toast } from "@/lib/toast";
import { ApiError, isApiError } from "@/types/api.types";

export interface QueryToastMeta extends Record<string, unknown> {
  errorMessage?: string;
  showErrorToast?: boolean;
  suppressToast?: boolean;
}

export interface MutationToastMeta extends Record<string, unknown> {
  successMessage?: string;
  errorMessage?: string;
  suppressToast?: boolean;
}

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError;
    queryMeta: QueryToastMeta;
    mutationMeta: MutationToastMeta;
  }
}

function errorMessage(error: unknown, fallback = "Something went wrong.") {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

function shouldRetry(failureCount: number, error: Error) {
  if (isApiError(error)) {
    if (error.status === 0) return failureCount < 2;
    if ([400, 401, 403, 404, 409, 422].includes(error.status)) return false;
  }

  return failureCount < 2;
}

function notifyMutationError(error: unknown, meta?: MutationToastMeta) {
  if (isApiError(error) && error.isAuthError) authTokenStore.clear();
  if (meta?.suppressToast) return;
  toast.error(meta?.errorMessage ?? errorMessage(error));
}

function notifyMutationSuccess(meta?: MutationToastMeta) {
  if (meta?.suppressToast || !meta?.successMessage) return;
  toast.success(meta.successMessage);
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError(error, query) {
      if (isApiError(error) && error.isAuthError) authTokenStore.clear();
      const meta = query.meta;
      if (meta?.suppressToast || !meta?.showErrorToast) return;
      toast.error(meta.errorMessage ?? errorMessage(error));
    },
  }),
  mutationCache: new MutationCache({
    onError(error, _variables, _context, mutation) {
      notifyMutationError(error, mutation.meta);
    },
    onSuccess(_data, _variables, _context, mutation) {
      notifyMutationSuccess(mutation.meta);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

export function invalidateKeys(keys: QueryKey[]) {
  return Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}
