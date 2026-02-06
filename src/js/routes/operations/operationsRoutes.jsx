import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const MFilesPage = React.lazy(() => import("@/modules/mfiles/MFilesPage"));
const InventoryPage = React.lazy(() => import("@/modules/inventory/InventoryPage"));
const ManifestationValuePage = React.lazy(() => import("@/modules/manifestation_value/ManifestationValuePage"));
const MaritimeOperationsPage = React.lazy(() => import("@/modules/maritime-operations/MaritimeOperationsPage"));
const MaritimeManifestPage = React.lazy(() => import("@/modules/maritime-operations/manifest/MaritimeManifestPage"));
const FileExplorer = React.lazy(() => import("@/modules/folders/FileExplorer"));

export const order = 30;

export const buildRoutes = (t) => ({
  menuName: t("operations"),
  menuIcon: "bi bi-box-seam",
  subMenu: [
    {
      path: "/m-files",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: MFilesPage,
      menuName: t("air_operations"),
      menuIcon: "bi bi-cloud-upload",
    },
    {
      path: "/inventory",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: InventoryPage,
      menuName: t("inventory"),
      menuIcon: "bi bi-archive",
      hiddenFromMenu: true,
    },
    {
      path: "/value_manifestation",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: ManifestationValuePage,
      menuName: t("value_manifestation"),
      menuIcon: "bi bi-cash-coin",
      hiddenFromMenu: true,
    },
    {
      path: "/maritime-operations",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: MaritimeOperationsPage,
      menuName: t("maritime_operations"),
      menuIcon: "bi bi-tsunami",
    },
    {
      path: "/maritime-operations-manifest",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: MaritimeManifestPage,
      menuName: t("maritime_operations"),
      menuIcon: "bi bi-tsunami",
      hiddenFromMenu: true,
    },
    {
      path: "/file-explorer",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: FileExplorer,
      menuName: t("file_explorer"),
      menuIcon: "bi bi-archive",
    },
    
  ],
});

export default buildRoutes;
