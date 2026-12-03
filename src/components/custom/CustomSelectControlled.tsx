"use client";

import React, { useId, useRef, useState, useMemo } from "react";
import {
  Controller,
  type FieldError,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import Image from "next/image";
import { ChevronDown, X, Check, PlusCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { fieldTriggerClassName } from "./field-appearance";
import { CustomSelectProps, type SelectOption } from "./types";
import { CustomToolTip } from "./CustomToolTip";
import { FormFieldLabel } from "./FormFieldLabel";

function SelectLabelWithTooltip({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <CustomToolTip content={label} side="top">
      <span className={cn("min-w-0 truncate", className)}>{label}</span>
    </CustomToolTip>
  );
}

function CustomSelectContent<T extends FieldValues = FieldValues>({
  options = [],
  label,
  placeholder,
  className = "",
  triggerClassName = "",
  disableErrorMsg = false,
  onChange,
  value,
  icon,
  prefixIcon,
  errorClassName,
  isLoading = false,
  LoadingText,
  searchEnabled = false,
  onSearchChange,
  disabled = false,
  labelledBy,
  appearance = "default",
  multiple = false,
  allowCreate = false,
  onCreateOption,
  maxHeight = 300,
  selectHeight,
  showClearButton = true,
  showSelectAll = false,
  selectAllLabel,
  error,
  name,
  fieldRef,
  popoverAnchorRef,
  required,
}: CustomSelectProps<T> & {
  fieldRef?: (node: HTMLButtonElement | null) => void;
}) {
  const t = useTranslations("CustomSelect");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [anchorMinWidth, setAnchorMinWidth] = useState(0);
  const safeOptions = Array.isArray(options) ? options : [];

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setSearchValue("");
      return;
    }

    requestAnimationFrame(() => {
      const triggerWidth =
        triggerRef.current?.getBoundingClientRect().width ?? 0;
      const anchorWidth =
        popoverAnchorRef?.current?.getBoundingClientRect().width ?? 0;
      setAnchorMinWidth(Math.max(triggerWidth, anchorWidth));
    });
  };

  const popoverWidthStyle = useMemo((): React.CSSProperties => {
    const widthStyles: React.CSSProperties =
      popoverAnchorRef && anchorMinWidth > 0
        ? {
            width: `min(${anchorMinWidth}px, var(--radix-popover-content-available-width, calc(100vw - 2rem)))`,
            maxWidth:
              "var(--radix-popover-content-available-width, calc(100vw - 2rem))",
          }
        : {
            width:
              "min(var(--radix-popover-trigger-width), var(--radix-popover-content-available-width, calc(100vw - 2rem)))",
            maxWidth:
              "var(--radix-popover-content-available-width, calc(100vw - 2rem))",
          };

    return {
      ...widthStyles,
      "--select-popover-max-height": `${maxHeight + (searchEnabled ? 40 : 0)}px`,
    } as React.CSSProperties;
  }, [anchorMinWidth, maxHeight, popoverAnchorRef, searchEnabled]);

  const triggerAppearanceClassName =
    appearance === "embedded"
      ? "rounded-2xl !border-border/85 !bg-input/88 px-4 py-2.5 pr-10 text-left text-base font-normal shadow-xs transition-colors placeholder:text-muted-foreground/80 focus-visible:!border-brand/35 focus-visible:!ring-brand-glow dark:!border-white/8 dark:!bg-card/88 dark:shadow-none md:text-sm"
      : cn(
          "rounded-xl border-border/80 bg-input/95 px-3 py-2.5 pr-10 text-left text-base font-normal shadow-none transition-colors focus-visible:border-primary/40 focus-visible:ring-primary/20 md:text-sm",
          fieldTriggerClassName,
        );

  React.useEffect(() => {
    onSearchChange?.(searchValue);
  }, [onSearchChange, searchValue]);

  type MultiValue = (string | number)[];
  const safeValue: string | number | MultiValue = multiple
    ? Array.isArray(value)
      ? (value as MultiValue)
      : ([] as MultiValue)
    : Array.isArray(value)
      ? (((value as MultiValue)[0] ?? "") as string | number)
      : value === undefined || value === null
        ? ""
        : (value as string | number);

  const hasValue = multiple
    ? Array.isArray(safeValue) && safeValue.length > 0
    : safeValue !== "" && safeValue !== null && safeValue !== undefined;

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const newValue = multiple ? [] : "";
    onChange?.(newValue);
  };

  const filteredOptions = safeOptions.filter((opt) => {
    const search = searchValue.toLowerCase();
    return (
      opt.label?.toLowerCase().includes(search) ||
      opt.description?.toLowerCase().includes(search) ||
      String(opt.value).toLowerCase().includes(search)
    );
  });

  const exactMatchExists = safeOptions.some((opt) => {
    const search = searchValue.trim().toLowerCase().replace(/\s+/g, " ");
    if (!search) return false;
    return (
      opt.label?.trim().toLowerCase() === search ||
      String(opt.value).trim().toLowerCase() === search
    );
  });

  const handleCreate = async (rawInput?: string) => {
    if (!allowCreate || !onCreateOption) return;

    const trimmed = (rawInput ?? searchValue).trim().replace(/\s+/g, " ");
    if (!trimmed) return;

    const alreadyExists = safeOptions.some((opt) => {
      const needle = trimmed.toLowerCase();
      return (
        opt.label?.trim().toLowerCase() === needle ||
        String(opt.value).trim().toLowerCase() === needle
      );
    });
    if (alreadyExists) return;

    try {
      setIsCreating(true);
      const raw = await onCreateOption(trimmed);
      let newValue: string | number = trimmed;
      let createdOption: SelectOption | undefined;
      if (
        raw !== null &&
        typeof raw === "object" &&
        "value" in raw &&
        "label" in raw
      ) {
        createdOption = raw as SelectOption;
        newValue = createdOption.value;
      } else if (typeof raw === "string" || typeof raw === "number") {
        newValue = raw;
      }

      if (multiple) {
        const mv = safeValue as MultiValue;
        const alreadySelected = mv.some(
          (v: unknown) => String(v) === String(newValue),
        );
        onChange?.(alreadySelected ? mv : [...mv, newValue], createdOption);
      } else {
        onChange?.(newValue, createdOption);
        setOpen(false);
      }
      setSearchValue("");
    } catch {
      // Parent validates and surfaces errors (toast); keep the menu open.
    } finally {
      setIsCreating(false);
    }
  };

  const isSelected = (val: string | number | boolean) =>
    multiple
      ? Array.isArray(safeValue) &&
        safeValue.some((v: unknown) => String(v) === String(val))
      : String(safeValue) === String(val);

  const selectableOptions = safeOptions.filter((opt) => !opt.disabled);
  const allSelectableValues = selectableOptions.map((opt) => opt.value);
  const allSelected =
    multiple &&
    showSelectAll &&
    allSelectableValues.length > 0 &&
    allSelectableValues.every((val) => isSelected(val));

  const handleSelectAll = () => {
    if (!multiple || !showSelectAll) return;
    onChange?.(allSelected ? [] : allSelectableValues);
    setSearchValue("");
  };

  const selectedMultipleLabels = useMemo(() => {
    if (!multiple || !hasValue) return [] as string[];
    const mv = safeValue as MultiValue;
    const selectedOptions = safeOptions.filter((opt) =>
      mv.some((v: unknown) => String(v) === String(opt.value)),
    );
    if (selectedOptions.length > 0) {
      return selectedOptions.map((opt) => opt.label);
    }
    return mv.map((value) => String(value));
  }, [hasValue, multiple, safeOptions, safeValue]);

  const renderMultipleTriggerValue = () => {
    const labels = selectedMultipleLabels;
    if (labels.length === 0) return null;

    const fullText = labels.join(", ");

    return (
      <span
        className="min-w-0 flex-1 truncate text-left"
        title={fullText}
        aria-label={fullText}
      >
        {fullText}
      </span>
    );
  };

  return (
    <div className={cn("space-y-2", className)} data-field-name={name}>
      {label ? (
        <FormFieldLabel
          name={name ? String(name) : undefined}
          label={label}
          required={required}
          icon={icon}
        />
      ) : null}

      <div
        className={cn(
          "relative group w-full min-w-0 overflow-hidden!",
          (isLoading || disabled) && "cursor-not-allowed",
        )}
      >
        <Popover open={open} onOpenChange={handleOpenChange} modal>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              ref={(node) => {
                triggerRef.current = node;
                fieldRef?.(node);
              }}
              role="combobox"
              id={triggerId}
              // The outside label, then the trigger's own text (the picked value).
              aria-labelledby={
                labelledBy ? `${labelledBy} ${triggerId}` : undefined
              }
              disabled={isLoading || disabled}
              aria-invalid={!!error}
              data-field-name={name}
              style={selectHeight ? { height: `${selectHeight}px` } : undefined}
              className={cn(
                "h-11 w-full min-w-0 border has-[>svg]:px-4 active:scale-100",
                showClearButton ? "justify-between" : "justify-start",
                triggerAppearanceClassName,
                error &&
                  "border-destructive/60! ring-destructive/15! focus-visible:border-destructive! focus-visible:ring-destructive/20! dark:border-red-400/45! dark:ring-red-400/10! dark:focus-visible:border-red-400! dark:focus-visible:ring-red-400/15!",
                hasValue ? "text-foreground" : "text-muted-foreground",
                triggerClassName,
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-left">
                {prefixIcon && (
                  <span className="shrink-0 text-muted-foreground">
                    {prefixIcon}
                  </span>
                )}
                {(() => {
                  if (hasValue) {
                    if (multiple) {
                      return renderMultipleTriggerValue();
                    } else {
                      const option = safeOptions.find(
                        (opt) => String(opt.value) === String(safeValue),
                      );
                      if (option) {
                        return (
                          <>
                            {option.leading}
                            {!option.leading && option.icon && (
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/50 bg-secondary">
                                <Image
                                  src={option.icon}
                                  alt=""
                                  width={16}
                                  height={16}
                                  className="h-4 w-4 object-contain"
                                />
                              </div>
                            )}
                            <SelectLabelWithTooltip label={option.label} />
                          </>
                        );
                      }
                      return safeValue;
                    }
                  }
                  if (isLoading) return LoadingText || tCommon("loading");
                  return placeholder || t("selectAnOption");
                })()}
              </span>
              {showClearButton ? <div className="h-4 w-4 shrink-0" /> : null}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="z-200 flex max-h-(--select-popover-max-height) min-w-0 flex-col overflow-hidden rounded-xl border border-border/80 bg-popover p-0 shadow-lg"
            align="start"
            side="bottom"
            sideOffset={4}
            collisionPadding={16}
            sticky="always"
            style={popoverWidthStyle}
          >
            <Command
              shouldFilter={false}
              className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
            >
              {searchEnabled && (
                <CommandInput
                  ref={searchInputRef}
                  placeholder={tCommon("searchPlaceholder")}
                  value={searchValue}
                  onValueChange={setSearchValue}
                  className="min-w-0"
                />
              )}
              <CommandList
                className="global-modal-scroll min-h-0 flex-1 overscroll-contain"
                style={{ maxHeight: `${maxHeight}px`, overflowY: "auto" }}
              >
                {isLoading ? (
                  <CommandEmpty>
                    {LoadingText || tCommon("loading")}
                  </CommandEmpty>
                ) : (
                  <>
                    {filteredOptions.length === 0 && !allowCreate && (
                      <CommandEmpty>{t("noResultsFound")}</CommandEmpty>
                    )}
                    <CommandGroup>
                      {allowCreate ? (
                        <CommandItem
                          value="__add_custom__"
                          onSelect={() => {
                            if (!searchValue.trim()) {
                              searchInputRef.current?.focus();
                              return;
                            }
                            if (exactMatchExists) return;
                            void handleCreate();
                          }}
                          disabled={isCreating || exactMatchExists}
                          className="mb-1 flex cursor-pointer items-center gap-2 border-b border-border/50 font-medium"
                        >
                          <PlusCircle className="h-4 w-4 shrink-0 text-primary" />
                          <span className="min-w-0 wrap-break-word">
                            {isCreating
                              ? tCommon("creating")
                              : searchValue.trim() && !exactMatchExists
                                ? t("createOption", {
                                    value: searchValue
                                      .trim()
                                      .replace(/\s+/g, " "),
                                  })
                                : t("addCustomOption")}
                          </span>
                        </CommandItem>
                      ) : null}
                      {multiple &&
                      showSelectAll &&
                      selectableOptions.length > 0 ? (
                        <CommandItem
                          value="__select_all__"
                          onSelect={handleSelectAll}
                          className="mb-1 flex cursor-pointer items-center justify-between gap-2 border-b border-border/50 font-medium"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              readOnly
                              className="mr-2 shrink-0"
                            />
                            <span className="min-w-0 wrap-break-word">
                              {selectAllLabel || t("selectAll")}
                            </span>
                          </div>
                        </CommandItem>
                      ) : null}
                      {filteredOptions.map((opt, index) => (
                        <CommandItem
                          key={`${opt.value}-${index}`}
                          value={`${String(opt.value)}-${opt.label}-${index}`}
                          disabled={opt.disabled}
                          onSelect={() => {
                            if (opt.disabled) return;
                            if (multiple) {
                              const mv = safeValue as MultiValue;
                              const alreadySelected = isSelected(opt.value);
                              const newValue = alreadySelected
                                ? mv.filter(
                                    (v: unknown) =>
                                      String(v) !== String(opt.value),
                                  )
                                : [...mv, opt.value];
                              onChange?.(newValue, opt);
                            } else {
                              onChange?.(opt.value, opt);
                              setOpen(false);
                            }
                            setSearchValue("");
                          }}
                          className="flex cursor-pointer items-center justify-between gap-2"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            {multiple && (
                              <input
                                type="checkbox"
                                checked={isSelected(opt.value)}
                                readOnly
                                className="mr-2 shrink-0"
                              />
                            )}
                            {opt.leading}
                            {!opt.leading && opt.icon && (
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/50 bg-secondary">
                                <Image
                                  src={opt.icon}
                                  alt=""
                                  width={16}
                                  height={16}
                                  className="h-4 w-4 object-contain"
                                />
                              </div>
                            )}
                            {opt.description ? (
                              <span className="flex min-w-0 flex-col py-0.5">
                                <SelectLabelWithTooltip
                                  label={opt.label ?? ""}
                                  className="font-medium"
                                />
                                <span className="truncate text-xs text-muted-foreground">
                                  {opt.description}
                                </span>
                              </span>
                            ) : (
                              <SelectLabelWithTooltip label={opt.label ?? ""} />
                            )}
                            {/* Right-aligned so chips line up down the list. */}
                            {opt.tag ? (
                              <span className="ml-auto shrink-0 rounded-full border border-border/70 bg-muted/60 px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                                {opt.tag}
                              </span>
                            ) : null}
                          </div>
                          {!multiple && isSelected(opt.value) && (
                            <Check className="h-4 w-4 text-primary shrink-0" />
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {!disabled && (
          <div className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {showClearButton && hasValue ? (
              <>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 opacity-50 transition-transform duration-200 group-hover:hidden group-focus-within:hidden",
                    open && "rotate-180",
                  )}
                />
                <div
                  onClick={handleClear}
                  className="pointer-events-auto hidden cursor-pointer rounded-full p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary group-hover:block group-focus-within:block"
                  aria-label={t("clearSelection")}
                  role="button"
                >
                  <X className="h-3.5 w-3.5" />
                </div>
              </>
            ) : (
              <ChevronDown
                className={cn(
                  "h-4 w-4 opacity-50 transition-transform duration-200",
                  open && "rotate-180",
                )}
              />
            )}
          </div>
        )}
      </div>

      {!disableErrorMsg && error && (
        <p
          className={cn(
            "text-sm text-destructive dark:text-red-400",
            errorClassName,
          )}
        >
          {typeof error === "string" ? error : (error as FieldError)?.message}
        </p>
      )}
    </div>
  );
}

export function CustomSelectControlled<T extends FieldValues = FieldValues>(
  props: CustomSelectProps<T>,
) {
  const { name, control, onChange, value } = props;

  if (control && name) {
    return (
      <Controller
        name={name as FieldPath<T>}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <CustomSelectContent<T>
            {...props}
            value={value !== undefined ? value : field.value}
            onChange={(val, opt) => {
              field.onChange(val);
              onChange?.(val, opt);
            }}
            error={error || props.error}
            fieldRef={field.ref}
          />
        )}
      />
    );
  }

  return <CustomSelectContent<T> {...props} />;
}
