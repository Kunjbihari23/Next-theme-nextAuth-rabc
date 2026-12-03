import { appConfig } from "@/config/app";
import { cn } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

interface AppLogoProps {
  className?: string;
  /** Show the app name next to the mark. */
  withName?: boolean;
}

/** The one place the brand mark lives. Swap the icon for your logo. */
export function AppLogo({ className, withName = false }: AppLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <ShieldCheck className="size-4.5" aria-hidden />
      </span>
      {withName && (
        <span className="grid leading-tight">
          <span className="truncate text-sm font-semibold">
            {appConfig.name}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {appConfig.tagline}
          </span>
        </span>
      )}
    </span>
  );
}
