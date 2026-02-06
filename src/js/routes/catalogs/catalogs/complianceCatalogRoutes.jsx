import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const Norms554Page = React.lazy(() => import("@/modules/norms554/Norms554Page"));
const RequiredDocumentsPage = React.lazy(() => import("@/modules/required_documents/RequiredDocumentsPage"));
const _69bPage = React.lazy(() => import("@/modules/69b/_69bPage"));
const Taxpayer69bStatusPage = React.lazy(() => import("@/modules/taxpayer_69b_status/TaxPayer69bStatusPage"));
const AuditTypesPage = React.lazy(() => import("@/modules/audit_types/AuditTypesPage"));

export const buildComplianceCatalogRoutes = (t) => ({
  menuName: t("compliance_and_controls"),
  menuIcon: "bi bi-shield-check",
  subMenu: [
    {
      path: "/norms_554",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: Norms554Page,
      menuName: t("norms"),
      menuIcon: "bi bi-card-checklist"
    },
    {
      path: "/required_documents",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: RequiredDocumentsPage,
      menuName: t("required_documents"),
      menuIcon: "bi bi-file-earmark-text"
    },
    {
      path: "/69b",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: _69bPage,
      menuName: t("69b"),
      menuIcon: "bi bi-file-earmark-spreadsheet"
    },
    {
      path: "/taxpayer-69b-statuses",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: Taxpayer69bStatusPage,
      menuName: t("taxpayer_69b_statuses"),
      menuIcon: "bi bi-stars"
    },
    {
      path: "/audit-types",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: AuditTypesPage,
      menuName: t("audit_types"),
      menuIcon: "bi bi-clipboard-check"
    }
  ]
});
