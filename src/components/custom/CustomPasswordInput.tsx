"use client";

import CustomInput from "@/components/custom/CustomInput";
import type { CustomInputProps } from "@/components/custom/types";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { FieldValues } from "react-hook-form";

/** CustomInput with a lock icon and a show/hide toggle. */
export default function CustomPasswordInput<T extends FieldValues>(
  props: Omit<CustomInputProps<T>, "type" | "extraItem" | "extraItemClick">,
) {
  const t = useTranslations("Common");
  const [visible, setVisible] = useState(false);
  return (
    <CustomInput
      icon={<Lock className="size-4" />}
      {...props}
      type={visible ? "text" : "password"}
      extraItem={
        visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />
      }
      extraItemLabel={visible ? t("hidePassword") : t("showPassword")}
      extraItemClick={() => setVisible((v) => !v)}
    />
  );
}
