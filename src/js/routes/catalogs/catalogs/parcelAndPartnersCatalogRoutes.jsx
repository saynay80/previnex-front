import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const TransportLinesPage = React.lazy(() => import("@/modules/transport_lines/TransportLinesPage"));
const CustomersPage = React.lazy(() => import("@/modules/customers/CustomersPage"));
const SuppliersPage = React.lazy(() => import("@/modules/suppliers/SuppliersPage"));
const Consignee558Page = React.lazy(() => import("@/modules/consignee_558/Consignee558Page"));
const PartsPage = React.lazy(() => import("@/modules/parts/PartsPage"));
const Trackings558Page = React.lazy(() => import("@/modules/trackings_558/Trackings558Page"));


export const buildParcelAndPartnersCatalogRoutes = (t) => ({
  menuName: t("logistics_and_parcel"),
  menuIcon: "bi bi-truck",
  subMenu: [
    {
      path: "/transport-lines",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: TransportLinesPage,
      menuName: t("transport_lines"),
      menuIcon: "bi bi-truck"
    },
    {
      path: "/customers",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CustomersPage,
      menuName: t("customers"),
      menuIcon: "bi bi-people-fill"
    },
    {
      path: "/suppliers",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: SuppliersPage,
      menuName: t("suppliers"),
      menuIcon: "bi bi-person-badge-fill"
    },
    {
      path: "/consignee_558",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: Consignee558Page,
      menuName: t("consignee_558"),
      menuIcon: "bi bi-globe-americas-fill"
    },
    {
      path: "/trackings-558",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: Trackings558Page,
      menuName: t("Trackings_558"),
      menuIcon: "bi bi-list-check",
    },

    {
      path: "/parts",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: PartsPage,
      menuName: t("parts"),
      menuIcon: "bi bi-puzzle-fill"
    }
  ]
});
