import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams, UnknownRecord } from "@/types/api.types";
import type {
  Investment,
  InvestmentPayload,
  InvestmentTransaction,
  InvestmentTransactionPayload,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateInvestmentVariables {
  id: string;
  data: InvestmentPayload;
}

export interface CreateInvestmentTransactionVariables {
  investmentId: string;
  data: InvestmentTransactionPayload;
}

export const investmentsApi = {
  list({ params, signal }: ListRequest = {}): Promise<Investment[]> {
    return apiRequest({
      path: apiEndpoints.investments.list,
      params,
      signal,
    });
  },

  summary({ params, signal }: ListRequest = {}): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.investments.summary,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Investment> {
    return apiRequest({
      path: apiEndpoints.investments.detail(id),
      signal,
    });
  },

  transactions({ id, signal }: DetailRequest): Promise<InvestmentTransaction[]> {
    return apiRequest({
      path: apiEndpoints.investments.transactions(id),
      signal,
    });
  },

  create(data: InvestmentPayload): Promise<Investment> {
    return apiRequest({
      path: apiEndpoints.investments.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateInvestmentVariables): Promise<Investment> {
    return apiRequest({
      path: apiEndpoints.investments.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.investments.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },

  createTransaction({
    investmentId,
    data,
  }: CreateInvestmentTransactionVariables): Promise<InvestmentTransaction> {
    return apiRequest({
      path: apiEndpoints.investments.transactions(investmentId),
      method: "POST",
      body: data,
    });
  },
};
