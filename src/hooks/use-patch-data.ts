import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import instance from "@/config/instance/instance";
import { toast } from "sonner";
import { extractErrorInfo } from "@/utils/error-response";
import { ApiResponse, EnhancedError } from "@/types";
import { UseFormSetError, FieldValues } from "react-hook-form";
import { handleFormErrors } from "@/utils/form-error";

interface UsePatchDataProps<TData, TVariables> {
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
  setError?: UseFormSetError<FieldValues>;
}

const usePatchData = <TData = unknown, TVariables = unknown>({
  url,
  mutationOptions,
  headers = {},
  refetchQueries,
  onSuccess = () => {},
  onError = () => {},
  setError,
}: UsePatchDataProps<TData, TVariables>) => {
  const queryClient = useQueryClient();

  type MutationInput = { id: string | undefined; data: TVariables };

  return useMutation<TData, EnhancedError, MutationInput>({
    mutationFn: async ({ id, data }) => {
      let Finalurl = url;
      if (id) {
        if (Finalurl.includes(":token")) {
          Finalurl = Finalurl.replace(":token", id);
        } else if (Finalurl.includes(":id")) {
          Finalurl = Finalurl.replace(":id", id);
        } else {
          Finalurl = `${url}/${id}`;
        }
      }
      const response: ApiResponse<TData> = await instance.patch<TData>({
        url: Finalurl,
        data,
        headers,
      });

      if (response) {
        toast.success(response.message || "Update successful", {
          duration: 3000,
          position: "top-right",
        });
        return response.data;
      }

      throw new Error("Failed to patch data");
    },

    onSuccess: (data) => {
      refetchQueries?.forEach((queryKey) => {
        queryClient.removeQueries({ queryKey: [queryKey], type: "inactive" });
        queryClient.invalidateQueries({ queryKey: [queryKey] });
      });
      onSuccess(data);
    },

    onError: (error: EnhancedError) => {
      if (setError) {
        handleFormErrors(error, setError);
      }
      const errorInfo = extractErrorInfo(error);
      toast.error(errorInfo.title, {
        description: errorInfo.description,
        duration: 3000,
        position: "top-right",
      });
      onError(error);
    },

    ...mutationOptions,
  });
};

export default usePatchData;
