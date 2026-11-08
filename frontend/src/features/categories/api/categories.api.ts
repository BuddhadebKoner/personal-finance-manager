import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type { Category, CategoryPayload } from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateCategoryVariables {
  id: string;
  data: CategoryPayload;
}

export const categoriesApi = {
  list({ params, signal }: ListRequest = {}): Promise<Category[]> {
    return apiRequest({
      path: apiEndpoints.categories.list,
      params,
      signal,
    });
  },

  tree({ params, signal }: ListRequest = {}): Promise<Category[]> {
    return apiRequest({
      path: apiEndpoints.categories.tree,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Category> {
    return apiRequest({
      path: apiEndpoints.categories.detail(id),
      signal,
    });
  },

  create(data: CategoryPayload): Promise<Category> {
    return apiRequest({
      path: apiEndpoints.categories.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateCategoryVariables): Promise<Category> {
    return apiRequest({
      path: apiEndpoints.categories.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.categories.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },
};
