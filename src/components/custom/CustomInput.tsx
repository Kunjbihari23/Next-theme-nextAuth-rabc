/* eslint-disable @typescript-eslint/no-explicit-any */
// components/custom/custom-input.tsx
"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Controller } from "react-hook-form";

type CountryCode = "AU" | "IN" | "US";

interface CustomInputProps {
  name: string;
  control: any;
  label?: string;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
  isTextArea?: boolean;
  isPhone?: boolean;
  country?: CountryCode;
  className?: string;
  inputClassName?: string;
  errorClassName?: string;
  extraItem?: React.ReactNode;
  extraItemClick?: () => void;
  labelRight?: React.ReactNode;
  disabled?: boolean;
  disablePaste?: boolean;
  /** Strips non-digits on input; use with maxDigits for PIN / mobile */
  digitsOnly?: boolean;
  maxDigits?: number;
  additionalPropsInput?: any;
}

const phoneValidators = {
  AU: {
    regex: /^(04\d{8}|\+614\d{8})$/,
    message: "Enter a valid Australian mobile number",
    max: 12,
  },
  IN: {
    regex: /^[6-9]\d{9}$/,
    message: "Enter a valid Indian mobile number",
    max: 10,
  },
  US: {
    regex: /^\d{10}$/,
    message: "Enter a valid US mobile number",
    max: 10,
  },
};

const CustomInput = ({
  name,
  control,
  label,
  placeholder,
  type = "text",
  isPhone = false,
  country = "AU",
  icon,
  isTextArea = false,
  extraItem,
  extraItemClick,
  labelRight,
  className,
  inputClassName,
  errorClassName,
  disabled = false,
  disablePaste = false,
  digitsOnly = false,
  maxDigits,
  additionalPropsInput,
}: CustomInputProps) => {
  const digitLimit =
    maxDigits ??
    (additionalPropsInput?.maxLength
      ? Number(additionalPropsInput.maxLength)
      : undefined);

  const blockNonDigitKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!digitsOnly) return;
    const allowed = [
      "Backspace",
      "Delete",
      "Tab",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ];
    if (
      allowed.includes(e.key) ||
      (e.ctrlKey && ["a", "c", "v", "x"].includes(e.key))
    ) {
      return;
    }
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };
  return (
    <Controller
      name={name}
      control={control}
      rules={
        isPhone && country
          ? {
              validate: (value: string) => {
                if (!value) return true;

                const clean = value.replace(/\s|-/g, "");
                const rule = phoneValidators[country];

                if (!rule.regex.test(clean)) {
                  return rule.message;
                }

                return true;
              },
            }
          : undefined
      }
      render={({ field, fieldState: { error } }) => (
        <div className={cn("space-y-2", className)}>
          {/* Label Section */}
          {label && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {icon && (
                  <div className="text-muted-foreground pointer-events-none">
                    {icon}
                  </div>
                )}
                <Label className="text-sm font-medium">{label}</Label>
              </div>
              {labelRight}
            </div>
          )}

          <div
            className={cn("relative", disabled && "hover:cursor-not-allowed!")}
          >
            {isTextArea ? (
              <Textarea
                {...field}
                placeholder={placeholder}
                disabled={disabled}
                className={cn(
                  " h-[100px] overflow-y-auto bg-input focus-visible:ring-2 focus-visible:ring-input-border-red/50 focus-visible:border-0",
                  error && "ring-red-500/50",
                  inputClassName,
                )}
              />
            ) : (
              <Input
                {...field}
                type={type}
                disabled={disabled}
                placeholder={placeholder}
                onChange={(e) => {
                  let value = e.target.value;

                  if (isPhone && country) {
                    value = value.replace(/[^\d+]/g, "");

                    // Only one +
                    if (value.indexOf("+") > 0) {
                      value = value.replace(/\+/g, "");
                    }

                    const rule = phoneValidators[country];
                    value = value.slice(0, rule.max);
                  } else if (digitsOnly) {
                    value = value.replace(/\D/g, "");
                    if (digitLimit) {
                      value = value.slice(0, digitLimit);
                    }
                  }

                  field.onChange(value);
                }}
                onKeyDown={(e) => {
                  blockNonDigitKey(e);
                  additionalPropsInput?.onKeyDown?.(e);
                }}
                onPaste={(e) => {
                  if (disablePaste) {
                    e.preventDefault();
                  }
                  additionalPropsInput?.onPaste?.(e);
                }}
                {...additionalPropsInput}
                maxLength={digitLimit ?? additionalPropsInput?.maxLength}
                className={cn(
                  "CustomInput! py-2.5 bg-input focus-visible:ring-2 focus-visible:ring-input-border-red/50 focus-visible:border-0",
                  error && "ring-red-500/50!",
                  inputClassName, // Allow custom styles for Input as well
                )}
              />
            )}

            {extraItem && (
              <div
                role="button"
                onClick={extraItemClick}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {extraItem}
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <p className={cn("text-sm text-red-500", errorClassName)}>
              {error.message}
            </p>
          )}
        </div>
      )}
    />
  );
};

export default CustomInput;
