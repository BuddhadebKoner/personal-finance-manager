import { apiEnvelope, apiRequest, toPaginatedData } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { PaginatedData, QueryParams } from "@/types/api.types";
import type {
  Account,
  AccountPayload,
  Transaction,
} from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

interface DetailRequest {
  id: string;
  signal?: AbortSignal;
}

export interface UpdateAccountVariables {
  id: string;
  data: AccountPayload;
}

export const accountsApi = {
  list({ params, signal }: ListRequest = {}): Promise<Account[]> {
    return apiRequest({
      path: apiEndpoints.accounts.list,
      params,
      signal,
    });
  },

  detail({ id, signal }: DetailRequest): Promise<Account> {
    return apiRequest({
      path: apiEndpoints.accounts.detail(id),
      signal,
    });
  },

  async transactions({
    id,
    params,
    signal,
  }: DetailRequest & { params?: QueryParams }): Promise<PaginatedData<Transaction>> {
    const envelope = await apiEnvelope<Transaction[]>({
      path: apiEndpoints.accounts.transactions(id),
      params,
      signal,
    });

    return toPaginatedData(envelope);
  },

  create(data: AccountPayload): Promise<Account> {
    return apiRequest({
      path: apiEndpoints.accounts.list,
      method: "POST",
      body: data,
    });
  },

  update({ id, data }: UpdateAccountVariables): Promise<Account> {
    return apiRequest({
      path: apiEndpoints.accounts.detail(id),
      method: "PATCH",
      body: data,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest({
      path: apiEndpoints.accounts.detail(id),
      method: "DELETE",
      responseType: "void",
    });
  },
};
