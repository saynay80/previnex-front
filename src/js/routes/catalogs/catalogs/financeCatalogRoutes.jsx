import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const CurrencyPage = React.lazy(() => import("@/modules/currency/CurrencyPage"));
const PaymentMethodsPage = React.lazy(() => import("@/modules/payment_methods/PaymentMethodsPage"));
const ValuationMethodsPage = React.lazy(() => import("@/modules/valuation_methods/ValuationMethodsPage"));
const IncrementalsPage = React.lazy(() => import("@/modules/incrementals/IncrementalsPage"));
const DecrementablesPage = React.lazy(() => import("@/modules/decrementables/DecrementablesPage"));
const FigureTypesPage = React.lazy(() => import("@/modules/figure_types/FigureTypesPage"));
const FoldersPage = React.lazy(() => import('@/modules/folders/FoldersPage'));

export const buildFinanceCatalogRoutes = (t) => ({
  menuName: t("financial_and_valuation"),
  menuIcon: "bi bi-cash-coin",
  subMenu: [
    {
      path: "/currencies",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: CurrencyPage,
      menuName: t("currency"),
      menuIcon: "bi bi-cash-coin"
    },
    {
      path: "/payment-methods",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: PaymentMethodsPage,
      menuName: t("payment_methods"),
      menuIcon: "bi bi-credit-card"
    },
    {
      path: "/valuation-methods",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: ValuationMethodsPage,
      menuName: t("valuation_methods"),
      menuIcon: "bi bi-check2-circle"
    },
    {
      path: "/incrementals",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: IncrementalsPage,
      menuName: t("incrementals"),
      menuIcon: "bi bi-arrow-up-circle-fill"
    },
    {
      path: "/decrementables",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: DecrementablesPage,
      menuName: t("decrementables"),
      menuIcon: "bi bi-arrow-down-circle-fill"
    },
    {
      path: "/figure-types",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: FigureTypesPage,
      menuName: t("figure_types"),
      menuIcon: "bi bi-file-person-fill"
    },
    {
      path: "/folders",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: FoldersPage,
      menuName: t("folders"),
      menuIcon: "bi bi-folder-fill"
    }
  ]
});
