const AUTH_TOKEN_KEY = "personal-finance.auth-token";

let memoryToken: string | null = null;

function getStorage() {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const authTokenStore = {
  get() {
    if (memoryToken) return memoryToken;
    return getStorage()?.getItem(AUTH_TOKEN_KEY) ?? null;
  },

  set(token: string) {
    memoryToken = token;
    getStorage()?.setItem(AUTH_TOKEN_KEY, token);
  },

  clear() {
    memoryToken = null;
    getStorage()?.removeItem(AUTH_TOKEN_KEY);
  },
};
