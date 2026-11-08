import { apiEnvelope, apiRequest, toPaginatedData } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { PaginatedData, QueryParams, UnknownRecord } from "@/types/api.types";
import type { Transaction, TransactionPayload } from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateTransactionVariables {
  id: string;
  data: TransactionPayload;
}

export const transactionsApi = {
  async list({ params, signal }: ListRequest = {}): Promise<PaginatedData<Transaction>> {
    const envelope = await apiEnvelope<Transaction[]>({
      path: apiEndpoints.transactions.list,
      params,
      signal,
    });

    return toPaginatedData(envelope);
  },

  summary({ params, signal }: ListRequest = {}): Promise<UnknownRecord> {
    return apiRequest({
      path: apiEndpoints.transactions.summary,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Transaction> {
    return apiRequest({
      path: apiEndpoints.transactions.detail(id),
      signal,
    });
  },

  create(data: TransactionPayload): Promise<Transaction> {
    return apiRequest({
      path: apiEndpoints.transactions.list,
      method: "POST",
      body: data,
    });
  },

  bulk(transactions: TransactionPayload[]): Promise<Transaction[]> {
    return apiRequest({
      path: apiEndpoints.transactions.bulk,
      method: "POST",
      body: { transactions },
    });
  },

  update({ id, data }: UpdateTransactionVariables): Promise<Transaction> {
    return apiRequest({
      path: apiEndpoints.transactions.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.transactions.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },
};
