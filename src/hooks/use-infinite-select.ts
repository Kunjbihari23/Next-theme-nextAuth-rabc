import { useState, useMemo } from "react";
import useFetchInfiniteData from "@/hooks/use-fetch-infinite-data";
import useDebounce from "@/hooks/use-debounce";
import type { AppRequestConfig } from "@/types";

export const useInfiniteSelect = ({
  url,
  searchKey = "search",
  additionalParams = {},
  enabled = true,
  staleTime,
  gcTime,
  requestConfig,
}: {
  url: string;
  searchKey?: string;
  additionalParams?: Record<string, unknown>;
  enabled?: boolean;
  staleTime?: number;
  gcTime?: number;
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "params" | "data">;
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
    refetch,
  } = useFetchInfiniteData<Record<string, unknown>>({
    url,
    params: {
      ...additionalParams,
      [searchKey]: debouncedSearch,
    },
    enabled,
    requestConfig,
    queryOptions: {
      staleTime,
      gcTime,
    },
  });

  const options = useMemo(() => {
    return data?.pages.flatMap((page) => page?.results ?? []) || [];
  }, [data]);

  return {
    options,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
    searchTerm,
    setSearchTerm,
    refetch,
  };
};
