import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import routes from "@/routes/Routes";

const ModuleTitleContext = createContext(null);

const findCurrentRoute = (pathname, list) => {
  for (const route of list || []) {
    if (route?.path === pathname) return route;
    const found = findCurrentRoute(pathname, route?.subMenu || []);
    if (found) return found;
  }
  return null;
};

export const ModuleTitleProvider = ({ children }) => {
  const location = useLocation();

  const [title, setTitle] = useState("Dashboard");
  const [icon, setIcon] = useState("bi bi-grid");

  const [crumbs, setCrumbsState] = useState([]);
  const [actions, setActionsState] = useState([]);

  useEffect(() => {
    const currentRoute = findCurrentRoute(location.pathname, routes);
    if (currentRoute) {
      setTitle(currentRoute.menuName || currentRoute.name || "Dashboard");
      setIcon(currentRoute.menuIcon || "bi bi-grid");
    }
    setCrumbsState([]);
    setActionsState([]);
  }, [location.pathname]);

  const setCrumbs = (list) => setCrumbsState(Array.isArray(list) ? list : []);
  const clearCrumbs = () => setCrumbsState([]);
  const pushCrumb = (crumb) => setCrumbsState((prev) => [...prev, crumb].filter(Boolean));

  const setActions = (list) => setActionsState(Array.isArray(list) ? list : []);
  const clearActions = () => setActionsState([]);

  const value = useMemo(
    () => ({
      title,
      setTitle,
      icon,
      setIcon,
      crumbs,
      setCrumbs,
      pushCrumb,
      clearCrumbs,
      actions,
      setActions,
      clearActions,
    }),
    [title, icon, crumbs, actions]
  );

  return <ModuleTitleContext.Provider value={value}>{children}</ModuleTitleContext.Provider>;
};

export const useModuleTitle = () => {
  const ctx = useContext(ModuleTitleContext);
  if (!ctx) throw new Error("useModuleTitle must be used within ModuleTitleProvider");
  return ctx;
};
