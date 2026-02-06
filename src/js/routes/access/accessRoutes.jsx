import React from "react";

import MainLayout from "@/layouts/MainLayout";
import TableLayout from "@/layouts/table/TableLayout";

const UsersPage = React.lazy(() => import("@/modules/users/UsersPage"));
const RolesPage = React.lazy(() => import("@/modules/roles/RolesPage"));
const ProfilePage = React.lazy(() => import("@/modules/profile/ProfilePage"));
const LanguagesPage = React.lazy(() => import("@/modules/languages/LanguagesPage"));
const Dashboard = React.lazy(() => import("@/modules/dashboard/Dashboard"));
const RoutesSectionsPermissionPage = React.lazy(() => import("@/modules/access/AccessRoutesPage"));
const DomainsPage = React.lazy(() => import("@/modules/domains/DomainsPage"));
const UserSessionPage = React.lazy(() => import("@/modules/user_session/UserSessionPage"));
const ExamplesPage = React.lazy(() => import("@/modules/example/ExamplePage"));

export const order = 40;

export const buildRoutes = (t) => ({
  menuName: t("access"),
  menuIcon: "bi bi-fingerprint",
  subMenu: [
    {
      menuName: t("users_and_profiles"),
      menuIcon: "bi bi-people",
      subMenu: [
        {
          path: "/users",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: UsersPage,
          menuName: t("users"),
          menuIcon: "bi bi-person-fill"
        },
        {
          path: "/users-profile",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: ProfilePage,
          menuName: t("profile"),
          menuIcon: "bi bi-person-gear",
          hiddenFromMenu: true,
        },
        {
          path: "/user_session",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: UserSessionPage,
          menuName: t("user_session"),
          menuIcon: "bi bi-person-fill-gear"
        }
      ]
    },
    {
      menuName: t("permissions_and_roles"),
      menuIcon: "bi bi-shield-shaded",
      subMenu: [
        {
          path: "/routes",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: RoutesSectionsPermissionPage,
          menuName: t("routes_permissions_tabs_title"),
          menuIcon: "bi bi-shield-lock",
          requiresAuth: true,
          validatePermission: true
        },
        {
          path: "/roles",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: RolesPage,
          menuName: t("roles"),
          menuIcon: "bi bi-person-badge"
        }
      ]
    },
    {
      menuName: t("general_catalog"),
      menuIcon: "bi bi-gear",
      subMenu: [
        {
          path: "/languages",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: LanguagesPage,
          menuName: t("languages"),
          menuIcon: "bi bi-translate"
        },
        {
          path: "/domains",
          layout: MainLayout,
          tableLayout: TableLayout,
          component: DomainsPage,
          menuName: t("domains"),
          menuIcon: "bi bi-globe"
        },
        {
          menuName: t("development"),
          menuIcon: "bi bi-code-slash",
          subMenu: [
            {
              path: "/examples",
              layout: MainLayout,
              tableLayout: TableLayout,
              component: ExamplesPage,
              menuName: t("examples"),
              menuIcon: "bi bi-file-code-fill"
            }
          ]
        }
      ]
    },
    {
      path: "/dashboard",
      layout: MainLayout,
      tableLayout: TableLayout,
      component: Dashboard,
      menuName: t("dashboard"),
      menuIcon: "bi bi-bar-chart-line-fill",
      hiddenFromMenu: true
    }
  ]
});

export default buildRoutes;
