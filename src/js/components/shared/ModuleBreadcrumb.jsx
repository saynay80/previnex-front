import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import routes from "@/routes/Routes";
import { useModuleTitle } from "@/contexts/ModuleTitleContext";
import "@/../assets/css/components/module_breadcrumb.css";

const walkTrail = (pathname, list, trail = []) => {
  for (const r of list || []) {
    const nextTrail = [...trail, r];
    if (r?.path === pathname) return nextTrail;
    const found = walkTrail(pathname, r?.subMenu || [], nextTrail);
    if (found) return found;
  }
  return null;
};

const Crumb = ({ children, onClick, active, disabled }) => {
  if (active) return <span className="mb-crumb ">{children}</span>;
  return (
    <button type="button" className="mb-crumb" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
};

const normalizeCrumb = (c) => {
  if (!c) return null;
  const label = c.label ?? c.name ?? "";
  const path = c.path ?? c.to ?? null;
  const onClick = typeof c.onClick === "function" ? c.onClick : null;
  if (!label) return null;
  return { label, path, onClick };
};

const ModuleBreadcrumb = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { title, crumbs, actions } = useModuleTitle();

  const trail = useMemo(() => walkTrail(location.pathname, routes) || [], [location.pathname]);

  const baseItems = useMemo(() => {
    const cleaned = (trail || [])
      .filter((r) => r?.path)
      .map((r) => ({
        path: r.path,
        label: r.menuName ?? r.name ?? r.path,
      }));

    if (!cleaned.length) return [{ path: location.pathname, label: title || "Dashboard" }];

    const last = cleaned[cleaned.length - 1];
    if (title && last?.label !== title) cleaned[cleaned.length - 1] = { ...last, label: title };
    return cleaned;
  }, [trail, location.pathname, title]);

  const extraItems = useMemo(() => (Array.isArray(crumbs) ? crumbs.map(normalizeCrumb).filter(Boolean) : []), [crumbs]);

  const items = useMemo(() => {
    const merged = [...baseItems, ...extraItems];
    const out = [];
    for (const it of merged) {
      const k = `${it?.path || ""}__${it?.label || ""}`;
      const last = out[out.length - 1];
      const lk = last ? `${last?.path || ""}__${last?.label || ""}` : "";
      if (k && k !== lk) out.push(it);
    }
    return out.length ? out : [{ path: location.pathname, label: title || "Dashboard" }];
  }, [baseItems, extraItems, location.pathname, title]);

  const defaultRightActions = useMemo(
    () => [
      { icon: "bi bi-arrow-left", title: "Regresar", onClick: () => navigate(-1) },
      { icon: "bi bi-arrow-repeat", title: "Recargar", onClick: () => window.location.reload() },
    ],
    [navigate]
  );

  const customRightActions = useMemo(() => {
    const a = Array.isArray(actions) ? actions : [];
    return a
      .map((x) => ({
        icon: x?.icon,
        title: x?.title || x?.label || "",
        onClick: typeof x?.onClick === "function" ? x.onClick : null,
      }))
      .filter((x) => x.icon && x.onClick);
  }, [actions]);

  const rightActions = useMemo(() => [...defaultRightActions, ...customRightActions], [defaultRightActions, customRightActions]);

  const handleHome = () => {
    localStorage.setItem("panel_nav_v1", JSON.stringify({}));
    navigate("/panel");
  };

  return (
    <div className="mb-wrap">
      <div className="mb-inner">
        <div className="mb-left">
          <button type="button" className="mb-home" onClick={handleHome} title="Home">
            <i className="bi bi-house-door" />
          </button>

          <span className="mb-sep">/</span>

          {items.map((it, idx) => {
            const isLast = idx === items.length - 1;
            const canClick = !isLast && (typeof it?.onClick === "function" || !!it?.path);
            const onClick = typeof it?.onClick === "function" ? it.onClick : () => it?.path && navigate(it.path);

            return (
              <React.Fragment key={(it.path || it.label || "x") + idx}>
                <Crumb active={isLast} onClick={onClick} disabled={!canClick}>
                  {it.label}
                </Crumb>
                {!isLast && <span className="mb-sep">/</span>}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mb-right">
          {rightActions.map((a, idx) => (
            <button key={`${a.icon}_${idx}`} type="button" className="mb-action" onClick={a.onClick} title={a.title}>
              <i className={a.icon} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModuleBreadcrumb;
