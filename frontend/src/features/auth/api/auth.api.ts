import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { UnknownRecord } from "@/types/api.types";
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/browser";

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

export interface Passkey {
  credentialID: string;
  nickname: string;
  createdAt?: string;
  lastUsedAt?: string;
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

  listPasskeys(): Promise<Passkey[]> {
    return apiRequest({ path: apiEndpoints.auth.passkeys });
  },

  registrationOptions(): Promise<PublicKeyCredentialCreationOptionsJSON> {
    return apiRequest({ path: apiEndpoints.auth.passkeyRegistrationOptions, method: "POST" });
  },

  verifyRegistration(response: RegistrationResponseJSON) {
    return apiRequest<{ registered: boolean }>({
      path: apiEndpoints.auth.passkeyRegistrationVerify,
      method: "POST",
      body: response,
    });
  },

  authenticationOptions(): Promise<PublicKeyCredentialRequestOptionsJSON> {
    return apiRequest({ path: apiEndpoints.auth.passkeyAuthenticationOptions, method: "POST" });
  },

  verifyAuthentication(response: AuthenticationResponseJSON) {
    return apiRequest<{ stepUpToken: string; expiresInSeconds: number }>({
      path: apiEndpoints.auth.passkeyAuthenticationVerify,
      method: "POST",
      body: response,
    });
  },

  removePasskey(credentialID: string) {
    return apiRequest<void>({
      path: apiEndpoints.auth.passkey(credentialID),
      method: "DELETE",
    });
  },
};
