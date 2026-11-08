import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { categoriesApi } from "@/features/categories/api/categories.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

export function useCategories(params?: QueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.categories.list(params),
    queryFn: ({ signal }) => categoriesApi.list({ params, signal }),
    enabled: options?.enabled ?? true,
  });
}

export function useCategoryTree(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.categories.tree(params),
    queryFn: ({ signal }) => categoriesApi.tree({ params, signal }),
  });
}

export function useCategory(id?: string) {
  return useQuery({
    queryKey: queryKeys.categories.detail(id ?? ""),
    queryFn: ({ signal }) => categoriesApi.detail({ id: id as string, signal }),
    enabled: Boolean(id),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoriesApi.create,
    meta: { successMessage: "Category created successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoriesApi.update,
    meta: { successMessage: "Category updated successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoriesApi.remove,
    meta: { successMessage: "Category archived successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}
