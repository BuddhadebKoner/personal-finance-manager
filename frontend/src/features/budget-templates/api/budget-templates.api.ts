import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type {
  Budget,
  BudgetTemplate,
  BudgetTemplatePayload,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateBudgetTemplateVariables {
  id: string;
  data: BudgetTemplatePayload;
}

export interface ApplyBudgetTemplateVariables {
  id: string;
  data: QueryParams;
}

export const budgetTemplatesApi = {
  list({ params, signal }: ListRequest = {}): Promise<BudgetTemplate[]> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.list,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<BudgetTemplate> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.detail(id),
      signal,
    });
  },

  create(data: BudgetTemplatePayload): Promise<BudgetTemplate> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateBudgetTemplateVariables): Promise<BudgetTemplate> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  apply({ id, data }: ApplyBudgetTemplateVariables): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgetTemplates.apply(id),
      method: "POST",
      body: data,
    });
  },
};
