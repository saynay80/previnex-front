import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const CountriesPage = React.lazy(() => import("@/modules/countries/CountriesPage"));
const AddressPage = React.lazy(() => import("@/modules/address/AddressPage"));
const StatesPage = React.lazy(() => import("@/modules/states/StatesPage"));

export const buildGeoOriginCatalogRoutes = (t) => ({
  menuName: t("origin_catalog"),
  menuIcon: "bi bi-geo-alt-fill",
  subMenu: [
    {
      path: "/countries",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CountriesPage,
      menuName: t("countries"),
      menuIcon: "bi bi-globe-americas"
    },
    {
      path: "/states",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: StatesPage,
      menuName: t("states"),
      menuIcon: "bi bi-geo"
    },
    {
      path: "/address",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: AddressPage,
      menuName: t("address"),
      menuIcon: "bi bi-geo-alt-fill"
    }
  ]
});
