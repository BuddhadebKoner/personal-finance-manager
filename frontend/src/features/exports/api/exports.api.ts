import { apiBlob } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";

export interface ExportRequest {
  params?: QueryParams;
}

const requestExport = (path: string, request: ExportRequest = {}) =>
  apiBlob({
    path,
    params: request.params,
  });

export const exportsApi = {
  transactions(request?: ExportRequest) {
    return requestExport(apiEndpoints.exports.transactions, request);
  },

  budgets(request?: ExportRequest) {
    return requestExport(apiEndpoints.exports.budgets, request);
  },

  monthlyReport(request?: ExportRequest) {
    return requestExport(apiEndpoints.exports.monthlyReport, request);
  },

  yearlyReport(request?: ExportRequest) {
    return requestExport(apiEndpoints.exports.yearlyReport, request);
  },
};
