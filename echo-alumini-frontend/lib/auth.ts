export const AUTH_TOKEN_KEY = "echo_alumni_token";
export const AUTH_CHANGED_EVENT = "echo-alumni-auth-changed";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearToken() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function subscribeAuth(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === AUTH_TOKEN_KEY || e.key === null) cb();
  };
  const onLocal = () => cb();

  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTH_CHANGED_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTH_CHANGED_EVENT, onLocal);
  };
}
