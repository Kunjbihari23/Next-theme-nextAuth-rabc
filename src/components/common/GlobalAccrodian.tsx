import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";
import { GlobalAccordionProps } from "@/components/custom/types";
const GlobalAccordian = ({
  items = [],
  type = "single",
  defaultValue,
  value,
  onValueChange,
  className,
  layout = "stack",
  collapsible = true,
  itemClassName,
  triggerClassName,
  actionClassName,
  contentClassName,
}: GlobalAccordionProps) => {
  if (!items || items.length === 0) return null;

  const isControlled = value !== undefined;

  const accordionProps =
    type === "single"
      ? {
          type: "single" as const,
          collapsible,
          ...(isControlled
            ? {
                value: value as string,
                onValueChange: onValueChange as (v: string) => void,
              }
            : { defaultValue: defaultValue as string }),
        }
      : {
          type: "multiple" as const,
          ...(isControlled
            ? {
                value: value as string[],
                onValueChange: onValueChange as (v: string[]) => void,
              }
            : { defaultValue: defaultValue as string[] }),
        };

  return (
    <AccordionPrimitive.Root
      {...accordionProps}
      className={cn(
        "w-full",
        layout === "grid"
          ? "grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
          : "space-y-3",
        className,
      )}
    >
      {items.map((item, index) => {
        const itemValue =
          item.value != null && String(item.value).trim() !== ""
            ? String(item.value)
            : `accordion-item-${index}`;

        return (
          <AccordionPrimitive.Item
            key={itemValue}
            id={item.id}
            value={itemValue}
            disabled={item.disabled}
            className={cn(
              "group border rounded-xl px-4 backdrop-blur-sm transition-all duration-300 overflow-hidden",
              layout === "grid" && "h-full",
              // Default background and border if not overridden
              !itemClassName?.includes("bg-") &&
                !item.className?.includes("bg-") &&
                "bg-card/50 data-[state=open]:bg-card shadow-sm hover:shadow-md data-[state=open]:shadow-lg",
              !itemClassName?.includes("border-") &&
                !item.className?.includes("border-") &&
                "border-border/60 data-[state=open]:border-primary/20",
              item.disabled && "opacity-50 cursor-not-allowed",
              itemClassName,
              item.className,
            )}
          >
            <AccordionPrimitive.Header
              className={cn(
                "flex w-full items-center gap-2 py-4 group-data-[state=open]:pb-2",
                layout === "grid" && "py-3.5",
              )}
            >
              <AccordionPrimitive.Trigger
                className={cn(
                  "flex min-w-0 flex-1 items-center justify-between gap-3 text-left text-base font-semibold hover:no-underline hover:text-primary transition-all duration-300 focus:outline-none focus:ring-0",
                  triggerClassName,
                  item.triggerClassName,
                )}
              >
                <span className="min-w-0 flex-1">{item.trigger}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </AccordionPrimitive.Trigger>
              {item.action ? (
                <div
                  className={cn(
                    "shrink-0",
                    actionClassName,
                    item.actionClassName,
                  )}
                >
                  {item.action}
                </div>
              ) : null}
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content
              className={cn(
                "text-sm text-muted-foreground leading-relaxed pb-5 pt-0 animate-in fade-in-0 slide-in-from-top-2 duration-300",
                contentClassName,
                item.contentClassName,
              )}
            >
              <div className="pt-2 border-t border-border/40">
                {item.content}
              </div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        );
      })}
    </AccordionPrimitive.Root>
  );
};

export default GlobalAccordian;
