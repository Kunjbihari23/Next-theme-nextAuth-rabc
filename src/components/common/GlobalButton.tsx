/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface GlobalButtonProps extends ButtonProps {
  loading?: boolean;
  loadingText?: string;
  variant?: "default" | "view" | "delete" | "edit" | any;
}

const GlobalButton = React.forwardRef<HTMLButtonElement, GlobalButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      loading,
      loadingText,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        loading={loading}
        loadingText={loadingText}
        className={cn(
          // Add any common styles here
          variant === "default" &&
            "font-semibold shadow-sm active:scale-95 transition-all text-primary-foreground",
          // variant === "view" &&
          //   "text-sky-500 hover:text-sky-600 hover:bg-sky-100 dark:hover:bg-sky-500/10",
          // variant === "delete" &&
          //   "text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-500/10",
          // variant === "edit" &&
          //   "text-amber-500 hover:text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-500/10  border-none bg-transparent",
          className,
        )}
        {...props}
      >
        {children}
      </Button>
    );
  },
);

GlobalButton.displayName = "GlobalButton";

export default GlobalButton;
