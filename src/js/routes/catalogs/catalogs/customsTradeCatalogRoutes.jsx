import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const CustomsAgentsPage = React.lazy(() => import("@/modules/customs_agents/CustomsAgentsPage"));
const CustomsOfficesPage = React.lazy(() => import("@/modules/customs_office/CustomsOfficesPage"));
const CustomsEntryKeyPage = React.lazy(() => import("@/modules/customs_entry_key/CustomsEntryKeyPage"));
const TrafficTypesPage = React.lazy(() => import("@/modules/traffic_types/TrafficTypesPage"));
const ImportExportPage = React.lazy(() => import("@/modules/import_export/ImportExportPage"));
const TypeOperationsPage = React.lazy(() => import("@/modules/type_operation/TypeOperationsPage"));
const IncotermsPage = React.lazy(() => import("@/modules/incoterms/IncotermsPage"));
const IncotermCatalogPage = React.lazy(() => import("@/modules/incoterm_catalog/IncotermCatalogPage"));
const TypeOfPersonPage = React.lazy(() => import("@/modules/typeofperson/TypeOfPersonPage"));
const OperationStatusPage = React.lazy(() => import("@/modules/operationstatus/OperationStatusPage"));

export const buildCustomsTradeCatalogRoutes = (t) => ({
  menuName: t("customs_and_trade"),
  menuIcon: "bi bi-box-seam",
  subMenu: [
    {
      path: "/customs-agents",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CustomsAgentsPage,
      menuName: t("customs_agents"),
      menuIcon: "bi bi-person-badge-fill"
    },
    {
      path: "/customs-offices",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CustomsOfficesPage,
      menuName: t("customs-office"),
      menuIcon: "bi bi-luggage-fill"
    },
    {
      path: "/customs-entry-key",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CustomsEntryKeyPage,
      menuName: t("customs_entry_key"),
      menuIcon: "bi bi-key"
    },
    {
      path: "/traffic-types",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: TrafficTypesPage,
      menuName: t("traffic-types"),
      menuIcon: "bi bi-signpost-2-fill"
    },
    {
      path: "/import-export",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: ImportExportPage,
      menuName: t("import_export"),
      menuIcon: "bi bi-arrow-left-right"
    },
    {
      path: "/type-operations",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: TypeOperationsPage,
      menuName: t("type-operations"),
      menuIcon: "bi bi-diagram-3"
    },
    {
      path: "/incoterms",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: IncotermsPage,
      menuName: t("incoterms"),
      menuIcon: "bi bi-box-seam"
    },
    {
      path: "/incoterms-catalog",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: IncotermCatalogPage,
      menuName: t("incoterms"),
      menuIcon: "bi bi-archive"
    },
    {
      path: "/type_of_person",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: TypeOfPersonPage,
      menuName: t("type_of_person"),
      menuIcon: "bi bi-person-badge"
    },
    {
      path: "/operation_status",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: OperationStatusPage,
      menuName: t("operation_status"),
      menuIcon: "bi bi-activity"
    }
  ]
});
