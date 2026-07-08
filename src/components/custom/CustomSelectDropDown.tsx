/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { ChevronsUpDown, PlusCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CustomDropDownControlledProps {
  options: { label: string; value: any }[];
  label?: string;
  value: any | any[];
  onChange: (val: any | any[], option?: any | any[]) => void;

  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxHeight?: number;
  selectHeight?: number;

  allowCreate?: boolean;
  onCreateOption?: (input: string) => Promise<any> | any;

  isLoading?: boolean;
  loadingText?: string;

  multiple?: boolean;
  searchEnabled?: boolean;
  showClearButton?: boolean;
  prefixIcon?: React.ReactNode;
  error?: boolean;
}

const CustomDropDown = ({
  options,
  label,
  value,
  onChange,
  placeholder = "Select an option",
  className,
  disabled = false,
  maxHeight = 200,
  allowCreate = false,
  onCreateOption,
  isLoading = false,
  loadingText = "Loading...",
  selectHeight = 40,
  multiple = false,
  searchEnabled = true,
  showClearButton = true,
  prefixIcon,
  error = false,
}: CustomDropDownControlledProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [popoverWidth, setPopoverWidth] = useState<number | string>("auto");
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);

  const valueArray = multiple ? value || [] : value ? [value] : [];

  useEffect(() => {
    if (!open) setSearchValue("");

    const updateWidth = () => {
      if (triggerRef.current) {
        setPopoverWidth(triggerRef.current.getBoundingClientRect().width);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [open]);

  /* ✅ SEARCH: label OR value */
  const filteredOptions = options.filter((opt) => {
    const search = searchValue.toLowerCase();
    return (
      opt.label?.toLowerCase().includes(search) ||
      String(opt.value).toLowerCase().includes(search)
    );
  });

  /* ✅ EXACT MATCH: label OR value */
  const exactMatchExists = options.some((opt) => {
    const search = searchValue.toLowerCase();
    return (
      opt.label?.toLowerCase() === search ||
      String(opt.value).toLowerCase() === search
    );
  });

  const handleCreate = async () => {
    if (!allowCreate || !onCreateOption || !searchValue.trim()) return;

    try {
      setIsCreating(true);
      const result = await onCreateOption(searchValue.trim());
      const newValue = result?.value ?? searchValue.trim();

      if (multiple) {
        onChange([...valueArray, newValue]);
      } else {
        onChange(newValue);
        setOpen(false);
      }
    } finally {
      setIsCreating(false);
    }
  };

  const isSelected = (val: any) =>
    valueArray.some((v: any) => String(v) === String(val));

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && <label className="text-sm font-medium">{label}</label>}

      <div
        className={cn(
          "relative ",
          (isLoading || disabled) && "hover:cursor-not-allowed!",
        )}
      >
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              ref={triggerRef}
              variant="outline"
              style={{ height: `${selectHeight}px` }}
              className={cn(
                "CustomInput! w-full justify-between rounded-xl pr-8",
                valueArray.length === 0 && "text-muted-foreground",
                error && "border-red-500! ring-red-500/50!",
              )}
              disabled={disabled || isLoading}
              onMouseEnter={() => setIsTriggerHovered(true)}
              onMouseLeave={() => setIsTriggerHovered(false)}
            >
              <span className="flex items-center gap-2 min-w-0 overflow-hidden mr-2">
                {prefixIcon && (
                  <span className="shrink-0 text-muted-foreground">
                    {prefixIcon}
                  </span>
                )}
                {valueArray.length > 0 ? (
                  <span className="flex items-center gap-1 min-w-0 overflow-hidden">
                    {valueArray.slice(0, 3).map((val: any, i: number) => (
                      <span key={i} className="truncate max-w-full pr-4">
                        {options.find((o) => String(o.value) === String(val))
                          ?.label ?? val}
                        {i < valueArray.length - 1 && ","}
                      </span>
                    ))}
                    {valueArray.length > 3 && (
                      <span className="text-muted-foreground">
                        +{valueArray.length - 3} more
                      </span>
                    )}
                  </span>
                ) : (
                  <span>{isLoading ? loadingText : placeholder}</span>
                )}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {showClearButton &&
                valueArray.length > 0 &&
                isTriggerHovered ? (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(multiple ? [] : null);
                    }}
                    className="p-1   text-muted-foreground hover:text-foreground transition-colors"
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
                ) : (
                  <ChevronsUpDown className="h-4 w-4 opacity-50" />
                )}
              </div>
            </Button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            className="p-0"
            style={{ width: popoverWidth }}
          >
            <Command shouldFilter={false}>
              {searchEnabled && (
                <CommandInput
                  placeholder="Search..."
                  value={searchValue}
                  onValueChange={setSearchValue}
                />
              )}

              <CommandList style={{ maxHeight }}>
                {isLoading ? (
                  <CommandEmpty>{loadingText}</CommandEmpty>
                ) : (
                  <>
                    {filteredOptions.length === 0 && (
                      <CommandEmpty>No option found.</CommandEmpty>
                    )}

                    <CommandGroup>
                      {filteredOptions.map((item, index) => (
                        <CommandItem
                          key={`${item.value}-${index}`}
                          value={`${String(item.value)}-${item.label}-${index}`}
                          onSelect={() => {
                            if (multiple) {
                              const exists = isSelected(item.value);
                              onChange(
                                exists
                                  ? valueArray.filter(
                                      (v: any) => v !== item.value,
                                    )
                                  : [...valueArray, item.value],
                                item,
                              );
                            } else {
                              onChange(item.value, item);
                              setOpen(false);
                            }
                          }}
                        >
                          {/* <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              isSelected(item.value)
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          /> */}
                          {item.label}
                        </CommandItem>
                      ))}

                      {allowCreate && searchValue && !exactMatchExists && (
                        <CommandItem
                          value={`create-${searchValue}`}
                          onSelect={handleCreate}
                          disabled={isCreating}
                          className="text-primary"
                        >
                          <PlusCircle className="mr-2 h-4 w-4" />
                          {isCreating ? "Adding…" : `Add "${searchValue}"`}
                        </CommandItem>
                      )}
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default CustomDropDown;
