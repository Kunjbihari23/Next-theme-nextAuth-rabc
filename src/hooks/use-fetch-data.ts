/* eslint-disable @typescript-eslint/no-explicit-any */
import instance from "@/config/instance/instance";
import { buildQueryString } from "@/utils/commanFunctions";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { ApiResponse, EnhancedError } from "@/types";

const useFetchData = <TData = unknown, TParams = Record<string, unknown>>({
  url,
  params = {} as TParams,
  queryOptions = {},
  enabled = true,
  returnFullResponse = false,
}: {
  url: string;
  params?: TParams;
  queryOptions?: Omit<
    UseQueryOptions<TData, EnhancedError, TData>,
    "queryKey" | "queryFn"
  >;
  enabled?: boolean;
  returnFullResponse?: boolean;
}) => {
  const queryKey = [url, params];

  return useQuery<TData, EnhancedError>({
    queryKey,
    queryFn: async (): Promise<TData> => {
      const queryString = buildQueryString(params as Record<string, unknown>);
      const response: ApiResponse<TData> = await instance.get({
        url: `${url}${queryString}`,
      });

      if (response) {
        return returnFullResponse ? (response as any) : response.data;
      }
      throw new Error("Failed to fetch data");
    },

    retry: 1,
    refetchOnWindowFocus: false,
    enabled: enabled,
    // staleTime: 0,
    ...queryOptions,
  });
};

export default useFetchData;
