/* eslint-disable import/no-anonymous-default-export */
import type { ApiResponse, AppRequestConfig, EnhancedError } from "@/types";
import axios, { type AxiosError, type AxiosResponse } from "axios";

/**
 * Browser HTTP client: the one axios instance in the app.
 *
 * Every request goes same-origin. Backend paths ("/users") are sent to the BFF
 * (/api/bff/users), which attaches the httpOnly session token on the server;
 * paths that already start with "/api/" (the auth routes) are used as-is.
 * No token is ever read or stored in the browser.
 */
export const BFF_PREFIX = "/api/bff";

function resolvePath(url = "") {
  if (/^https?:\/\//.test(url)) {
    throw new Error("Call backend paths, not absolute URLs (they go via the BFF).");
  }
  if (url.startsWith("/api/")) return url;
  return `${BFF_PREFIX}${url.startsWith("/") ? url : `/${url}`}`;
}

const axiosInstance = axios.create({
  timeout: 50_000,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
  config.url = resolvePath(config.url);
  return config;
});

function redirectToLogin() {
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (pathname.startsWith("/login")) return;
  const next = encodeURIComponent(`${pathname}${search}`);
  window.location.assign(`/login?next=${next}`);
}

/** Envelope flags that mark a 2xx body as a failure. */
function isEnvelopeFailure(body: unknown) {
  if (!body || typeof body !== "object") return false;
  const record = body as Record<string, unknown>;
  return record.error === true || record.success === false;
}

function enhance(error: unknown): EnhancedError {
  if (!axios.isAxiosError(error)) return error as EnhancedError;
  const axiosError = error as AxiosError<ApiResponse>;
  const data = axiosError.response?.data;
  const enhanced = axiosError as unknown as EnhancedError;
  if (data && typeof data === "object") {
    enhanced.errors = data.errors;
    enhanced.status_code = data.status_code ?? data.statusCode;
    if (data.message) enhanced.message = data.message;
  }
  enhanced.status = axiosError.response?.status;
  return enhanced;
}

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    if (isEnvelopeFailure(response.data)) {
      const error = new Error(
        (response.data as ApiResponse).message || "Request failed",
      ) as EnhancedError;
      error.response = response;
      error.status = response.status;
      error.errors = (response.data as ApiResponse).errors;
      throw error;
    }
    return response;
  },
  (error: unknown) => {
    const enhanced = enhance(error);
    // The BFF already tried a refresh; a 401 from it means the session is gone.
    if (
      enhanced.status === 401 &&
      axios.isAxiosError(error) &&
      error.config?.url?.startsWith(BFF_PREFIX)
    ) {
      redirectToLogin();
    }
    return Promise.reject(enhanced);
  },
);

class Instance {
  get<T>(config: AppRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "GET" });
  }

  post<T>(config: AppRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "POST" });
  }

  put<T>(config: AppRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "PUT" });
  }

  patch<T>(config: AppRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "PATCH" });
  }

  delete<T>(config: AppRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "DELETE" });
  }

  request<T>(config: AppRequestConfig): Promise<T> {
    return axiosInstance.request<T>(config).then((res) => res.data);
  }
}

export default new Instance();
