import { AppRequestConfig, EnhancedError } from "@/types";
import { UseMutationOptions } from "@tanstack/react-query";
import { FieldValues, UseFormSetError } from "react-hook-form";

export interface DeleteDataOptions<TData> {
  url: string;
  refetchQueries?: string[];
  mutationOptions?: UseMutationOptions<TData, EnhancedError, string | number>;
  onSuccess?: (data: TData) => void;
  onError?: (error: EnhancedError) => void;
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "data">;
  getRequestConfig?: () => Omit<AppRequestConfig, "url" | "method" | "data">;
}

/**
 * A paginated list page.
 *
 * Used by InfiniteSelect / useFetchInfiniteData. Fields sit at the top level
 * (`results`, `count`, `next`), DRF-style; adapt here for another shape. The nested
 * `pagination` object is kept optional only so a differently-shaped endpoint
 * cannot crash the reader - nothing currently produces it.
 */
export interface PaginatedResponse<T> {
  results: T[];
  count?: number;
  next?: string | null;
  previous?: string | null;
  total_pages?: number;
  current_page?: number;
  page_size?: number;
  pagination?: {
    count?: number;
    next?: string | null;
    previous?: string | null;
    total_pages?: number;
    current_page?: number;
    page_size?: number;
  };
}

export interface UsePatchDataProps<
  TData,
  TVariables,
  TFormFields extends FieldValues = FieldValues,
> {
  url: string;
  mutationOptions?: UseMutationOptions<
    TData,
    EnhancedError,
    { id: string | undefined; data: TVariables }
  >;
  headers?: Record<string, string>;
  refetchQueries?: string[];
  onSuccess?: (data: TData) => void;
  onError?: (error: EnhancedError) => void;
  setError?: UseFormSetError<TFormFields>;
  isShowMessage?: boolean;
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "data">;
  getRequestConfig?: () => Omit<AppRequestConfig, "url" | "method" | "data">;
  skipErrorToast?: boolean;
}

export type UsePutDataProps<
  TData,
  TVariables,
  TFormFields extends FieldValues = FieldValues,
> = UsePatchDataProps<TData, TVariables, TFormFields>;

export interface PostDownloadPdfConfig<TVariables> {
  buildFileName: (variables: TVariables) => string;
  buildBody?: (variables: TVariables) => unknown;
  acceptJsonMessageAsSuccess?: boolean;
}

export interface UsePostDataProps<
  TData,
  TVariables,
  TFormFields extends FieldValues = FieldValues,
> {
  url: string | ((variables: TVariables) => string);
  mutationOptions?: UseMutationOptions<TData, EnhancedError, TVariables>;
  headers?: Record<string, string>;
  refetchQueries?: string[];
  onSuccess?: (data: TData) => void;
  onError?: (error: EnhancedError) => void;
  setError?: UseFormSetError<TFormFields>;
  isShowMessage?: boolean;
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "data">;
  getRequestConfig?: () => Omit<AppRequestConfig, "url" | "method" | "data">;
  sendEmptyBody?: boolean;
  /** Map mutate vars → request body (e.g. drop URL id from payload). */
  getBody?: (variables: TVariables) => unknown;
  downloadPdf?: PostDownloadPdfConfig<TVariables>;
  skipErrorToast?: boolean;
}

