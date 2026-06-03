import { ApiRequestError } from "@/services/api";

export interface RegisterRequestPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface VerifyEmailPayload {
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  customer: {
    id?: number | string;
    name?: string;
    email?: string;
    phone?: string;
    status?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

const AUTH_TOKEN_KEY = "authToken";
const JSON_HEADERS = { "Content-Type": "application/json" };

const sendRequest = async <T>(endpoint: string, payload: unknown): Promise<T> => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  return data as T;
};

export const registerRequest = async (payload: RegisterRequestPayload) => {
  return sendRequest<unknown>("/api/customers/register-request", payload);
};

export const verifyEmail = async (token: string) => {
  return sendRequest<unknown>("/api/customers/verify-email", { token });
};

export const loginCustomer = async (payload: LoginPayload) => {
  const result = await sendRequest<LoginResult>("/api/customers/login", payload);

  if (!result?.token || typeof result.token !== "string") {
    throw new ApiRequestError("Login response did not include a valid token.", 500, result);
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(AUTH_TOKEN_KEY, result.token);
  }

  return result;
};

export const fetchCurrentCustomer = async () => {
  const token = getAuthToken();
  if (!token) {
    throw new ApiRequestError("Not authenticated", 401, null);
  }

  const response = await fetch("/api/customers/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || `Request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  return data as { customer: Record<string, unknown> };
};

export const fetchCustomerOrders = async () => {
  const token = getAuthToken();
  if (!token) {
    throw new ApiRequestError("Not authenticated", 401, null);
  }

  const response = await fetch("/api/orders/mine", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || `Request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  if (Array.isArray(data)) {
    return { orders: data };
  }

  return data as { orders: Array<Record<string, unknown>> };
};

export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
};

export const clearAuthToken = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
};
