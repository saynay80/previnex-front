import React from "react";
import MainLayout from "@/layouts/MainLayout";

const PanelLayout = ({ children }) => {
  return <MainLayout hideBreadcrumb={true}>{children}</MainLayout>;
};

export default PanelLayout;
