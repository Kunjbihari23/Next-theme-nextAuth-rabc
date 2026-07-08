import React from "react";
import MainLayout from "@/components/layout/main-layout";

const layout = ({ children }: { children: React.ReactNode }) => {
  return <MainLayout>{children}</MainLayout>;
};

export default layout;
