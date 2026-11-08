import { authTokenStore } from "@/lib/auth-token";
import type {
  ApiRequestOptions,
  ApiResponse,
  PaginatedData,
  PaginationMeta,
  QueryParamValue,
  QueryParams,
} from "@/types/api.types";
import { ApiError } from "@/types/api.types";

const DEFAULT_API_ORIGIN = "http://localhost:5000";
const API_VERSION_PATH = "/api/v1";

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function stripApiVersion(value: string) {
  return trimTrailingSlash(value).replace(/\/api\/v1$/i, "");
}

function normalizeApiBaseUrl(value: string) {
  const trimmed = trimTrailingSlash(value);
  return trimmed.endsWith(API_VERSION_PATH) ? trimmed : `${trimmed}${API_VERSION_PATH}`;
}

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const rawOrigin = import.meta.env.VITE_API_ORIGIN as string | undefined;

export const API_ORIGIN = trimTrailingSlash(
  rawOrigin ?? (rawBaseUrl ? stripApiVersion(rawBaseUrl) : DEFAULT_API_ORIGIN)
);

export const API_BASE_URL = normalizeApiBaseUrl(rawBaseUrl ?? API_ORIGIN);

function appendQueryParam(searchParams: URLSearchParams, key: string, value: QueryParamValue) {
  if (value === undefined || value === null || value === "") return;

  if (Array.isArray(value)) {
    for (const item of value) searchParams.append(key, String(item));
    return;
  }

  searchParams.set(key, value instanceof Date ? value.toISOString() : String(value));
}

function buildUrl(path: string, params?: QueryParams, baseUrl = API_BASE_URL) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(
    path.startsWith("http") ? path : `${trimTrailingSlash(baseUrl)}${normalizedPath}`
  );

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      appendQueryParam(url.searchParams, key, value);
    }
  }

  return url.toString();
}

async function parseJsonResponse<TData>(response: Response) {
  const text = await response.text();
  if (!text) return undefined as TData;

  try {
    return JSON.parse(text) as TData;
  } catch {
    throw new ApiError({
      message: "The server returned invalid JSON.",
      status: response.status,
    });
  }
}

function createApiError(response: Response, envelope?: ApiResponse<unknown>) {
  return new ApiError({
    message: envelope?.message || response.statusText || "API request failed.",
    status: response.status,
    code: envelope?.error,
    errors: envelope?.errors,
    response: envelope,
  });
}

export async function apiEnvelope<TData = never, TBody = unknown>(
  options: ApiRequestOptions<TBody>
): Promise<ApiResponse<TData>> {
  const {
    path,
    method = "GET",
    params,
    body,
    headers,
    signal,
    auth = true,
    baseUrl,
    responseType = "json",
  } = options;

  const requestHeaders = new Headers(headers);

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = authTokenStore.get();
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  const requestBody: BodyInit | undefined =
    body === undefined
      ? undefined
      : body instanceof FormData
        ? body
        : JSON.stringify(body);

  try {
    response = await fetch(buildUrl(path, params, baseUrl), {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal,
      credentials: "include",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;

    throw new ApiError({
      message: "Network request failed. Check that the backend is running.",
      status: 0,
      response: error,
    });
  }

  if (response.status === 204 || responseType === "void") {
    if (!response.ok) throw createApiError(response);
    return { success: true } as ApiResponse<TData>;
  }

  if (responseType === "blob") {
    if (!response.ok) throw createApiError(response);
    return {
      success: true,
      data: (await response.blob()) as TData,
    };
  }

  if (responseType === "text") {
    if (!response.ok) throw createApiError(response);
    return {
      success: true,
      data: (await response.text()) as TData,
    };
  }

  const envelope = await parseJsonResponse<ApiResponse<TData>>(response);

  if (!response.ok || envelope?.success === false) {
    throw createApiError(response, envelope as ApiResponse<unknown>);
  }

  return envelope ?? ({ success: true } as ApiResponse<TData>);
}

export async function apiRequest<TData = never, TBody = unknown>(
  options: ApiRequestOptions<TBody>
) {
  const envelope = await apiEnvelope<TData, TBody>(options);
  return envelope.data as TData;
}

export async function apiBlob<TBody = unknown>(options: ApiRequestOptions<TBody>) {
  const envelope = await apiEnvelope<Blob, TBody>({
    ...options,
    responseType: "blob",
  });
  return envelope.data as Blob;
}

function fallbackPagination(total: number): PaginationMeta {
  return {
    page: 1,
    limit: total,
    total,
    totalPages: total > 0 ? 1 : 0,
  };
}

export function toPaginatedData<TItem>(
  envelope: ApiResponse<TItem[]>
): PaginatedData<TItem> {
  const items = envelope.data ?? [];

  return {
    items,
    pagination: envelope.pagination ?? fallbackPagination(items.length),
    message: envelope.message,
  };
}
