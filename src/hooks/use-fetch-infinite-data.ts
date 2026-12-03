import instance from "@/config/instance/instance";
import { ApiResponse, AppRequestConfig, EnhancedError } from "@/types";
import { buildQueryString } from "@/utils/commanFunctions";
import {
  InfiniteData,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
} from "@tanstack/react-query";
import { PaginatedResponse } from "./types";
import { getInfiniteNextPageParam } from "./infinite-next-page";

const useFetchInfiniteData = <
  TData = unknown,
  TParams = Record<string, unknown>,
>({
  url,
  params = {} as TParams,
  queryOptions = {},
  enabled = true,
  requestConfig,
}: {
  url: string;
  params?: TParams;
  queryOptions?: Omit<
    UseInfiniteQueryOptions<
      PaginatedResponse<TData>,
      EnhancedError,
      InfiniteData<PaginatedResponse<TData>, number>
    >,
    "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
  >;
  enabled?: boolean;
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "params" | "data">;
}) => {
  const queryKey = [
    url,
    "infinite",
    params,
    requestConfig?.baseURL,
  ];

  const requestedPageSize = (params as { page_size?: number }).page_size;

  return useInfiniteQuery<
    PaginatedResponse<TData>,
    EnhancedError,
    InfiniteData<PaginatedResponse<TData>, number>
  >({
    queryKey,
    queryFn: async ({ pageParam = 1 }): Promise<PaginatedResponse<TData>> => {
      const combinedParams = { ...params, page: pageParam };
      const queryString = buildQueryString(
        combinedParams as Record<string, unknown>,
      );
      const response: ApiResponse<PaginatedResponse<TData>> =
        await instance.get({
          ...requestConfig,
          url: `${url}${queryString}`,
        });

      if (response && response.success) {
        return response.data;
      }
      throw new Error("Failed to fetch data");
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      getInfiniteNextPageParam(lastPage, allPages, requestedPageSize),
    retry: 1,
    refetchOnWindowFocus: false,
    enabled: enabled,
    // staleTime: 0,
    ...queryOptions,
  });
};

export default useFetchInfiniteData;
