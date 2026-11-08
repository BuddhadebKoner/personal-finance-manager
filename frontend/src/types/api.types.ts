export type QueryParamValue =
  | string
  | number
  | boolean
  | Date
  | null
  | undefined
  | readonly (string | number | boolean)[];

export type QueryParams = Record<string, QueryParamValue>;

export type UnknownRecord = Record<string, unknown>;

export interface ApiFieldError {
  field?: string;
  message: string;
  code?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<TData = unknown> {
  success: boolean;
  message?: string;
  data?: TData;
  pagination?: PaginationMeta;
  errors?: ApiFieldError[];
  error?: string;
  status?: string;
  uptimeSeconds?: number;
}

export interface PaginatedData<TItem> {
  items: TItem[];
  pagination: PaginationMeta;
  message?: string;
}

export type ApiResponseType = "json" | "blob" | "text" | "void";

export interface ApiRequestOptions<TBody = unknown> {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  params?: QueryParams;
  body?: TBody;
  headers?: HeadersInit;
  signal?: AbortSignal;
  auth?: boolean;
  baseUrl?: string;
  responseType?: ApiResponseType;
}

export interface ApiErrorInput {
  message: string;
  status?: number;
  code?: string;
  errors?: ApiFieldError[];
  response?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors: ApiFieldError[];
  readonly response?: unknown;

  constructor(input: ApiErrorInput) {
    super(input.message);
    this.name = "ApiError";
    this.status = input.status ?? 0;
    this.code = input.code;
    this.errors = input.errors ?? [];
    this.response = input.response;
  }

  get isAuthError() {
    return this.status === 401 || this.status === 403;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
