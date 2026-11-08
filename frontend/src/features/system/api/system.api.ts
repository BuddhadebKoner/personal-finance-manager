import { apiEnvelope, apiRequest, toPaginatedData } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { PaginatedData, QueryParams, UnknownRecord } from "@/types/api.types";
import type { SystemData } from "@/types/finance.types";

interface ListRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

export const systemApi = {
  status({ signal }: ListRequest = {}): Promise<SystemData> {
    return apiRequest({
      path: apiEndpoints.system.status,
      signal,
    });
  },

  cache({ signal }: ListRequest = {}): Promise<SystemData> {
    return apiRequest({
      path: apiEndpoints.system.cache,
      signal,
    });
  },

  clearCache(): Promise<SystemData> {
    return apiRequest({
      path: apiEndpoints.system.cache,
      method: "DELETE",
    });
  },

  async auditLogs({
    params,
    signal,
  }: ListRequest = {}): Promise<PaginatedData<UnknownRecord>> {
    const envelope = await apiEnvelope<UnknownRecord[]>({
      path: apiEndpoints.system.auditLogs,
      params,
      signal,
    });

    return toPaginatedData(envelope);
  },
};
