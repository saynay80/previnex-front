const LS_KEY = "panel_nav_v1";

const safeParse = (v, fallback) => {
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

const baseState = () => ({
  step: "organizations",
  selection: {
    organization: null,
    businessUnit: null,
    branch: null,
    organization_business_unit_branch: null,
  },
  ui: {
    activeMenu: null,
    menuLayer: "menus",
  },
});

export const getPanelNav = () => {
  const raw = safeParse(localStorage.getItem(LS_KEY) || "null", null);
  const b = baseState();

  if (!raw || typeof raw !== "object") return b;

  const out = {
    ...b,
    ...raw,
    selection: { ...b.selection, ...(raw.selection || {}) },
    ui: { ...b.ui, ...(raw.ui || {}) },
  };

  return out;
};

const emitPanelNav = (next) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("panel:nav", { detail: next }));
};

export const setPanelNav = (patch) => {
  const cur = getPanelNav();

  const next = {
    ...cur,
    ...(patch || {}),
    selection: { ...cur.selection, ...((patch || {}).selection || {}) },
    ui: { ...cur.ui, ...((patch || {}).ui || {}) },
  };

  localStorage.setItem(LS_KEY, JSON.stringify(next));
  emitPanelNav(next);
  return next;
};

export const setPanelStep = (step) => setPanelNav({ step: step || "organizations" });

export const setPanelSelection = (key, value) => {
  if (!["organization", "businessUnit", "branch"].includes(key)) return getPanelNav();
  return setPanelNav({ selection: { [key]: value || null } });
};

export const setPanelOubId = (id) => {
  const n = Number(id);
  return setPanelNav({
    selection: { organization_business_unit_branch: Number.isFinite(n) && n > 0 ? n : null },
  });
};

export const setPanelActiveMenu = (menu) => setPanelNav({ ui: { activeMenu: menu || null } });

export const setPanelMenuLayer = (layer) => setPanelNav({ ui: { menuLayer: layer || "menus" } });

export const backToOrganizations = () =>
  setPanelNav({
    step: "organizations",
    selection: {
      organization: null,
      businessUnit: null,
      branch: null,
      organization_business_unit_branch: null,
    },
    ui: { activeMenu: null, menuLayer: "menus" },
  });

export const backToBusinessUnits = () =>
  setPanelNav({
    step: "business_units",
    selection: {
      businessUnit: null,
      branch: null,
      organization_business_unit_branch: null,
    },
    ui: { activeMenu: null, menuLayer: "menus" },
  });

export const backToBranches = () =>
  setPanelNav({
    step: "branches",
    selection: {
      branch: null,
      organization_business_unit_branch: null,
    },
    ui: { activeMenu: null, menuLayer: "menus" },
  });
