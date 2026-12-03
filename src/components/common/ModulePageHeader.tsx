import { cn } from "@/lib/utils";
import type { ModulePageHeaderProps } from "./type";

export function ModulePageHeader({
  title,
  subtitle,
  icon,
  actions,
  className,
}: ModulePageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 md:flex-row md:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:h-5 [&_svg]:w-5"
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h1 className="module-page-title">{title}</h1>
          {subtitle ? (
            <p className="module-page-subtitle">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
