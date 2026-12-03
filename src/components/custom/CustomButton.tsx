"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CustomButtonProps } from "./types";

const CustomButton = React.forwardRef<HTMLButtonElement, CustomButtonProps>(
  (
    {
      label,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      variant = "default",
      size = "default",
      loading,
      loadingText,
      ...props
    },
    ref,
  ) => {
    const content = label ?? children;

    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        loading={loading}
        loadingText={loadingText}
        className={cn(
          "font-semibold tracking-tight",
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {!loading && leftIcon}
        {content}
        {!loading && rightIcon}
      </Button>
    );
  },
);

CustomButton.displayName = "CustomButton";

export default CustomButton;
