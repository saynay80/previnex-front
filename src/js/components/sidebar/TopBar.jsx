import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import NotificationDropdown from "@/components/shared/NotificationDropdown";
import { loadModuleJson } from "@/../i18n/loader";
import { useNotificationsLoader } from "@/hooks/global/useNotificationsLoader";
import ImageRenderer from "@/components/images/ImageRenderer";
import { buildProfileUrl } from "@/utils/profile";
import apiService from "@/services/apiService.jsx";
import { useResponsive } from "@/layouts/ResponsiveLayout";
import { getEncryptedCurrentUser, mergeEncryptedCurrentUser } from "@/utils/secureStorage";
import TopbarBubble from "@/components/sidebar/topbar/TopbarBubble";
import TopbarSettingsMenu from "@/components/sidebar/topbar/TopbarSettingsMenu";
import "@/../assets/css/topbar.css";

const LS_PANEL_NAV = "panel_nav_v1";

const hasChildren = (it) => (it?.subMenu?.length ?? 0) > 0;
const getLabel = (it) => it?.menuName ?? it?.name ?? "";
const getIcon = (it) => it?.menuIcon ?? it?.icon ?? "bi bi-grid";
const getKey = (it, idx) => it?.path || it?.key || it?.id || `m-${idx}`;

const TopbarNavStack = ({ root, isActive, onSelect }) => {
  const [stack, setStack] = useState([root]);

  useEffect(() => setStack([root]), [root]);

  const current = stack[stack.length - 1];
  const list = current?.subMenu || [];
  const canBack = stack.length > 1;

  return (
    <div className="topbar-stack">
      <div className="topbar-stack__head">
        <div className="topbar-stack__title">
          <span className="topbar-stack__titleIcon">
            <i className={`bi ${getIcon(current)}`} />
          </span>
          <span className="topbar-stack__titleText">{getLabel(current)}</span>
        </div>

        <div className="topbar-stack__actions">
          {canBack && (
            <button type="button" className="topbar-stack__btn" onClick={() => setStack((s) => s.slice(0, -1))}>
              <i className="bi bi-arrow-left" />
              <span>Regresar</span>
            </button>
          )}
        </div>
      </div>

      <div className="topbar-stack__list">
        {list.map((it, idx) => {
          const active = it?.path && isActive?.(it.path);
          const child = hasChildren(it);

          return (
            <button
              key={getKey(it, idx) + idx}
              type="button"
              className={`topbar-stackItem ${active ? "is-active" : ""}`}
              onClick={() => (child ? setStack((s) => [...s, it]) : onSelect?.(it))}
            >
              <span className="topbar-stackItem__left">
                <span className="topbar-stackItem__icon">
                  <i className={`bi ${getIcon(it)}`} />
                </span>
                <span className="topbar-stackItem__label">{getLabel(it)}</span>
              </span>

              <span className="topbar-stackItem__right">
                {child ? <i className="bi bi-chevron-right" /> : <i className="bi bi-arrow-up-right" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const TopbarMobileMenu = ({ open, onClose, menuItems, isActive, onSelect }) => {
  const [openMenus, setOpenMenus] = useState({});

  useEffect(() => {
    if (!open) setOpenMenus({});
  }, [open]);

  const toggle = (k) => setOpenMenus((p) => ({ ...p, [k]: !p[k] }));

  const render = (items, parentKey = "root", level = 0) => {
    return (
      <div className={`topbar-mobileList topbar-mobileList--lvl${level}`}>
        {(items || []).map((it, idx) => {
          const key = it?.path || `${parentKey}-${getLabel(it)}-${idx}`;
          const child = hasChildren(it);
          const active = it?.path && isActive?.(it.path);
          const isOpen = !!openMenus[key];

          return (
            <div key={key} className="topbar-mobileRow">
              <button
                type="button"
                className={`topbar-mobileItem ${active ? "is-active" : ""}`}
                onClick={() => (child ? toggle(key) : onSelect?.(it))}
              >
                <span className="topbar-mobileItem__left">
                  <span className="topbar-mobileItem__icon">
                    <i className={`bi ${getIcon(it)}`} />
                  </span>
                  <span className="topbar-mobileItem__label">{getLabel(it)}</span>
                </span>
                <span className="topbar-mobileItem__right">
                  {child ? <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} /> : <i className="bi bi-arrow-up-right" />}
                </span>
              </button>

              {child && isOpen && <div className="topbar-mobileChildren">{render(it.subMenu || [], key, level + 1)}</div>}
            </div>
          );
        })}
      </div>
    );
  };

  const rootItems = (menuItems || []).filter((x) => x?.path !== "/logout");

  return (
    <TopbarBubble
      open={open}
      onClose={onClose}
      anchorRef={{ current: document.body }}
      isMobile={true}
      mobileFullscreen={true}
      className="topbar-bubble--mobileMenu"
    >
      <div className="topbar-mobileMenu">
        <div className="topbar-mobileMenu__header">
          <div className="topbar-mobileMenu__title">Menú</div>
          <button type="button" className="topbar-mobileMenu__close" onClick={onClose}>
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="topbar-mobileMenu__content">{render(rootItems)}</div>
      </div>
    </TopbarBubble>
  );
};

const TopBar = ({
  actions = [],
  modalityMenu = "sidebar",
  menuItems = [],
  loadingMenu = false,
  onTriggerAction,
}) => {
  useNotificationsLoader();
  const globalUser = window.globalUser || {};
  const navigate = useNavigate();

  const [translatedRoutes, setTranslatedRoutes] = useState({});
  const [avatarUrl, setAvatarUrl] = useState("previnex.png");

  const { width } = useResponsive();
  const isMobile = width <= 576;
  const isTabletOrLess = width <= 992;

  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [openTopKey, setOpenTopKey] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const settingsBtnRef = useRef(null);
  const menuBtnRefs = useRef({});

  useEffect(() => {
    (async () => {
      const lang = await (await import("@/hooks/users/useModuleTranslations")).useModuleTranslations?.();
      const resolvedLang = lang || "es";
      const routesT = await loadModuleJson("routes", resolvedLang);
      setTranslatedRoutes(routesT);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const cached = await getEncryptedCurrentUser();
        const raw = cached?.profile_picture ?? globalUser?.profile_picture ?? "";
        const url = buildProfileUrl(raw) || "previnex.png";
        setAvatarUrl(url);
      } catch {
        // setAvatarUrl("previnex.png");
      }
    })();
  }, []);

  useEffect(() => {
    const needFetch = !avatarUrl || avatarUrl === "previnex.png" || avatarUrl.includes("/api/storage/");
    if (!needFetch) return;

    (async () => {
      try {
        const me = await apiService.get(`/users/${globalUser.id}`);
        const url = buildProfileUrl(me?.profile_picture ?? "");
        setAvatarUrl(url);

        await mergeEncryptedCurrentUser({ ...me, profile_picture: url });
        window.dispatchEvent(new CustomEvent("user:updated", { detail: { ...me, profile_picture: url } }));
        window.globalUser = { ...(window.globalUser || {}), ...me, profile_picture: url };
      } catch {}
    })();
  }, [avatarUrl]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setShowSettings(false);
        setShowNotifications(false);
        setOpenTopKey(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isActive = useCallback((path) => window.location.pathname === path, []);

  const handleStoreParam = (item) => {
    const p = item?.storeParam;
    if (!p?.storageKey || !p?.key) return;
    try {
      localStorage.setItem(p.storageKey, JSON.stringify({ [p.key]: p.value }));
    } catch {}
  };

  const go = (item) => {
    if (!item) return;
    if (item.modalComponent) return onTriggerAction?.(item.modalComponent);
    if (!item.path) return;
    handleStoreParam(item);
    navigate(item.path);
  };

  const onSelectItem = (item) => {
    go(item);
    setOpenTopKey(null);
    setMobileMenuOpen(false);
  };

  const toggleNotifications = () => {
    setShowNotifications((v) => !v);
    setShowSettings(false);
    setOpenTopKey(null);
    setMobileMenuOpen(false);
  };

  const toggleSettings = () => {
    setShowSettings((v) => !v);
    setShowNotifications(false);
    setOpenTopKey(null);
    setMobileMenuOpen(false);
  };

  const handleHomeClick = () => {
    try {
      localStorage.removeItem(LS_PANEL_NAV);
    } catch {}
    navigate("/panel");
  };

  const topItems = useMemo(() => (menuItems || []).filter((i) => i?.path !== "/logout"), [menuItems]);

  const renderTopbarMenu = () => {
    if (modalityMenu !== "topbar") return null;
    if (isMobile) return null;

    return (
      <div className={`topbar-nav ${isTabletOrLess ? "is-compact" : ""}`}>
        {loadingMenu && <span className="topbar-nav__loading">Cargando menú...</span>}

        {!loadingMenu &&
          topItems.map((item, idx) => {
            const key = getKey(item, idx);
            const open = openTopKey === key;
            const child = hasChildren(item);
            const active = item?.path && isActive?.(item.path);

            if (!menuBtnRefs.current[key]) menuBtnRefs.current[key] = React.createRef();

            return (
              <div key={key} className="topbar-nav__item">
                <button
                  ref={menuBtnRefs.current[key]}
                  type="button"
                  className={`topbar-navBtn ${active ? "is-active" : ""} ${open ? "is-open" : ""} ${
                    isTabletOrLess ? "is-iconOnly" : ""
                  }`}
                  title={getLabel(item)}
                  onClick={() => {
                    setShowSettings(false);
                    setShowNotifications(false);

                    if (isTabletOrLess) {
                      setMobileMenuOpen(true);
                      return;
                    }

                    if (child) setOpenTopKey((p) => (p === key ? null : key));
                    else onSelectItem(item);
                  }}
                >
                  <span className="topbar-navBtn__left">
                    <i className={`bi ${getIcon(item)} topbar-navBtn__icon`} />
                    {!isTabletOrLess && <span className="topbar-navBtn__label">{getLabel(item)}</span>}
                  </span>
                  {child && !isTabletOrLess && (
                    <i className={`bi bi-chevron-down topbar-navBtn__chev ${open ? "rot" : ""}`} />
                  )}
                </button>

                {!isTabletOrLess && child && (
                  <TopbarBubble
                    open={open}
                    onClose={() => setOpenTopKey(null)}
                    anchorRef={menuBtnRefs.current[key]}
                    minWidth={360}
                    maxWidth={560}
                    rightOffset={-6}
                    topOffset={10}
                    isMobile={false}
                    mobileFullscreen={false}
                    className="topbar-bubble--nav"
                  >
                    <TopbarNavStack root={item} isActive={isActive} onSelect={onSelectItem} />
                  </TopbarBubble>
                )}
              </div>
            );
          })}
      </div>
    );
  };

  const userLabel = (window.globalUser || {}).username || "Usuario";
   const userFullName = (window.globalUser || {}).name;

  const renderActionButton = (action, index) => {
    if (action.icon === "bi bi-gear") {
      return (
        <div key={index} className="topbar-action">
          <button
            ref={settingsBtnRef}
            className={`topbar-icoBtn ${showSettings ? "is-active" : ""}`}
            onClick={toggleSettings}
            title={action.label || "Opciones"}
            type="button"
          >
            <i className="bi bi-gear fs-5" />
          </button>

          <TopbarBubble
            open={showSettings}
            onClose={() => setShowSettings(false)}
            anchorRef={settingsBtnRef}
            minWidth={320}
            maxWidth={520}
            rightOffset={-6}
            topOffset={10}
            isMobile={isTabletOrLess}
            mobileFullscreen
            className="topbar-bubble--settings"
          >
            <TopbarSettingsMenu
              texts={translatedRoutes}
              userLabel={userLabel}
              onGoProfile={() => {
                navigate("/users-profile");
                setShowSettings(false);
              }}
              onLogout={() => {
                navigate("/logout");
                setShowSettings(false);
              }}
            />
          </TopbarBubble>
        </div>
      );
    }

    const isFullscreen = action.icon === "bi bi-fullscreen";
    return (
      <div key={index} className={`topbar-action ${isFullscreen ? "d-none d-md-block" : ""}`}>
        <button
          className="topbar-icoBtn"
          onClick={action.icon === "bi bi-bell" ? toggleNotifications : action.onClick}
          title={action.label}
          type="button"
        >
          <i className={`${action.icon} fs-5`} />
          {action.badge > 0 && (
            <span className="badge bg-danger rounded-pill position-absolute top-0 start-100 translate-middle">
              {action.badge}
            </span>
          )}
        </button>
        {action.icon === "bi bi-bell" && showNotifications && <NotificationDropdown onClose={() => setShowNotifications(false)} />}
      </div>
    );
  };

  return (
    <>
      <div className="topbar topbar--sticky">
        <div className="topbar-shell">
          <div className="topbar-left">
            <button type="button" className="topbar-icoBtn" onClick={handleHomeClick} title="Ir al panel">
              <i className="bi bi-house fs-5" />
            </button>
                <div className="topbar-avatarWrap">
                  <ImageRenderer imageName={avatarUrl || "previnex.png"} className="topbar-avatar" />
                </div>
          </div>

          <div className="topbar-center">{renderTopbarMenu()}</div>

          <div className="topbar-right">
            {!isMobile && (
              <div className="topbar-user">
                <div className="topbar-userMeta full-center">
                  <span className="topbar-userPill">@{userLabel}</span>
                  <span className="topbar-userName ">{userFullName}</span>
                </div>
                <div className="topbar-actionsLeft">{actions.map(renderActionButton)}</div>

            
              </div>
            )}

            {isMobile && (
              <button type="button" className="topbar-icoBtn" onClick={() => setMobileMenuOpen(true)} title="Menú">
                <i className="bi bi-list fs-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <TopbarMobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        menuItems={menuItems}
        isActive={isActive}
        onSelect={onSelectItem}
      />
    </>
  );
};

export default TopBar;
