import { API_ORIGIN, apiEnvelope } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { ApiResponse } from "@/types/api.types";
import type { HealthData } from "@/types/finance.types";

interface HealthRequest {
  signal?: AbortSignal;
}

export const healthApi = {
  live({ signal }: HealthRequest = {}): Promise<ApiResponse<HealthData>> {
    return apiEnvelope({
      path: apiEndpoints.health.live,
      baseUrl: API_ORIGIN,
      signal,
      auth: false,
    });
  },

  ready({ signal }: HealthRequest = {}): Promise<ApiResponse<HealthData>> {
    return apiEnvelope({
      path: apiEndpoints.health.ready,
      baseUrl: API_ORIGIN,
      signal,
      auth: false,
    });
  },
};
