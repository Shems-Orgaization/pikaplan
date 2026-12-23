// lib/api-client.ts
import { errorMessage, MESSAGES } from "./messages";
import { toast } from "sonner";

export type ApiResponse<T = any> =
  | { ok: true; data: T; error: null; status: number }
  | { ok: false; data: null; error: string; status: number; code?: string };

export async function apiClient<T = any>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  if (typeof window !== "undefined" && !navigator.onLine) {
    return { ok: false, data: null, error: MESSAGES.network.offline, status: 0 };
  }

  try {
    // File uploads (FormData) must not be labelled as JSON. The browser sets the right header itself.
    const isForm = typeof FormData !== "undefined" && options?.body instanceof FormData;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...options?.headers,
      },
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      // JSON parse failed (e.g., 204 No Content)
    }

    if (!response.ok) {
      const code = data?.code;

      if (response.status === 401) {
        toast.error(MESSAGES.auth.sessionExpired);
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          window.location.href = "/login?reason=expired";
        }
        return { ok: false, data: null, error: MESSAGES.auth.sessionExpired, status: 401, code };
      }

      // Show the server's own message when it is short and safe, otherwise a standard one.
      const friendlyError = errorMessage(response.status, data?.error);
      return { ok: false, data: null, error: friendlyError, status: response.status, code };
    }

    return { ok: true, data: data as T, error: null, status: response.status };
  } catch (err) {
    return { ok: false, data: null, error: MESSAGES.network.generic, status: 0 };
  }
}