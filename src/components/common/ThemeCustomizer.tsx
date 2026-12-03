"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  COLOR_OPTIONS,
  DEFAULT_THEME_MODE,
  RADIUS_OPTIONS,
  SCALE_OPTIONS,
  SURFACE_OPTIONS,
} from "@/lib/theme-settings";
import { cn } from "@/lib/utils";
import { useThemeSettingsStore } from "@/store/useThemeSettingsStore";
import {
  Check,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

const MODE_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

interface ThemeCustomizerProps {
  className?: string;
  /** Outline button with text instead of the header icon button. */
  withLabel?: boolean;
}

/**
 * Header button + side panel that changes the look of the whole panel:
 * mode, brand colour, corner radius and UI scale. Saved per browser.
 */
export function ThemeCustomizer({
  className,
  withLabel,
}: ThemeCustomizerProps) {
  const t = useTranslations("Header");
  const { theme, setTheme, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const radius = useThemeSettingsStore((s) => s.radius);
  const color = useThemeSettingsStore((s) => s.color);
  const scale = useThemeSettingsStore((s) => s.scale);
  const aura = useThemeSettingsStore((s) => s.aura);
  const surface = useThemeSettingsStore((s) => s.surface);
  const update = useThemeSettingsStore((s) => s.update);
  const reset = useThemeSettingsStore((s) => s.reset);

  return (
    <Sheet>
      <SheetTrigger asChild>
        {withLabel ? (
          <Button variant="outline" className={className}>
            <Palette />
            {t("customize")}
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("customize")}
            className={className}
          >
            <Palette className="size-5" />
          </Button>
        )}
      </SheetTrigger>

      <SheetContent className="w-full gap-0 sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle>Customize</SheetTitle>
          <SheetDescription>
            Applies to the whole panel. Saved in this browser.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          <Section label="Mode">
            {MODE_OPTIONS.map(({ value, label, icon: Icon }) => (
              <Option
                key={value}
                selected={theme === value}
                onSelect={() => setTheme(value)}
              >
                <Icon className="size-4" />
                {label}
              </Option>
            ))}
          </Section>

          <Section label="Colour">
            {COLOR_OPTIONS.map(({ value, label, light, dark }) => {
              const [brand, second] = isDark ? dark : light;
              return (
                <Option
                  key={value}
                  selected={color === value}
                  onSelect={() => update({ color: value })}
                >
                  {/* Palette preview: brand + second colour */}
                  <span
                    aria-hidden
                    className="size-4 shrink-0 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${brand} 50%, ${second} 50%)`,
                    }}
                  />
                  {label}
                </Option>
              );
            })}
          </Section>

          <Section label="Style">
            {SURFACE_OPTIONS.map(({ value, label }) => (
              <Option
                key={value}
                selected={surface === value}
                onSelect={() => update({ surface: value })}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 rounded-[5px]",
                    value === "glow" &&
                      "bg-primary shadow-[0_0_8px_var(--brand)]",
                    value === "soft" && "bg-muted shadow-sm",
                    value === "flat" && "border-2 border-current",
                  )}
                />
                {label}
              </Option>
            ))}
          </Section>

          <Section label="Radius">
            {RADIUS_OPTIONS.map((value) => (
              <Option
                key={value}
                selected={radius === value}
                onSelect={() => update({ radius: value })}
              >
                <span
                  aria-hidden
                  className="size-4 shrink-0 border-t-2 border-l-2 border-current"
                  style={{ borderTopLeftRadius: `${value}rem` }}
                />
                {value}
              </Option>
            ))}
          </Section>

          <Section label="Scale">
            {SCALE_OPTIONS.map(({ value, label }) => (
              <Option
                key={value}
                selected={scale === value}
                onSelect={() => update({ scale: value })}
              >
                {label}
              </Option>
            ))}
          </Section>

          <div className="flex items-center justify-between gap-4">
            <Label
              htmlFor="theme-aura"
              className="flex-col items-start gap-0.5"
            >
              <span>Background glow</span>
              <span className="text-xs font-normal text-muted-foreground">
                Soft brand colour behind the panel
              </span>
            </Label>
            <Switch
              id="theme-aura"
              checked={aura}
              onCheckedChange={(checked) => update({ aura: checked })}
            />
          </div>
        </div>

        <SheetFooter className="border-t">
          <Button
            variant="outline"
            onClick={() => {
              reset();
              setTheme(DEFAULT_THEME_MODE);
            }}
          >
            <RotateCcw />
            Reset to default
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="grid grid-cols-3 gap-2">{children}</div>
    </div>
  );
}

function Option({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "relative flex h-9 items-center justify-center gap-2 rounded-md border px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        selected
          ? "border-primary bg-primary/5 text-foreground"
          : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {children}
      {selected && (
        <Check
          aria-hidden
          className="absolute -top-1.5 -right-1.5 size-4 rounded-full bg-primary p-0.5 text-primary-foreground"
        />
      )}
    </button>
  );
}
