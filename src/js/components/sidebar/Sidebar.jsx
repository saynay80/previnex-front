import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useResponsive } from "@/layouts/ResponsiveLayout";
import SearchHtml from "@/components/search/SearchHtml";
import "@/../assets/css/components/sidebar.css";

const Sidebar = ({
  items = [],
  openMenus = {},
  toggleSubMenu,
  onItemAction,
  isActive,
  onTriggerAction,
  onWidthChange,
  isMobileOrTablet,
  isOpenOnMobile,
  onCloseMobile,
  isToggledExternally,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { width } = useResponsive();
  const isMobile = isMobileOrTablet ?? width <= 992;

  const isVisibleDesktop = useMemo(() => {
    if (isMobile) return true;
    if (pinned) return true;
    return !!isToggledExternally;
  }, [isMobile, pinned, isToggledExternally]);

  const handleExpandDesktop = (value) => {
    if (pinned || isMobile) return;
    if (!isVisibleDesktop) return;
    setExpanded(value);
    onWidthChange?.(value ? 235 : 72);
  };

  const togglePin = () => {
    if (isMobile) return;
    const newPinned = !pinned;
    setPinned(newPinned);
    localStorage.setItem("sidebar_pinned", JSON.stringify(newPinned));
    if (!newPinned) {
      setExpanded(false);
      onWidthChange?.(isVisibleDesktop ? 72 : 0);
    } else {
      setExpanded(true);
      onWidthChange?.(235);
    }
  };

  useEffect(() => {
    if (isMobile) {
      setExpanded(true);
      onWidthChange?.(0);
      return;
    }

    const savedPinned = JSON.parse(localStorage.getItem("sidebar_pinned") || "false");
    if (savedPinned) {
      setPinned(true);
      setExpanded(true);
      onWidthChange?.(235);
      return;
    }

    setPinned(false);

    if (!isToggledExternally) {
      setExpanded(false);
      onWidthChange?.(0);
      return;
    }

    setExpanded(true);
    onWidthChange?.(235);
  }, [isMobile, onWidthChange, isToggledExternally]);

  useEffect(() => {
    if (isMobile) return;
    if (pinned) return;

    if (!isToggledExternally) {
      setExpanded(false);
      onWidthChange?.(0);
      return;
    }

    setExpanded(true);
    onWidthChange?.(235);
  }, [isToggledExternally, isMobile, pinned, onWidthChange]);

  const safeIsActive = (path) => (typeof isActive === "function" ? isActive(path) : location.pathname === path);

  const handleStoreParam = (item) => {
    const p = item?.storeParam;
    if (!p?.storageKey || !p?.key) return;
    try {
      localStorage.setItem(p.storageKey, JSON.stringify({ [p.key]: p.value }));
    } catch {}
  };

  const go = (item) => {
    if (item?.modalComponent) return onTriggerAction?.(item.modalComponent);
    if (!item?.path) return;
    handleStoreParam(item);
    navigate(item.path);
    if (isMobile && typeof onCloseMobile === "function") onCloseMobile();
  };

  const renderSubMenu = (subItems, parentKey = "") => (
    <ul className={`sidebarx-submenu ${expanded ? "expanded" : "collapsed"}`}>
      {subItems.map((item, idx) => {
        const key = item.path || `${parentKey}-${item.name}-${idx}`;
        const hasChildren = item.subMenu?.length > 0;
        const isLeafActive = item.path && safeIsActive(item.path);

        return (
          <li key={key}>
            <div
              className={`sidebarx-subitem ${isLeafActive ? "active-sub" : ""}`}
              onClick={() => {
                if (hasChildren) toggleSubMenu?.(key);
                else go(item);
              }}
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

  const logoutItem = items.find((item) => item.path === "/logout");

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
          <button type="button" className="sidebarx-close-btn" onClick={() => onCloseMobile?.()}>
            <i className="bi bi-x-lg" />
          </button>
        )}

        {expanded && (
          <div className="sidebarx-search-area">
            <SearchHtml containerId="sidebar-container" />
          </div>
        )}

        <div
          className={`sidebarx-items-scroll ${expanded ? "expanded" : "collapsed"}`}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            alignItems: "stretch",
            flex: 1,
            overflowY: "auto",
          }}
        >
          {items
            .filter((item) => item.path !== "/logout")
            .map((item, idx) => {
              const key = item.path || `${item.name}-${idx}`;
              const hasChildren = (item.subMenu?.length ?? 0) > 0;
              const active = item.path && safeIsActive(item.path);

              return (
                <div key={key} style={{ width: "100%" }}>
                  <div
                    className={`sidebarx-item ${active ? "active-main" : ""}`}
                    style={{ justifyContent: expanded ? "space-between" : "center" }}
                    onClick={() => {
                      if (hasChildren) toggleSubMenu?.(key);
                      else go(item);
                    }}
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

        <div
          className="sidebarx-footer"
          style={{
            marginTop: "auto",
            width: "100%",
            display: "flex",
            justifyContent: expanded ? "space-between" : "center",
            alignItems: "center",
            paddingBottom: "10px",
            gap: expanded ? "8px" : "0",
          }}
        >
          {!!logoutItem && (
            <div
              className="sidebarx-item logout-item"
              style={{
                width: expanded ? "100%" : "48px",
                justifyContent: expanded ? "flex-start" : "center",
              }}
              onClick={() => go(logoutItem)}
            >
              <div className="sidebarx-label" style={{ justifyContent: expanded ? "flex-start" : "center" }}>
                <i className={`bi ${logoutItem.icon}`} />
                {expanded && logoutItem.name}
              </div>
            </div>
          )}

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

export default Sidebar;
