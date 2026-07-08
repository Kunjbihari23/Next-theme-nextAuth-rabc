"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { useEffect } from "react";

export function AuthInitializer() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    // Initialize auth from cookies on app load
    initializeAuth();
  }, [initializeAuth]);

  return null;
}
