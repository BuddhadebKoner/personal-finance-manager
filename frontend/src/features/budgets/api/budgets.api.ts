import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams, UnknownRecord } from "@/types/api.types";
import type {
  Budget,
  BudgetAllocation,
  BudgetAllocationPayload,
  BudgetMaintenanceResult,
  BudgetPayload,
  CarryForwardBudgetPayload,
  ResetBudgetMonthPayload,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateBudgetVariables {
  id: string;
  data: BudgetPayload;
}

export interface BudgetAllocationVariables {
  budgetId: string;
  data: BudgetAllocationPayload;
}

export interface UpdateBudgetAllocationVariables extends BudgetAllocationVariables {
  allocationId: string;
}

export interface RemoveBudgetAllocationVariables {
  budgetId: string;
  allocationId: string;
}

export const budgetsApi = {
  list({ params, signal }: ListRequest = {}): Promise<Budget[]> {
    return apiRequest({
      path: apiEndpoints.budgets.list,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.detail(id),
      signal,
    });
  },

  performance({
    id,
    params,
    signal,
  }: DetailRequest & { params?: QueryParams }): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.budgets.performance(id),
      params,
      signal,
    });
  },

  forecast({
    id,
    params,
    signal,
  }: DetailRequest & { params?: QueryParams }): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.budgets.forecast(id),
      params,
      signal,
    });
  },

  create(data: BudgetPayload): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.list,
      method: "POST",
      body: data,
    });
  },

  resetMonth(data: ResetBudgetMonthPayload): Promise<BudgetMaintenanceResult> {
    return apiRequest({
      path: apiEndpoints.budgets.resetMonth,
      method: "POST",
      body: data,
    });
  },

  carryForward(data: CarryForwardBudgetPayload): Promise<BudgetMaintenanceResult> {
    return apiRequest({
      path: apiEndpoints.budgets.carryForward,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateBudgetVariables): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.budgets.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  addAllocation({ budgetId, data }: BudgetAllocationVariables): Promise<BudgetAllocation> {
    return apiRequest({
      path: apiEndpoints.budgets.allocations(budgetId),
      method: "POST",
      body: data,
    });
  },

  updateAllocation({
    budgetId,
    allocationId,
    data,
  }: UpdateBudgetAllocationVariables): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.allocation(budgetId, allocationId),
      method: "PATCH",
      body: data,
    });
  },

  removeAllocation({ budgetId, allocationId }: RemoveBudgetAllocationVariables): Promise<void> {
    return apiRequest({
      path: apiEndpoints.budgets.allocation(budgetId, allocationId),
      method: "DELETE",
      responseType: "void",
    });
  },

  close(id: string): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.close(id),
      method: "POST",
    });
  },
};
