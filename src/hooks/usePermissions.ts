import { useAuthStore } from "@/store/useAuthStore";

const fullAccess = {
  can_view: true,
  can_create: true,
  can_edit: true,
  can_delete: true,
};

export const usePermission = (_moduleKey?: string) => {
  const isReady = useAuthStore((state) => state._hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isReady || !isAuthenticated) {
    return {
      can_view: undefined,
      can_create: undefined,
      can_edit: undefined,
      can_delete: undefined,
      isReady,
    };
  }

  return { ...fullAccess, isReady };
};
