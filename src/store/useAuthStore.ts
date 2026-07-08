import { navigationItems } from "@/utils/access-control";
import {
  USER_EMAIL_KEY,
  AUTH_TOKEN_KEY,
  AUTH_STORE_KEY,
} from "@/utils/constants";
import {
  getAuthToken,
  removeAllAuthCookies,
  setAuthToken,
  setSecureCookie,
} from "@/utils/secure-cookie";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  profile_image?: string | null;
}

export interface LoginResponseData {
  accessToken: string;
  user: AuthUser;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  login: (
    params: { user: AuthUser; accessToken: string },
    remember?: boolean,
  ) => void;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => void;
  setHasHydrated: (state: boolean) => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,

      login: ({ user, accessToken }, remember = false) => {
        setAuthToken(AUTH_TOKEN_KEY, accessToken, remember);
        if (user.email) setSecureCookie(USER_EMAIL_KEY, user.email, remember);

        set({
          user,
          isAuthenticated: true,
        });
      },

      updateUser: (data) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        }));
      },

      logout: () => {
        removeAllAuthCookies();
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      initializeAuth: () => {
        const token = getAuthToken(AUTH_TOKEN_KEY);

        if (token) {
          set((state) => ({
            isAuthenticated: true,
            user: state.user,
          }));
        } else {
          removeAllAuthCookies();
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      },
    }),
    {
      name: AUTH_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export const sidebarNavigationItems = navigationItems;
