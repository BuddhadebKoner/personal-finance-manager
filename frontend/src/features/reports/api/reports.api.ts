import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type { ReportData } from "@/types/finance.types";

interface ReportRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

const requestReport = (path: string, { params, signal }: ReportRequest = {}) =>
  apiRequest<ReportData>({
    path,
    params,
    signal,
  });

export const reportsApi = {
  daily(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.daily, request);
  },

  monthly(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.monthly, request);
  },

  yearly(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.yearly, request);
  },

  category(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.category, request);
  },

  cashFlow(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.cashFlow, request);
  },

  loan(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.loan, request);
  },

  investments(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.investments, request);
  },

  netWorth(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.netWorth, request);
  },

  history(request?: ReportRequest) {
    return requestReport(apiEndpoints.reports.history, request);
  },
};
