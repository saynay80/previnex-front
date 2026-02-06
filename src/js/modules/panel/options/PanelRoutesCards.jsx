import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "@/services/apiService";
import PanelCardBase from "@/modules/panel/components/PanelCardBase";
import EmptyState from "@/modules/panel/components/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import routes, { defaultRedirect } from "@/routes/routes";
import { getPanelNav, setPanelActiveMenu, setPanelOubId } from "@/modules/panel/panel.nav";

const asArray = (v) => (Array.isArray(v) ? v : []);

const normalizeAllowed = (res) => {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const routesRaw = root?.routes ?? root?.data?.routes ?? root?.data ?? [];
  return asArray(routesRaw)
    .map((r) => ({
      name: String(r?.name ?? r?.route ?? r?.key ?? "").replace(/^\//, ""),
      description: r?.description ?? "",
      id: r?.id ?? null,
    }))
    .filter((x) => !!x.name);
};

const normalizeResolveId = (res) => {
  const data = res?.data?.data ?? res?.data ?? res ?? {};
  const id =
    data?.id ??
    data?.organization_business_unit_branch_id ??
    data?.oub_id ??
    data?.relation_id ??
    null;
  const n = Number(id);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const flattenRouteTree = (nodes) => {
  const out = [];

  const walk = (node, parentMenuName, parentMenuIcon) => {
    if (!node) return;
    if (Array.isArray(node)) return node.forEach((n) => walk(n, parentMenuName, parentMenuIcon));

    const localMenuName = node.menuName ?? node.menu ?? node.group ?? node.name ?? parentMenuName ?? "General";
    const localMenuIcon = node.menuIcon ?? node.menu_icon ?? parentMenuIcon ?? "bi bi-grid";

    const children = Array.isArray(node.subMenu) ? node.subMenu : [];
    if (children.length) {
      children.forEach((c) => walk(c, localMenuName, localMenuIcon));
      return;
    }

    if (node.path) {
      out.push({
        path: node.path,
        key: String(node.path || "").replace(/^\//, ""),
        title: node.menuName ?? node.title ?? node.label ?? node.name ?? String(node.path || "").replace(/^\//, ""),
        icon: node.menuIcon ?? node.icon ?? "bi bi-grid",
        menu: parentMenuName ?? localMenuName ?? "General",
        menu_icon: parentMenuIcon ?? localMenuIcon ?? "bi bi-grid",
        order: Number.isFinite(Number(node.order)) ? Number(node.order) : 0,
        menu_order: Number.isFinite(Number(node.menu_order)) ? Number(node.menu_order) : 0,
        description: node.description ?? "",
        hiddenFromMenu: !!(node.hiddenFromMenu ?? node.hidden_from_menu),
      });
    }
  };

  walk(nodes, null, null);
  return out;
};

const groupByMenu = (items) => {
  const map = new Map();

  for (const r of items) {
    const key = r.menu || "General";
    if (!map.has(key)) {
      map.set(key, { menu: key, menu_icon: r.menu_icon || "bi bi-grid", menu_order: r.menu_order || 0, items: [] });
    }
    map.get(key).items.push(r);
  }

  const groups = Array.from(map.values());
  groups.sort((a, b) => (a.menu_order - b.menu_order) || String(a.menu).localeCompare(String(b.menu)));
  for (const g of groups) {
    g.items.sort((a, b) => (a.order - b.order) || String(a.title).localeCompare(String(b.title)));
  }
  return groups.filter((g) => g.items.length > 0);
};

const PanelRoutesCards = ({
  organization,
  businessUnit,
  branch,
  user: userProp,
  activeMenu: activeMenuProp,
  onActiveMenuChange,
}) => {
  const navigate = useNavigate();

  const auth = useAuth?.();
  const user = userProp ?? auth?.user ?? null;

  const [loading, setLoading] = useState(false);
  const [oubId, setOubId] = useState(() => getPanelNav().selection.organization_business_unit_branch ?? null);
  const [allowed, setAllowed] = useState([]);
  const [error, setError] = useState("");

  const [activeMenu, setActiveMenuState] = useState(() => activeMenuProp ?? getPanelNav().ui.activeMenu);

  const seq = useRef(0);

  const orgId = organization?.id || null;
  const buId = businessUnit?.id || null;
  const branchId = branch?.id || null;
  const roleId = user?.role_id || user?.roleId || null;

  useEffect(() => {
    setActiveMenuState(activeMenuProp ?? getPanelNav().ui.activeMenu);
  }, [activeMenuProp]);

  useEffect(() => {
    setActiveMenuState(getPanelNav().ui.activeMenu);
  }, [orgId, buId, branchId]);

  const allFlat = useMemo(() => flattenRouteTree(routes), []);
  const routeIndex = useMemo(() => {
    const m = new Map();
    for (const r of allFlat) {
      if (!r?.key) continue;
      m.set(r.key, r);
    }
    return m;
  }, [allFlat]);

  const allowedItems = useMemo(() => {
    const list = [];
    for (const a of allowed) {
      const base = routeIndex.get(a.name);
      if (!base) continue;
      if (base.hiddenFromMenu) continue;
      list.push({
        ...base,
        title: base.title || a.description || base.key,
        description: a.description || base.description || "",
      });
    }
    return list;
  }, [allowed, routeIndex]);

  const groups = useMemo(() => groupByMenu(allowedItems), [allowedItems]);

  const menus = useMemo(
    () =>
      groups
        .map((g) => ({
          menu: g.menu,
          menu_icon: g.menu_icon,
          menu_order: g.menu_order,
          count: g.items.length,
        }))
        .filter((m) => m.count > 0),
    [groups]
  );

  useEffect(() => {
    if (!activeMenu) return;
    const exists = menus.some((m) => m.menu === activeMenu);
    if (!exists) {
      setActiveMenuState(null);
      setPanelActiveMenu(null);
      onActiveMenuChange?.(null);
    }
  }, [menus, activeMenu, onActiveMenuChange]);

  const openMenu = useCallback(
    (key) => {
      const k = String(key || "");
      setActiveMenuState(k);
      setPanelActiveMenu(k);
      onActiveMenuChange?.(k);
    },
    [onActiveMenuChange]
  );

  const handleBack = useCallback(() => {
    setActiveMenuState(null);
    setPanelActiveMenu(null);
    onActiveMenuChange?.(null);
  }, [onActiveMenuChange]);

  useEffect(() => {
    const run = async () => {
      setError("");
      setAllowed([]);

      if (!orgId || !buId || !branchId) return;

      if (!roleId) {
        setError("No se encontró role_id del usuario.");
        return;
      }

      const my = ++seq.current;
      setLoading(true);

      try {
        const resolveRes = await apiService.post("/branches/resolve-organization-unit-branch", {
          organization_id: orgId,
          business_unit_id: buId,
          branch_id: branchId,
        });

        if (my !== seq.current) return;

        const resolvedId = normalizeResolveId(resolveRes);
        if (!resolvedId) {
          setError("No se pudo resolver el ID de la relación (organization_business_unit_branch).");
          return;
        }

        setOubId(resolvedId);
        setPanelOubId(resolvedId);

        const permsRes = await apiService.post("/user-permissions", {
          role_id: roleId,
          organization_business_unit_branch_id: resolvedId,
        });

        if (my !== seq.current) return;

        setAllowed(normalizeAllowed(permsRes));
      } catch (e) {
        if (my !== seq.current) return;
        setError("Error consultando permisos/rutas.");
      } finally {
        if (my === seq.current) setLoading(false);
      }
    };

    run();
  }, [orgId, buId, branchId, roleId]);

  if (!user) {
    return (
      <EmptyState
        icon="bi bi-person-x"
        title="Sesión no disponible"
        subtitle="No se encontró el usuario autenticado."
      />
    );
  }

  if (loading) {
    return (
      <div className="panel-page-inner" style={{ minHeight: 220 }}>
        <div className="d-flex align-items-center justify-content-center" style={{ padding: 24 }}>
          <div className="spinner-border" role="status" aria-label="loading" />
        </div>
      </div>
    );
  }

  if (error) {
    return <EmptyState icon="bi bi-exclamation-triangle" title="No se pudieron cargar las opciones" subtitle={error} />;
  }

  if (!menus.length) {
    return (
      <EmptyState
        icon="bi bi-grid"
        title="Sin rutas asignadas"
        subtitle="No hay rutas disponibles para este rol y esta relación."
      />
    );
  }

  const showingMenu = !!activeMenu;
  const currentGroup = showingMenu ? groups.find((g) => g.menu === activeMenu) : null;

  return (
    <div className="d-flex flex-column gap-3">
      {!showingMenu && (
        <div className="panel-grid">
          {menus.map((m) => (
            <PanelCardBase
              key={m.menu}
              icon={m.menu_icon || "bi bi-grid"}
              title={m.menu}
              subtitle={`${m.count} opción${m.count === 1 ? "" : "es"}`}
              onClick={() => openMenu(m.menu)}
            />
          ))}
        </div>
      )}

      {showingMenu && currentGroup && (
        <div className="panel-grid">
          {currentGroup.items.map((r) => (
            <PanelCardBase
              key={r.id ?? `${r.menu}-${r.key}-${r.path}`}
              icon={r.icon || "bi bi-grid"}
              title={r.title || r.key || "Sin nombre"}
              subtitle={r.description || ""}
              onClick={() => {
                const to = (r.path || "").trim() || defaultRedirect || "/panel";
                navigate(to);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PanelRoutesCards;
