/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Controller } from "react-hook-form";
import { ChevronDown } from "lucide-react";
import Image from "next/image";

interface CustomSelectProps {
  name: string;
  control: any;
  options: { label: string; value: string; icon?: string | null }[] | [];
  label?: React.ReactNode;
  placeholder?: string;
  className?: string;
  disableErrorMsg?: boolean;
  onChange?: any;
  value?: any;
  icon?: React.ReactNode;
  errorClassName?: string;
  isLoading?: boolean;
  LoadingText?: string;
  searchEnabled?: boolean;
  disabled?: boolean;
}

export function CustomSelectControlled({
  name,
  control,
  options,
  label,
  placeholder,
  className = "",
  disableErrorMsg = false,
  onChange,
  value,
  icon,
  errorClassName,
  isLoading = false,
  LoadingText = "Loading...",
  searchEnabled = false,
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const currentValue = value !== undefined ? value : field.value;
        const safeValue =
          currentValue === undefined || currentValue === null
            ? ""
            : currentValue;

        // Check if we have a value selected to decide whether to show the clear button logic
        const hasValue = safeValue && safeValue !== "";

        const handleClear = (e: React.MouseEvent) => {
          e.stopPropagation(); // Stop menu from opening
          e.preventDefault();
          field.onChange(""); // Clear React Hook Form value
          if (onChange) onChange(""); // Trigger external onChange if exists
        };

        return (
          <div className="space-y-2">
            {/* Label Section */}
            {label && (
              <div className="flex gap-1.5">
                {icon && (
                  <div className="text-muted-foreground pointer-events-none">
                    {icon}
                  </div>
                )}
                <Label className="text-sm font-medium">{label}</Label>
              </div>
            )}

            {/* Relative container for positioning the custom icons */}
            <div
              className={cn(
                "relative group",
                (isLoading || disabled) && "hover:cursor-not-allowed!",
              )}
            >
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    ref={field.ref}
                    role="combobox"
                    disabled={isLoading || disabled}
                    className={cn(
                      "CustomInput! w-full justify-between pr-10",
                      "py-2.5! bg-input text-left font-normal",
                      "focus:ring-2 focus:ring-input-border-red/50 focus:ring-offset-0 focus:border-0",
                      error && "ring-red-500/50! border-red-500!",
                      !safeValue && "text-muted-foreground",
                      className,
                    )}
                  >
                    <span className="truncate flex items-center gap-2">
                      {(() => {
                        if (safeValue) {
                          const option = options.find(
                            (opt) => opt.value === safeValue,
                          );
                          if (option) {
                            return (
                              <>
                                {option.icon && (
                                  <div className="shrink-0 w-6 h-6 flex items-center justify-center bg-secondary rounded-md border border-border/50">
                                    <Image
                                      src={option.icon}
                                      alt=""
                                      width={16}
                                      height={16}
                                      className="w-4 h-4 object-contain"
                                    />
                                  </div>
                                )}
                                <span className="truncate">{option.label}</span>
                              </>
                            );
                          }
                          if (isLoading) return LoadingText;
                          return safeValue;
                        }
                        if (isLoading) return LoadingText;
                        return placeholder || "Select an option";
                      })()}
                    </span>
                    {/* The icons are handled by the absolute div below */}
                    <div className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="p-0 border-2! border-border! w-(--radix-popover-trigger-width)"
                  align="start"
                >
                  <Command shouldFilter={false}>
                    {searchEnabled && (
                      <CommandInput
                        placeholder="Search..."
                        value={searchValue}
                        onValueChange={setSearchValue}
                      />
                    )}
                    <CommandList>
                      {isLoading ? (
                        <CommandEmpty>{LoadingText}</CommandEmpty>
                      ) : (
                        <>
                          {options.filter((opt) =>
                            opt.label
                              .toLowerCase()
                              .includes(searchValue.toLowerCase()),
                          ).length === 0 && (
                            <CommandEmpty>No results found</CommandEmpty>
                          )}
                          <CommandGroup>
                            {options
                              .filter((opt) =>
                                opt.label
                                  .toLowerCase()
                                  .includes(searchValue.toLowerCase()),
                              )
                              .map((opt) => (
                                <CommandItem
                                  key={opt.value}
                                  value={opt.value}
                                  onSelect={(val) => {
                                    // cmdk provides the value back, but we want the original opt.value which might be case sensitive
                                    const selectedOption = options.find(
                                      (o) =>
                                        o.value.toLowerCase() ===
                                        val.toLowerCase(),
                                    );
                                    const actualValue =
                                      selectedOption?.value || val;

                                    if (onChange) onChange(actualValue);
                                    field.onChange(actualValue);
                                    setOpen(false);
                                    setSearchValue("");
                                  }}
                                  className="cursor-pointer flex items-center gap-2"
                                >
                                  {opt.icon && (
                                    <div className="shrink-0 w-6 h-6 flex bg-secondary items-center justify-center rounded-md border border-border/50">
                                      <Image
                                        src={opt.icon}
                                        alt=""
                                        width={16}
                                        height={16}
                                        className="w-4 h-4 object-contain"
                                      />
                                    </div>
                                  )}
                                  <span>{opt.label}</span>
                                </CommandItem>
                              ))}
                          </CommandGroup>
                        </>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              {/* CUSTOM ICON LOGIC */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {hasValue ? (
                  <>
                    {/* Default Chevron: Visible normally, Hidden on Hover */}
                    <ChevronDown className="h-4 w-4 opacity-50 group-hover:hidden pointer-events-none" />

                    {/* Clear Icon: Hidden normally, Visible on Hover */}
                    <div
                      onClick={handleClear}
                      className="hidden group-hover:block cursor-pointer p-1  text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="Clear selection"
                    >
                      <svg
                        fillRule="evenodd"
                        viewBox="64 64 896 896"
                        focusable="false"
                        data-icon="close-circle"
                        width="1em"
                        height="1em"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M512 64c247.4 0 448 200.6 448 448S759.4 960 512 960 64 759.4 64 512 264.6 64 512 64zm127.98 274.82h-.04l-.08.06L512 466.75 384.14 338.88c-.04-.05-.06-.06-.08-.06a.12.12 0 00-.07 0c-.03 0-.05.01-.09.05l-45.02 45.02a.2.2 0 00-.05.09.12.12 0 000 .07v.02a.27.27 0 00.06.06L466.75 512 338.88 639.86c-.05.04-.06.06-.06.08a.12.12 0 000 .07c0 .03.01.05.05.09l45.02 45.02a.2.2 0 00.09.05.12.12 0 00.07 0c.02 0 .04-.01.08-.05L512 557.25l127.86 127.87c.04.04.06.05.08.05a.12.12 0 00.07 0c.03 0 .05-.01.09-.05l45.02-45.02a.2.2 0 00.05-.09.12.12 0 000-.07v-.02a.27.27 0 00-.05-.06L557.25 512l127.87-127.86c.04-.04.05-.06.05-.08a.12.12 0 000-.07c0-.03-.01-.05-.05-.09l-45.02-45.02a.2.2 0 00-.09-.05.12.12 0 00-.07 0z"></path>
                      </svg>
                    </div>
                  </>
                ) : (
                  // If no value, always show Chevron
                  <ChevronDown className="h-4 w-4 opacity-50 pointer-events-none" />
                )}
              </div>
            </div>

            {/* Error Message */}
            {!disableErrorMsg && error && (
              <p className={cn("text-sm text-red-500", errorClassName)}>
                {error.message}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
