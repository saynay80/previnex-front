import React, { useCallback, useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import routes from "@/routes/Routes";
import { useModuleTitle } from "@/contexts/ModuleTitleContext";

const normalizeRouteItem = (raw) => ({
  ...raw,
  name: raw?.name || raw?.menuName || "Sin Nombre",
  icon: raw?.icon || raw?.menuIcon || "bi bi-file-earmark",
  subMenu: Array.isArray(raw?.subMenu) ? raw.subMenu : [],
});

export const useRoutesMenu = ({ allowedRoutes = [], sourceRoutes = routes } = {}) => {
  const filterMenuItems = useCallback(
    (items) => {
      const process = (list) =>
        (list || [])
          .map((raw) => {
            const item = normalizeRouteItem(raw);
            if (item.hiddenFromMenu) return null;

            const children = Array.isArray(item.subMenu) ? process(item.subMenu) : [];
            const normalizedPath = item.path?.replace(/^\//, "");

            const canShow =
              item.alwaysVisible ||
              item.modalComponent ||
              item.path === "/logout" ||
              (item.path && allowedRoutes.includes(normalizedPath)) ||
              children.length > 0;

            if (!canShow) return null;
            return { ...item, subMenu: children };
          })
          .filter(Boolean);

      return process(items);
    },
    [allowedRoutes]
  );

  const menuItems = useMemo(() => filterMenuItems(sourceRoutes), [filterMenuItems, sourceRoutes]);

  return { menuItems };
};

export const MenuRoutesTopbar = ({ onTriggerAction, menuItems: menuItemsProp }) => {
  const menuItems = menuItemsProp || [];
  const [openMenus, setOpenMenus] = useState({});
  const location = useLocation();
  const navigate = useNavigate();
  const { setTitle, setIcon } = useModuleTitle();

  const isActive = (path) => location.pathname === path;

  const handleStoreParam = (item) => {
    const p = item?.storeParam;
    if (!p?.storageKey || !p?.key) return;
    try {
      localStorage.setItem(p.storageKey, JSON.stringify({ [p.key]: p.value }));
    } catch {}
  };

  const go = (item) => {
    if (item.modalComponent) return onTriggerAction?.(item.modalComponent);
    if (!item.path) return;
    handleStoreParam(item);
    setTitle(item.name);
    setIcon(item.icon);
    navigate(item.path);
  };

  const toggle = (k) => setOpenMenus((prev) => ({ ...prev, [k]: !prev[k] }));

  const renderLevel = (items, parentKey = "root", level = 0) => {
    return (
      <ul className={`sidebarx-submenu expanded`} style={{ margin: 0, padding: 0 }}>
        {items.map((it, idx) => {
          const key = it.path || `${parentKey}-${it.name}-${idx}`;
          const hasChildren = (it.subMenu?.length ?? 0) > 0;
          const active = it.path && isActive(it.path);

          return (
            <li key={key}>
              <div
                className={`sidebarx-subitem ${active ? "active-sub" : ""}`}
                onClick={() => (hasChildren ? toggle(key) : go(it))}
                style={{ cursor: "pointer" }}
              >
                <i className={`bi ${it.icon}`} />
                <span style={{ marginLeft: 8 }}>{it.name}</span>
                {hasChildren && (
                  <i className={`bi ms-auto ${openMenus[key] ? "bi-chevron-up" : "bi-chevron-down"}`} />
                )}
              </div>

              {hasChildren && openMenus[key] && (
                <div style={{ paddingLeft: level >= 1 ? 12 : 0 }}>{renderLevel(it.subMenu, key, level + 1)}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="d-flex align-items-center gap-2">
      {menuItems
        .filter((x) => x.path !== "/logout")
        .map((item, idx) => {
          const key = item.path || `${item.name}-${idx}`;
          const hasChildren = (item.subMenu?.length ?? 0) > 0;
          const active = item.path && isActive(item.path);

          return (
            <div key={key} className="position-relative">
              <button
                type="button"
                className={`btn btn-sm ${active ? "btn-primary" : "btn-outline-primary"} d-flex align-items-center`}
                onClick={() => (hasChildren ? toggle(key) : go(item))}
              >
                <i className={`bi ${item.icon} me-1`} />
                <span className="d-none d-md-inline">{item.name}</span>
                {hasChildren && (
                  <i className={`bi ms-1 ${openMenus[key] ? "bi-chevron-up" : "bi-chevron-down"}`} />
                )}
              </button>

              {hasChildren && openMenus[key] && (
                <div
                  className="dropdown-menu show shadow"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    zIndex: 2000,
                    minWidth: 260,
                  }}
                >
                  {renderLevel(item.subMenu, key, 0)}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
};

export const MenuRoutesSidebar = ({
  onTriggerAction,
  onWidthChange,
  isMobileOrTablet,
  isOpenOnMobile,
  onCloseMobile,
  isToggledExternally,
  menuItems: menuItemsProp,
}) => {
  const menuItems = menuItemsProp || [];
  const [openMenus, setOpenMenus] = useState({});
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { setTitle, setIcon } = useModuleTitle();

  const isMobile = isMobileOrTablet ?? window.innerWidth <= 992;

  const isVisibleDesktop = useMemo(() => {
    if (isMobile) return true;
    if (pinned) return true;
    return !!isToggledExternally;
  }, [isMobile, pinned, isToggledExternally]);

  const isActive = (path) => location.pathname === path;

  const safeOnWidthChange = (val) => {
    if (typeof onWidthChange === "function") onWidthChange(val);
  };

  const handleExpandDesktop = (value) => {
    if (pinned || isMobile) return;
    if (!isVisibleDesktop) return;
    setExpanded(value);
    safeOnWidthChange(value ? 235 : 72);
  };

  const togglePin = () => {
    if (isMobile) return;
    const newPinned = !pinned;
    setPinned(newPinned);
    localStorage.setItem("sidebar_pinned", JSON.stringify(newPinned));
    if (!newPinned) {
      setExpanded(false);
      safeOnWidthChange(isVisibleDesktop ? 72 : 0);
    } else {
      setExpanded(true);
      safeOnWidthChange(235);
    }
  };

  const handleStoreParam = (item) => {
    const p = item?.storeParam;
    if (!p?.storageKey || !p?.key) return;
    try {
      localStorage.setItem(p.storageKey, JSON.stringify({ [p.key]: p.value }));
    } catch {}
  };

  const go = (item) => {
    if (item.modalComponent) return onTriggerAction?.(item.modalComponent);
    if (!item.path) return;

    handleStoreParam(item);
    setTitle(item.name);
    setIcon(item.icon);
    navigate(item.path);

    if (isMobile && typeof onCloseMobile === "function") onCloseMobile();
  };

  const toggleSubMenu = (key) => {
    setOpenMenus((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem("sidebar_openMenus", JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("sidebar_openMenus") || "{}");
      if (saved && typeof saved === "object") setOpenMenus(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (isMobile) {
      setExpanded(true);
      safeOnWidthChange(0);
      return;
    }

    const savedPinned = JSON.parse(localStorage.getItem("sidebar_pinned") || "false");
    if (savedPinned) {
      setPinned(true);
      setExpanded(true);
      safeOnWidthChange(235);
      return;
    }

    setPinned(false);

    if (!isToggledExternally) {
      setExpanded(false);
      safeOnWidthChange(0);
      return;
    }

    setExpanded(true);
    safeOnWidthChange(235);
  }, [isMobile, isToggledExternally]);

  const logoutItem = menuItems.find((x) => x.path === "/logout");

  const renderSubMenu = (items, parentKey = "") => (
    <ul className={`sidebarx-submenu ${expanded ? "expanded" : "collapsed"}`}>
      {items.map((item, idx) => {
        const key = item.path || `${parentKey}-${item.name}-${idx}`;
        const hasChildren = item.subMenu?.length > 0;
        const leafActive = item.path && isActive(item.path);

        return (
          <li key={key}>
            <div
              className={`sidebarx-subitem ${leafActive ? "active-sub" : ""}`}
              onClick={() => (hasChildren ? toggleSubMenu(key) : go(item))}
            >
              <i className={`bi ${item.icon}`} />
              {expanded && item.name}
              {hasChildren && expanded && (
                <i className={`bi ${openMenus[key] ? "bi-chevron-up" : "bi-chevron-down"}`} />
              )}
            </div>

            {hasChildren && openMenus[key] && expanded && renderSubMenu(item.subMenu, key)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className={`sidebarx-wrapper ${expanded ? "expanded" : "collapsed"} ${
        !isMobile && !isVisibleDesktop ? "sidebarx-hidden" : ""
      } ${isMobile && isOpenOnMobile ? "sidebarx-open" : ""}`}
      onMouseEnter={!isMobile && !pinned ? () => handleExpandDesktop(true) : undefined}
      onMouseLeave={!isMobile && !pinned ? () => handleExpandDesktop(false) : undefined}
    >
      <div className={`sidebarx-container ${expanded ? "expanded" : "collapsed"}`} id="sidebar-container">
        {isMobile && (
          <button type="button" className="sidebarx-close-btn" onClick={onCloseMobile}>
            <i className="bi bi-x-lg" />
          </button>
        )}

        <div
          className={`sidebarx-items-scroll ${expanded ? "expanded" : "collapsed"}`}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            overflowY: "auto",
          }}
        >
          {menuItems
            .filter((x) => x.path !== "/logout")
            .map((item, idx) => {
              const key = item.path || `${item.name}-${idx}`;
              const hasChildren = (item.subMenu?.length ?? 0) > 0;
              const active = item.path && isActive(item.path);

              return (
                <div key={key} style={{ width: "100%" }}>
                  <div
                    className={`sidebarx-item ${active ? "active-main" : ""}`}
                    style={{ justifyContent: expanded ? "space-between" : "center" }}
                    onClick={() => (hasChildren ? toggleSubMenu(key) : go(item))}
                  >
                    <div className="sidebarx-label" style={{ justifyContent: expanded ? "flex-start" : "center" }}>
                      <i className={`bi ${item.icon}`} />
                      {expanded && item.name}
                    </div>

                    {hasChildren && expanded && (
                      <i className={`bi ${openMenus[key] ? "bi-chevron-up" : "bi-chevron-down"}`} />
                    )}
                  </div>

                  {hasChildren && openMenus[key] && expanded && renderSubMenu(item.subMenu, key)}
                </div>
              );
            })}
        </div>

        <div className="sidebarx-footer" style={{ marginTop: "auto", width: "100%", paddingBottom: 10 }}>
          <div
            className="sidebarx-item logout-item"
            style={{
              width: expanded ? "100%" : "48px",
              justifyContent: expanded ? "flex-start" : "center",
            }}
            onClick={() => logoutItem && go(logoutItem)}
          >
            <div className="sidebarx-label" style={{ justifyContent: expanded ? "flex-start" : "center" }}>
              <i className={`bi ${logoutItem?.menuIcon || "bi bi-box-arrow-right"}`} />
              {expanded && (logoutItem?.menuName || "Cerrar sesión")}
            </div>
          </div>

          {!isMobile && expanded && (
            <button
              type="button"
              className={`sidebarx-pin-btn ${pinned ? "active" : ""}`}
              onClick={togglePin}
              title={pinned ? "Desanclar menú" : "Fijar menú"}
              style={{ flexShrink: 0 }}
            >
              <i className="bi bi-pin-angle" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
