import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import routes from "@/routes/Routes";

const walkFind = (pathname, list) => {
  for (const r of list || []) {
    if (r?.path === pathname) return r;
    const found = walkFind(pathname, r?.subMenu || []);
    if (found) return found;
  }
  return null;
};

export const useModuleHeader = () => {
  const location = useLocation();

  return useMemo(() => {
    const current = walkFind(location.pathname, routes);
    const title = current?.menuName || current?.name || "Dashboard";
    const icon = current?.menuIcon || current?.icon || "bi bi-grid";
    return { title, icon };
  }, [location.pathname]);
};
