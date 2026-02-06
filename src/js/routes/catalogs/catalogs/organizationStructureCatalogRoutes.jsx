import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const OrganizationsPage = React.lazy(() => import("@/modules/organization/OrganizationsPage"));
const BranchPage = React.lazy(() => import("@/modules/branches/BranchPage"));
const BusinessUnitsPage = React.lazy(() => import("@/modules/business_units/BusinessUnitsPage"));

export const buildOrganizationStructureCatalogRoutes = (t) => ({
  menuName: t("general_catalog"),
  menuIcon: "bi bi-diagram-3-fill",
  subMenu: [
    {
      path: "/organizations",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: OrganizationsPage,
      menuName: t("organizations"),
      menuIcon: "bi bi-building",
    },
    {
      path: "/branches",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: BranchPage,
      menuName: t("branches"),
      menuIcon: "bi bi-building-fill-add",
    },
    {
      path: "/business-units",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: BusinessUnitsPage,
      menuName: t("business_units"),
      menuIcon: "bi bi-diagram-3",
    },
  ],
});
