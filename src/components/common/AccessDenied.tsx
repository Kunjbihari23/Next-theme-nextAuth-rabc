import { useTranslations } from "next-intl";

const AccessDenied = () => {
  const tCommon = useTranslations("Common");

  return (
    <div className="flex h-[50vh] items-center justify-center p-6 text-center">
      <div>
        <h2 className="text-xl font-bold">{tCommon("accessDenied")}</h2>
        <p className="text-muted-foreground">{tCommon("noPermissionModule")}</p>
      </div>
    </div>
  );
};

export default AccessDenied;
