"use client";

import API from "@/config/api/api";
import instance from "@/config/instance/instance";
import { usersQueries } from "@/features/users/api/users.queries";
import type { UserFormValues } from "@/features/users/schemas/users.schema";
import { extractErrorInfo } from "@/utils/error-response";
import { handleFormErrors } from "@/utils/form-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

type MutationOptions = {
  successMessage: string;
  setError?: UseFormSetError<UserFormValues>;
  onSuccess?: () => void;
};

/** Shared success/error handling for every users write. */
function useUsersMutation<TVars>(
  mutationFn: (vars: TVars) => Promise<unknown>,
  { successMessage, setError, onSuccess }: MutationOptions,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: usersQueries.all() });
      toast.success(successMessage);
      onSuccess?.();
    },
    onError: (error) => {
      if (setError) handleFormErrors(error, setError);
      const info = extractErrorInfo(error);
      toast.error(info.title, { description: info.description });
    },
  });
}

export const useSaveUser = (
  id: string | undefined,
  options: MutationOptions,
) =>
  useUsersMutation(
    (values: UserFormValues) =>
      id
        ? instance.patch({ url: API.users.detail(id), data: values })
        : instance.post({ url: API.users.list, data: values }),
    options,
  );

export const useDeleteUsers = (options: MutationOptions) =>
  useUsersMutation(
    (ids: string[]) =>
      ids.length === 1
        ? instance.delete({ url: API.users.detail(ids[0]) })
        : instance.post({ url: API.users.bulkDelete, data: { ids } }),
    options,
  );
