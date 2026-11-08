import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type { DashboardData } from "@/types/finance.types";

interface DashboardRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

const requestDashboard = (path: string, { params, signal }: DashboardRequest = {}) =>
  apiRequest<DashboardData>({
    path,
    params,
    signal,
  });

export const dashboardApi = {
  overview(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.overview, request);
  },

  cashFlow(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.cashFlow, request);
  },

  budgetSummary(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.budgetSummary, request);
  },

  incomeExpense(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.incomeExpense, request);
  },

  categoryBreakdown(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.categoryBreakdown, request);
  },

  netWorth(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.netWorth, request);
  },

  financialPeriod(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.financialPeriod, request);
  },

  protectedSummary(stepUpToken: string, request?: DashboardRequest) {
    return apiRequest<DashboardData>({
      path: apiEndpoints.dashboard.protectedSummary,
      params: request?.params,
      signal: request?.signal,
      headers: { "X-Step-Up-Token": stepUpToken },
    });
  },

  financialHealth(request?: DashboardRequest) {
    return requestDashboard(apiEndpoints.dashboard.financialHealth, request);
  },
};
