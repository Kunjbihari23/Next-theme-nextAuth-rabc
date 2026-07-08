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

interface UsePostDataProps<TData, TVariables> {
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
  isShowMessage?: boolean;
}

const usePostData = <TData = unknown, TVariables = unknown>({
  isShowMessage = true,
  url,
  mutationOptions,
  headers = {},
  refetchQueries,
  onSuccess = () => {},
  onError = () => {},
  setError,
}: UsePostDataProps<TData, TVariables>) => {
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

      const response: ApiResponse<TData> = await instance.post<TData>({
        url: Finalurl,
        data,
        headers,
      });

      // The instance already handles standard format and throws if not successful

      if (response) {
        if (isShowMessage) {
          toast.success(response.message || "Operation successful", {
            duration: 3000,
            position: "top-right",
          });
        }
        return response.data;
      }

      throw new Error("Failed to post data");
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

export default usePostData;
