import React, { useEffect, useState } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/apiService";
import ContentLoader from "@/components/loaders/ContentLoader";
import SweetAlert from "@/components/sweet/SweetAlert";
import routes from "@/routes/Routes";

const LS_PANEL_NAV = "panel_nav_v1";

const safeParse = (v, fallback) => {
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

const getOubIdFromLS = () => {
  const nav = safeParse(localStorage.getItem(LS_PANEL_NAV) || "null", null);
  const v = nav?.selection?.organization_business_unit_branch ?? null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const findCurrentRoute = (pathname) => {
  const searchRoute = (routesArray) => {
    for (const route of routesArray) {
      if (route.path === pathname) return route;
      if (route.subMenu) {
        const sub = searchRoute(route.subMenu);
        if (sub) return sub;
      }
    }
    return null;
  };
  return searchRoute(routes);
};

export const RequireAuth = ({ children }) => {
  const {
    user,
    loading,
    setSectionPermissions,
    setLoadingPermissions,
    handleUnauthenticated,
  } = useAuth();

  const location = useLocation();
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    const currentRoute = findCurrentRoute(location.pathname);
    const isPublic = currentRoute?.validatePermission === false;

    if (isPublic) {
      setAuthorized(true);
      setLoadingPermissions(false);
      return;
    }

    const checkPermission = async () => {
      if (!user && !localStorage.getItem("token")) {
        handleUnauthenticated();
        setAuthorized(false);
        return;
      }

      const oubId = getOubIdFromLS();

      setLoadingPermissions(true);
      try {
        const payload = {
          user_id: user?.id,
          role_id: user?.role_id,
          route_name: location.pathname.replace("/", ""),
        };

        if (oubId) {
          payload.organization_business_unit_branch_id = oubId;
        }

        const response = await apiService.post("/check-permission", payload);

        if (response?.expired || response?.code === 401) {
          handleUnauthenticated();
          return;
        }

        if (response?.status) {
          setAuthorized(true);

          const normalizeFlag = (v) => {
            if (typeof v === "boolean") return v;
            if (typeof v === "number") return v === 1;
            if (typeof v === "string") {
              const val = v.trim().toLowerCase();
              if (val === "1" || val === "true") return true;
              if (val === "0" || val === "false") return false;
            }
            return false;
          };

          const normalizePermissions = (sections) =>
            (Array.isArray(sections) ? sections : []).map((s) => ({
              ...s,
              permissions: Object.fromEntries(
                Object.entries(s?.permissions || {}).map(([k, v]) => [
                  k,
                  normalizeFlag(v),
                ])
              ),
            }));

          setSectionPermissions(normalizePermissions(response?.data?.sections));
        } else if (response?.message === "RouteNotFoundException") {
          showServerErrorAlert();
        } else {
          setAuthorized(false);
        }
      } catch {
        handleUnauthenticated();
      } finally {
        setLoadingPermissions(false);
      }
    };

    checkPermission();
  }, [user?.id, user?.role_id, location.pathname]);

  const showServerErrorAlert = () => {
    handleUnauthenticated();
    SweetAlert("error", {
      title: "¡Perdimos la sesión!",
      text: "Inicia sesión para continuar",
    });
  };

  if (loading || authorized === null) return <ContentLoader />;

  return user || authorized ? children : <Navigate to="/login" replace />;
};
