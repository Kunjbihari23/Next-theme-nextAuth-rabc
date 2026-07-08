/* eslint-disable import/no-anonymous-default-export */

import API from "@/config/api/api";
import { useAuthStore } from "@/store/useAuthStore";
import { ApiResponse, EnhancedError, isApiResponseSuccess } from "@/types";
import {
  AdminLoginPath,
  AUTH_TOKEN_KEY,
  PUBLIC_ROUTES,
  REFRESH_TOKEN_KEY,
} from "@/utils/constants";
import {
  getAuthToken,
  removeAllAuthCookies,
  setAuthToken,
} from "@/utils/secure-cookie";
import axios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");

const axiosInstance = axios.create({
  baseURL,
  timeout: 50000,
  headers: {
    "Content-Type": "application/json;charset=utf-8",
  },
});

// Define a general API response structure
// axiosInstance configuration

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthToken(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else if (config.data) {
      config.headers["Content-Type"] = "application/json;charset=utf-8";
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  <T>(res: AxiosResponse<ApiResponse<T>>) => {
    if (!res.data) throw new Error("Error in response");
    const { errors } = res.data;
    const statusCode = res.data.statusCode ?? res.data.status_code;

    if (isApiResponseSuccess(res.data)) {
      // The data is already intact, no need to reassign
      return res;
    }

    // If there are errors, we want to include them in the thrown error
    const error = new Error(
      res.data.message || "Unknown API error",
    ) as EnhancedError;
    error.response = res;
    error.status_code = statusCode;
    error.errors = errors; // EnhancedError might need to be updated to include errors directly
    throw error;
  },

  (error: unknown) => {
    let status: number | undefined;

    if (axios.isAxiosError(error)) {
      status = error.response?.status;
    }

    const pathname =
      typeof window !== "undefined" ? window.location.pathname : "";
    const isPublicRoute = PUBLIC_ROUTES.some((route) =>
      pathname.startsWith(route),
    );

    const originalRequest = axios.isAxiosError(error)
      ? (error.config as InternalAxiosRequestConfig & { _retry?: boolean })
      : null;

    if (
      status === 401 &&
      !isPublicRoute &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      const refreshToken = getAuthToken(REFRESH_TOKEN_KEY);

      if (refreshToken) {
        return axios
          .post(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}${API.auth.refreshToken}`,
            {
              refresh: refreshToken,
            },
            {
              headers: { "Content-Type": "application/json;charset=utf-8" },
            },
          )
          .then((res) => {
            const { access, refresh } = res.data;
            const newAccessToken = access || res.data.accessToken;
            const newRefreshToken = refresh || res.data.refreshToken;

            if (newAccessToken) {
              setAuthToken(AUTH_TOKEN_KEY, newAccessToken);
              if (newRefreshToken) {
                setAuthToken(REFRESH_TOKEN_KEY, newRefreshToken);
              }
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              return axiosInstance(originalRequest);
            }
            throw new Error("Token refresh failed");
          })
          .catch(() => {
            removeAllAuthCookies();

            if (typeof window !== "undefined") {
              window.location.href = AdminLoginPath;

              useAuthStore.getState().logout();
            }
            return Promise.reject(error);
          });
      }
    }

    if (status === 401 && !isPublicRoute) {
      if (typeof window !== "undefined") {
        window.location.href = AdminLoginPath;

        useAuthStore.getState().logout();
      }
    }

    // Enhance the error object if it's an AxiosError
    if (axios.isAxiosError(error) && error.response?.data) {
      const data = error.response.data as ApiResponse;
      const enhancedError = error as EnhancedError;
      enhancedError.errors = data.errors;
      enhancedError.status_code = data.statusCode ?? data.status_code;
      return Promise.reject(enhancedError);
    }

    return Promise.reject(error);
  },
);

class Instance {
  get<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "GET" });
  }

  post<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "POST" });
  }

  put<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "PUT" });
  }

  patch<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "PATCH" });
  }

  delete<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>({ ...config, method: "DELETE" });
  }

  request<T>(config: AxiosRequestConfig): Promise<T> {
    return axiosInstance.request<T>(config).then((res) => res.data);
  }
}

export default new Instance();
