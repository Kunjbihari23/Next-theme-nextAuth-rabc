import { create } from "zustand";
import type { InlineStatusPageVariant } from "@/types/access-error";

type AccessErrorState = {
  variant: InlineStatusPageVariant | null;
  description: string | null;
  setAccessError: (
    variant: InlineStatusPageVariant,
    description?: string | null,
  ) => void;
  clearAccessError: () => void;
};

export const useAccessErrorStore = create<AccessErrorState>((set) => ({
  variant: null,
  description: null,
  setAccessError: (variant, description = null) =>
    set({ variant, description: description ?? null }),
  clearAccessError: () => set({ variant: null, description: null }),
}));
