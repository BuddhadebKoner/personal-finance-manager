import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams, UnknownRecord } from "@/types/api.types";
import type {
  FinancialGoal,
  FinancialGoalPayload,
  GoalTransaction,
  GoalTransactionPayload,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateGoalVariables {
  id: string;
  data: FinancialGoalPayload;
}

export interface CreateGoalContributionVariables {
  goalId: string;
  data: GoalTransactionPayload;
}

export const goalsApi = {
  list({ params, signal }: ListRequest = {}): Promise<FinancialGoal[]> {
    return apiRequest({
      path: apiEndpoints.goals.list,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<FinancialGoal> {
    return apiRequest({
      path: apiEndpoints.goals.detail(id),
      signal,
    });
  },

  progress({
    id,
    params,
    signal,
  }: DetailRequest & { params?: QueryParams }): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.goals.progress(id),
      params,
      signal,
    });
  },

  create(data: FinancialGoalPayload): Promise<FinancialGoal> {
    return apiRequest({
      path: apiEndpoints.goals.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateGoalVariables): Promise<FinancialGoal> {
    return apiRequest({
      path: apiEndpoints.goals.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.goals.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  createContribution({
    goalId,
    data,
  }: CreateGoalContributionVariables): Promise<GoalTransaction> {
    return apiRequest({
      path: apiEndpoints.goals.contributions(goalId),
      method: "POST",
      body: data,
    });
  },
};
