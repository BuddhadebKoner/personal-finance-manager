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

export interface BulkBudgetAllocationVariables {
  budgetId: string;
  allocations: BudgetAllocationPayload[];
  skipDuplicates?: boolean;
}

export interface UpdateBudgetAllocationVariables extends BudgetAllocationVariables {
  allocationId: string;
}

export interface RemoveBudgetAllocationVariables {
  budgetId: string;
  allocationId: string;
}

export interface CloseBudgetVariables {
  id: string;
  data?: UnknownRecord;
}

export interface CarryForwardFromSourceVariables {
  id: string;
  data: CarryForwardBudgetPayload;
}

export const budgetsApi = {
  list({ params, signal }: ListRequest = {}): Promise<Budget[]> {
    return apiRequest({
      path: apiEndpoints.budgets.list,
      params,
      signal,
    });
  },

  active({ signal }: { signal?: AbortSignal } = {}): Promise<Budget | null> {
    return apiRequest({
      path: apiEndpoints.budgets.active,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.detail(id),
      signal,
    });
  },

  carryForwardPreview({
    id,
    params,
    signal,
  }: DetailRequest & { params?: QueryParams }): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.budgets.carryForwardPreview(id),
      params,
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

  nextPreview(data: UnknownRecord): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.budgets.nextPreview,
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

  carryForwardFromSource({
    id,
    data,
  }: CarryForwardFromSourceVariables): Promise<BudgetMaintenanceResult> {
    return apiRequest({
      path: apiEndpoints.budgets.carryForwardApply(id),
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

  addAllocations({
    budgetId,
    allocations,
    skipDuplicates = false,
  }: BulkBudgetAllocationVariables): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.budgets.allocationsBulk(budgetId),
      method: "POST",
      body: { allocations, skipDuplicates },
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

  activate(id: string): Promise<Budget> {
    return apiRequest({
      path: apiEndpoints.budgets.activate(id),
      method: "POST",
    });
  },

  close(input: string | CloseBudgetVariables): Promise<Budget | UnknownRecord> {
    const id = typeof input === "string" ? input : input.id;
    const data = typeof input === "string" ? undefined : input.data;
    return apiRequest({
      path: apiEndpoints.budgets.close(id),
      method: "POST",
      body: data,
    });
  },
};
