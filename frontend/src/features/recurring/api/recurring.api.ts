import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type {
  RecurringRule,
  RecurringRulePayload,
  Transaction,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

export interface UpdateRecurringRuleVariables {
  id: string;
  data: RecurringRulePayload;
}

export const recurringApi = {
  list({ params, signal }: ListRequest = {}): Promise<RecurringRule[]> {
    return apiRequest({
      path: apiEndpoints.recurring.list,
      params,
      signal,
    });
  },

  create(data: RecurringRulePayload): Promise<RecurringRule> {
    return apiRequest({
      path: apiEndpoints.recurring.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateRecurringRuleVariables): Promise<RecurringRule> {
    return apiRequest({
      path: apiEndpoints.recurring.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.recurring.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  execute(id: string): Promise<Transaction> {
    return apiRequest({
      path: apiEndpoints.recurring.execute(id),
      method: "POST",
    });
  },
};
