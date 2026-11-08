import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { UnknownRecord } from "@/types/api.types";

export interface LoginCredentials extends UnknownRecord {
  username: string;
  password: string;
}

export interface AuthSession extends UnknownRecord {
  token: string;
  username: string;
}

export interface CurrentUser extends UnknownRecord {
  sub: string;
  username: string;
  issuedAt?: number;
  expiresAt?: number;
}

interface AuthRequest {
  signal?: AbortSignal;
}

export const authApi = {
  login(credentials: LoginCredentials): Promise<AuthSession> {
    return apiRequest({
      path: apiEndpoints.auth.login,
      method: "POST",
      body: credentials,
      auth: false,
    });
  },

  logout(): Promise<void> {
    return apiRequest({
      path: apiEndpoints.auth.logout,
      method: "POST",
    });
  },

  me({ signal }: AuthRequest = {}): Promise<CurrentUser> {
    return apiRequest({
      path: apiEndpoints.auth.me,
      signal,
    });
  },
};
