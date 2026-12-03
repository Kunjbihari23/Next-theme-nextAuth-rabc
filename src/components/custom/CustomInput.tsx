"use client";

import { Controller, type FieldPath, type FieldValues } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";
import {
  limitNumberInputValue,
  normalizeIntegerInputValue,
  normalizeNumberInputValue,
  shouldBlockNumberInputKey,
} from "@/utils/form-number";
import {
  PASSWORD_MAX_LENGTH,
  isPasswordFieldName,
  normalizeEmailInput,
  normalizeSingleLineInput,
  shouldBlockPasswordSpaceKey,
  shouldNormalizeTextInput,
  stripPasswordWhitespace,
  trimInputValue,
} from "@/utils/form-text";
import { getFieldPlaceholder } from "@/utils/field-placeholder";
import { CustomInputProps } from "./types";
import { FormFieldLabel } from "./FormFieldLabel";
import {
  getFieldInputClassName,
  getFieldTextareaClassName,
} from "./field-appearance";

const phoneInputRules = {
  AU: { max: 12 },
  IN: { max: 10 },
  US: { max: 10 },
};

function CustomInput<T extends FieldValues = FieldValues>({
  name,
  control,
  label,
  placeholder,
  type = "text",
  isPhone = false,
  country = "IN",
  isOtp = false,
  icon,
  isTextArea = false,
  extraItem,
  extraItemClick,
  className,
  inputClassName,
  errorClassName,
  disabled = false,
  additionalPropsInput,
  appearance = "default",
  required,
  integerOnly = false,
  allowNegative = false,
  maxIntegerDigits,
  maxDecimalPlaces,
  extraItemLabel = "Toggle",
  labelAction,
}: CustomInputProps<T>) {
  const inputAppearanceClassName = getFieldInputClassName(appearance);
  const textAreaAppearanceClassName = getFieldTextareaClassName(appearance);

  const isEmailField = type === "email";
  const isNumberField = type === "number";
  const isPasswordField = isPasswordFieldName(String(name));
  const inputType = isEmailField ? "text" : type;
  const normalizeTextInput =
    shouldNormalizeTextInput(inputType) && !isPhone && !isOtp;
  const resolvedPlaceholder =
    placeholder ?? (isOtp ? undefined : getFieldPlaceholder(label));

  return (
    <Controller
      name={name as FieldPath<T>}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const fieldId = `field-${String(name).replace(/\W+/g, "-")}`;
        const errorId = `${fieldId}-error`;
        const describedBy = error ? errorId : undefined;
        return (
          <div className={cn("space-y-2", className)} data-field-name={name}>
            <FormFieldLabel
              name={String(name)}
              label={label}
              required={required}
              icon={icon}
              htmlFor={fieldId}
              action={labelAction}
            />

            <div className={cn("relative", disabled && "cursor-not-allowed")}>
              {isTextArea ? (
                <Textarea
                  {...field}
                  value={field.value ?? ""}
                  placeholder={resolvedPlaceholder}
                  disabled={disabled}
                  maxLength={additionalPropsInput?.maxLength}
                  id={fieldId}
                  aria-invalid={!!error}
                  aria-describedby={describedBy}
                  data-field-name={name}
                  onBlur={() => {
                    if (typeof field.value === "string") {
                      const trimmed = trimInputValue(field.value);
                      if (trimmed !== field.value) field.onChange(trimmed);
                    }
                    field.onBlur();
                  }}
                  className={cn(
                    textAreaAppearanceClassName,
                    error &&
                      "border-destructive/60 ring-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/20",
                    inputClassName,
                  )}
                />
              ) : isOtp ? (
                <div className="space-y-2">
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={field.value ?? ""}
                      disabled={disabled}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup>
                        {[...Array(6)].map((_, index) => (
                          <InputOTPSlot
                            key={index}
                            index={index}
                            className={cn(
                              "h-11 w-11 rounded-xl border border-border/80 bg-input shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/20",
                              error &&
                                "border-destructive/60 text-destructive focus-visible:ring-destructive/20",
                            )}
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </div>
              ) : (
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type={inputType}
                  inputMode={
                    isEmailField
                      ? "email"
                      : integerOnly
                        ? "numeric"
                        : additionalPropsInput?.inputMode
                  }
                  autoComplete={
                    isEmailField
                      ? (additionalPropsInput?.autoComplete ?? "email")
                      : additionalPropsInput?.autoComplete
                  }
                  disabled={disabled}
                  id={fieldId}
                  aria-invalid={!!error}
                  aria-describedby={describedBy}
                  placeholder={resolvedPlaceholder}
                  data-field-name={name}
                  onChange={(e) => {
                    let value = e.target.value;

                    if (isPhone && country) {
                      value = value.replace(/[^\d+]/g, "");
                      if (value.indexOf("+") > 0) {
                        value = value.replace(/\+/g, "");
                      }
                      value = value.slice(0, phoneInputRules[country].max);
                    } else if (isPasswordField) {
                      value = stripPasswordWhitespace(value);
                    } else if (isEmailField) {
                      value = normalizeEmailInput(value);
                    } else if (isNumberField) {
                      value = integerOnly
                        ? normalizeIntegerInputValue(value, { allowNegative })
                        : normalizeNumberInputValue(value, { allowNegative });
                      value = limitNumberInputValue(value, {
                        maxIntegerDigits,
                        maxDecimalPlaces,
                      });
                    } else if (normalizeTextInput) {
                      value = normalizeSingleLineInput(value);
                    }

                    field.onChange(value);
                    additionalPropsInput?.onChange?.(e);
                  }}
                  onBlur={(e) => {
                    if (isEmailField && typeof field.value === "string") {
                      const cleaned = normalizeEmailInput(field.value);
                      if (cleaned !== field.value) field.onChange(cleaned);
                    } else if (
                      normalizeTextInput &&
                      typeof field.value === "string"
                    ) {
                      const trimmed = trimInputValue(field.value);
                      if (trimmed !== field.value) field.onChange(trimmed);
                    }
                    field.onBlur();
                    additionalPropsInput?.onBlur?.(e);
                  }}
                  onKeyDown={(e) => {
                    if (
                      isNumberField &&
                      shouldBlockNumberInputKey(e.key, {
                        integerOnly,
                        allowNegative,
                      })
                    ) {
                      e.preventDefault();
                    }
                    if (isPasswordField && shouldBlockPasswordSpaceKey(e.key)) {
                      e.preventDefault();
                    }
                    additionalPropsInput?.onKeyDown?.(e);
                  }}
                  onWheel={additionalPropsInput?.onWheel}
                  onInput={additionalPropsInput?.onInput}
                  onCopy={additionalPropsInput?.onCopy}
                  onCut={additionalPropsInput?.onCut}
                  onPaste={additionalPropsInput?.onPaste}
                  onDrop={additionalPropsInput?.onDrop}
                  // min/max/required stay off the DOM - browser constraint
                  // tooltips steal submit before zodResolver can show field errors.
                  step={integerOnly ? 1 : additionalPropsInput?.step}
                  maxLength={
                    additionalPropsInput?.maxLength ??
                    (isPasswordField ? PASSWORD_MAX_LENGTH : undefined)
                  }
                  className={cn(
                    "h-11",
                    inputAppearanceClassName,
                    // Keep typed text clear of the absolute suffix below.
                    extraItem && "pr-10",
                    error &&
                      "border-destructive/60 ring-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/20",
                    inputClassName,
                  )}
                />
              )}

              {extraItem &&
                (extraItemClick ? (
                  <button
                    type="button"
                    onClick={extraItemClick}
                    aria-label={extraItemLabel}
                    className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {extraItem}
                  </button>
                ) : (
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground">
                    {extraItem}
                  </span>
                ))}
            </div>

            {error && (
              <p
                id={errorId}
                data-validation-error="true"
                className={cn("text-sm text-destructive", errorClassName)}
              >
                {error.message}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export default CustomInput;
