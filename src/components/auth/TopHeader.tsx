import { cn } from "@/lib/utils";
// Branding removed: no logo image used here

type TopHeaderProps = {
  className?: string;
  title?: string;
  subtitle?: string;
};

const TopHeader = ({
  className,
  title = "Admin Panel",
  subtitle = "Licence Management",
}: TopHeaderProps) => {
  return (
    <div className="text-center">
      <p
        className={cn(
          "font-bold text-2xl text-primary leading-tight",
          className,
        )}
      >
        {title}
      </p>
      {subtitle ? (
        <p className="text-sm font-medium text-muted-foreground">{subtitle}</p>
      ) : null}
    </div>
  );
};

export default TopHeader;
