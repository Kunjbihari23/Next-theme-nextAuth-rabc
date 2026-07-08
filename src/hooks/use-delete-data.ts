import {
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import instance from "@/config/instance/instance";
import { toast } from "sonner";
import { extractErrorInfo } from "@/utils/error-response";

import { ApiResponse, EnhancedError } from "@/types";

interface DeleteDataOptions<TData> {
  url: string;
  refetchQueries?: string[];
  mutationOptions?: UseMutationOptions<TData, EnhancedError, string | number>;
  onSuccess?: (data: TData) => void;
  onError?: (error: EnhancedError) => void;
}

const useDeleteData = <TData = unknown>({
  url,
  refetchQueries = [],
  mutationOptions,
  onError,
  onSuccess,
}: DeleteDataOptions<TData>) => {
  const queryClient = useQueryClient();

  return useMutation<TData, EnhancedError, string | number>({
    mutationFn: async (id: string | number): Promise<TData> => {
      const FinalUrl = url.replace(":id", id?.toString() || "undefined");
      const response: ApiResponse<TData> = await instance.delete({
        url: FinalUrl,
      });

      if (response) {
        toast.success(response.message || "Data deleted successfully", {
          duration: 3000,
          position: "top-right",
        });
        return response.data;
      }

      throw new Error("Failed to delete data");
    },
    onSuccess: (data: TData) => {
      refetchQueries.forEach((query) => {
        queryClient.removeQueries({ queryKey: [query], type: "inactive" });
        queryClient.invalidateQueries({ queryKey: [query] });
      });
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error: EnhancedError) => {
      const errorInfo = extractErrorInfo(error);
      toast.error(errorInfo.title, {
        description: errorInfo.description,
        duration: 3000,
        position: "top-right",
      });

      if (onError) {
        onError(error);
      }
    },

    ...mutationOptions,
  });
};

export default useDeleteData;
