import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPanelNav, setPanelNav } from "@/modules/panel/panel.nav";

const Btn = ({ className, onClick, children, disabled, title }) => (
  <button type="button" className={className} onClick={onClick} disabled={disabled} title={title}>
    {children}
  </button>
);

const baseNav = () => ({
  step: "organizations",
  selection: {
    organization: null,
    businessUnit: null,
    branch: null,
    organization_business_unit_branch: null,
  },
  ui: { activeMenu: null, menuLayer: "menus" },
});

const PanelBreadcrumb = ({ disabled = false }) => {
  const navigate = useNavigate();
  const [navState, setNavState] = useState(() => getPanelNav());

  useEffect(() => {
    const onNav = (e) => setNavState(e?.detail || getPanelNav());
    window.addEventListener("panel:nav", onNav);
    return () => window.removeEventListener("panel:nav", onNav);
  }, []);

  const step = navState?.step || "organizations";
  const sel = navState?.selection || {};
  const ui = navState?.ui || {};

  const organization = sel?.organization || null;
  const businessUnit = sel?.businessUnit || null;
  const branch = sel?.branch || null;
  const menu = ui?.activeMenu || null;

  const crumbs = useMemo(() => {
    const list = [{ key: "panel", label: "Panel" }];
    if (organization?.name) list.push({ key: "org", label: organization.name });
    if (businessUnit?.name) list.push({ key: "bu", label: businessUnit.name });
    if (branch?.name) list.push({ key: "br", label: branch.name });
    if (menu) list.push({ key: "menu", label: menu });
    return list;
  }, [organization, businessUnit, branch, menu]);

  const isActive = useCallback(
    (key) => {
      if (key === "panel") return !organization;
      if (key === "org") return !!organization && !businessUnit;
      if (key === "bu") return !!businessUnit && !branch;
      if (key === "br") return !!branch && !menu;
      if (key === "menu") return !!menu;
      return false;
    },
    [organization, businessUnit, branch, menu]
  );

  const hardReload = useCallback(() => {
    window.location.reload();
  }, []);

  const setToOrganizations = useCallback(
    (reload = true) => {
      const next = baseNav();
      setPanelNav(next);
      if (reload) hardReload();
    },
    [hardReload]
  );

  const setToBusinessUnits = useCallback(
    (reload = true) => {
      const next = baseNav();
      next.step = "business_units";
      next.selection.organization = organization;
      setPanelNav(next);
      if (reload) hardReload();
    },
    [organization, hardReload]
  );

  const setToBranches = useCallback(
    (reload = true) => {
      const next = baseNav();
      next.step = "branches";
      next.selection.organization = organization;
      next.selection.businessUnit = businessUnit;
      setPanelNav(next);
      if (reload) hardReload();
    },
    [organization, businessUnit, hardReload]
  );

  const setToOptions = useCallback(
    (reload = true) => {
      const next = baseNav();
      next.step = "options";
      next.selection.organization = organization;
      next.selection.businessUnit = businessUnit;
      next.selection.branch = branch;
      next.ui.activeMenu = null;
      setPanelNav(next);
      if (reload) hardReload();
    },
    [organization, businessUnit, branch, hardReload]
  );

  const setToMenu = useCallback(
    (reload = true) => {
      const next = baseNav();
      next.step = "options";
      next.selection.organization = organization;
      next.selection.businessUnit = businessUnit;
      next.selection.branch = branch;
      next.ui.activeMenu = menu;
      setPanelNav(next);
      if (reload) hardReload();
    },
    [organization, businessUnit, branch, menu, hardReload]
  );

  const goHomePanel = useCallback(() => {
    if (disabled) return;
    if (window.location.pathname !== "/panel") navigate("/panel", { replace: true });
    setToOrganizations(true);
  }, [disabled, navigate, setToOrganizations]);

  const onCrumbClick = useCallback(
    (key) => {
      if (disabled) return;
      if (window.location.pathname !== "/panel") navigate("/panel", { replace: true });

      if (key === "panel") return setToOrganizations(true);
      if (key === "org") return setToBusinessUnits(true);
      if (key === "bu") return setToBranches(true);
      if (key === "br") return setToOptions(true);
      if (key === "menu") return setToMenu(true);
    },
    [disabled, navigate, setToOrganizations, setToBusinessUnits, setToBranches, setToOptions, setToMenu]
  );

  const goBack = useCallback(() => {
    if (disabled) return;

    if (step === "options") {
      if (menu) {
        const next = baseNav();
        next.step = "options";
        next.selection.organization = organization;
        next.selection.businessUnit = businessUnit;
        next.selection.branch = branch;
        setPanelNav(next);
        hardReload();
        return;
      }
      setToBranches(true);
      return;
    }

    if (step === "branches") {
      setToBusinessUnits(true);
      return;
    }

    if (step === "business_units") {
      setToOrganizations(true);
      return;
    }

    navigate(-1);
  }, [disabled, navigate, step, menu, organization, businessUnit, branch, setToBranches, setToBusinessUnits, setToOrganizations, hardReload]);

  const reload = useCallback(() => {
    if (disabled) return;
    hardReload();
  }, [disabled, hardReload]);

  return (
    <div className="panel-breadcrumb-row">
      <div className="panel-breadcrumb">
        <Btn className="panel-home" onClick={goHomePanel} disabled={disabled} title="Panel">
          <i className="bi bi-house-door" />
        </Btn>

        {crumbs.map((c, idx) => (
          <React.Fragment key={c.key}>
            {idx > 0 && <span className="panel-breadcrumb-sep">/</span>}
            {isActive(c.key) ? (
              <span className="panel-crumb panel-crumb-active">{c.label}</span>
            ) : (
              <Btn
                className="panel-crumb"
                onClick={() => onCrumbClick(c.key)}
                disabled={
                  disabled ||
                  (c.key === "org" && !organization) ||
                  (c.key === "bu" && !businessUnit) ||
                  (c.key === "br" && !branch) ||
                  (c.key === "menu" && !menu)
                }
              >
                {c.label}
              </Btn>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="panel-breadcrumb-actions">
        <Btn className="panel-breadcrumb-action" onClick={goBack} disabled={disabled} title="Regresar">
          <i className="bi bi-arrow-left" />
        </Btn>
        <Btn className="panel-breadcrumb-action" onClick={reload} disabled={disabled} title="Recargar">
          <i className="bi bi-arrow-clockwise" />
        </Btn>
      </div>
    </div>
  );
};

export default PanelBreadcrumb;
