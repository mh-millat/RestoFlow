const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const SUPER_ADMIN_TOKEN_KEY = "restoflow_super_admin_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SUPER_ADMIN_TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(SUPER_ADMIN_TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(SUPER_ADMIN_TOKEN_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.error?.message ?? `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}
