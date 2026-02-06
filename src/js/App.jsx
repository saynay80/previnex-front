import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { LoadingProvider } from "@/contexts/LoadingContext";
import { RequireAuth } from "@/contexts/RequireAuth";
import { ResponsiveLayout } from "@/layouts/ResponsiveLayout";
import { ModalProvider } from "@/contexts/ModalContext";
import routes from "@/routes/Routes";
import Login from "@/modules/auth/Login";
import NotFount from "@/modules/not_fount/NotFount";
import InactivityGuard from "@/components/InactivityGuard/InactivityGuard";
import SessionRevocationPoller from "@/guards/SessionRevocationPoller";

import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../assets/css/root.css";
import "../assets/css/login.css";
import "../assets/css/SpinnerCrud.css"

const renderRoute = (route, key) => {
  if (route.subMenu?.length) {
    return route.subMenu.flatMap((child, idx) =>
      renderRoute(child, `${key}-${idx}`)
    );
  }

  if (!route.path || (!route.layout && !route.component)) return null;

  const Layout = route.layout;
  const TableLayout = route.tableLayout;
  const Component = route.component;

  return (
    <Route
      key={key}
      path={route.path}
      element={
        <RequireAuth>
          {Layout
            ? React.createElement(
                Layout,
                {},
                TableLayout && Component
                  ? React.createElement(
                      TableLayout,
                      {},
                      React.createElement(Component)
                    )
                  : Component
                  ? React.createElement(Component)
                  : null
              )
            : Component
            ? React.createElement(Component)
            : null}
        </RequireAuth>
      }
    />
  );
};

const AppRoutes = () => (
  <AuthProvider>
    <NotificationProvider>
      <LoadingProvider>
        <>
          <SessionRevocationPoller />
          <InactivityGuard />
          <div className="custom-background"></div>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/404" element={<NotFount />} />
            {routes.flatMap((route, idx) => renderRoute(route, `route-${idx}`))}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </>
      </LoadingProvider>
    </NotificationProvider>
  </AuthProvider>
);

const App = () => (
  <Router>
    <ModalProvider>
      <ResponsiveLayout>
        <AppRoutes />
      </ResponsiveLayout>
    </ModalProvider>
  </Router>
);

const container = document.getElementById("app");
const root = createRoot(container);
root.render(<App />);
