import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import { loadModuleJson } from "@/../i18n/loader";

const LS_KEY = "panel_org_bu_branch";

const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const readLS = () => safeJsonParse(localStorage.getItem(LS_KEY) || "{}", {});
const writeLS = (data) => localStorage.setItem(LS_KEY, JSON.stringify(data));

const getLanguageId = () => {
  const raw = localStorage.getItem("language_id") || localStorage.getItem("languageId") || "1";
  const n = Number(raw);
  return Number.isFinite(n) ? n : 1;
};

const normalizeList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data)) return res.data;
  return [];
};

export const usePanelI18n = () => {
  const [dict, setDict] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const languageId = getLanguageId();
      const mod = await loadModuleJson("panel", languageId, "panel");
      if (!alive) return;
      setDict(mod || {});
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const t = (path, fallback = "") => {
    if (!path) return fallback;
    const parts = path.split(".");
    let cur = dict;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
      else return fallback;
    }
    return typeof cur === "string" ? cur : fallback;
  };

  return { t, loading };
};

export const usePanelSelection = (t) => {
  const persisted = readLS();

  const [currentStep, setCurrentStep] = useState("organization");
  const [organizations, setOrganizations] = useState([]);
  const [businessUnits, setBusinessUnits] = useState([]);
  const [branches, setBranches] = useState([]);

  const [selectedOrganization, setSelectedOrganization] = useState(
    persisted.organization_id ? { id: persisted.organization_id } : null
  );
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState(
    persisted.business_unit_id ? { id: persisted.business_unit_id } : null
  );
  const [selectedBranch, setSelectedBranch] = useState(
    persisted.branch_id ? { id: persisted.branch_id } : null
  );

  const [loading, setLoading] = useState(false);

  const [buModalOpen, setBuModalOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [buImportOpen, setBuImportOpen] = useState(false);
  const [branchImportOpen, setBranchImportOpen] = useState(false);

  useEffect(() => {
    const data = {
      organization_id: selectedOrganization?.id || "",
      business_unit_id: selectedBusinessUnit?.id || "",
      branch_id: selectedBranch?.id || "",
    };
    writeLS(data);
  }, [selectedOrganization, selectedBusinessUnit, selectedBranch]);

  const withLoader = async (fn) => {
    setLoading(true);
    try {
      return await fn();
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    return withLoader(async () => {
      const res = await apiService.get("/organization/active");
      const list = normalizeList(res);
      setOrganizations(list);
      if (!list.length) {
        await SweetAlert("error", {
          text: t?.("alerts.no_organizations") || "No hay organizaciones activas.",
        });
      }
    });
  };

  const fetchBusinessUnits = async (organization) => {
    if (!organization?.id) return;
    return withLoader(async () => {
      const res = await apiService.post("/organization/business-units/active", {
        organization_id: organization.id,
      });
      const list = normalizeList(res);
      setBusinessUnits(list);
      if (!list.length) {
        await SweetAlert("error", {
          text:
            t?.("alerts.no_business_units") ||
            "Esta organización no tiene unidades de negocio relacionadas.",
        });
      }
    });
  };

  const fetchBranches = async (organization, businessUnit) => {
    if (!organization?.id || !businessUnit?.id) return;
    return withLoader(async () => {
      const res = await apiService.post("/branches/active-by-organization-unit", {
        organization_id: organization.id,
        business_unit_id: businessUnit.id,
      });
      const list = normalizeList(res);
      setBranches(list);
      if (!list.length) {
        await SweetAlert("error", {
          text:
            t?.("alerts.no_branches") ||
            "Esta unidad de negocio no tiene sucursales relacionadas.",
        });
      }
    });
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const selectOrganization = async (org) => {
    setSelectedOrganization(org);
    setSelectedBusinessUnit(null);
    setSelectedBranch(null);
    setBranches([]);
    await fetchBusinessUnits(org);
    setCurrentStep("business_unit");
  };

  const selectBusinessUnit = async (unit) => {
    setSelectedBusinessUnit(unit);
    setSelectedBranch(null);
    await fetchBranches(selectedOrganization, unit);
    setCurrentStep("branch");
  };

    const selectBranch = (branch) => {
    setSelectedBranch(branch);
    navigate("/panel/options", {
      state: {
        organization: selectedOrganization,
        businessUnit: selectedBusinessUnit,
        branch,
      },
    });
        };

  const goBackToOrganizations = () => {
    setCurrentStep("organization");
    setSelectedOrganization(null);
    setSelectedBusinessUnit(null);
    setSelectedBranch(null);
    setBusinessUnits([]);
    setBranches([]);
  };

  const goBackToBusinessUnits = () => {
    setCurrentStep("business_unit");
    setSelectedBusinessUnit(null);
    setSelectedBranch(null);
    setBranches([]);
  };

  const attachBusinessUnit = async (businessUnitId) => {
    if (!selectedOrganization?.id) return;
    await withLoader(async () => {
      await apiService.post("/organization/business-units/attach", {
        organization_id: selectedOrganization.id,
        business_unit_id: businessUnitId,
      });
      await fetchBusinessUnits(selectedOrganization);
    });
  };

  const attachBranch = async (branchId) => {
    if (!selectedOrganization?.id || !selectedBusinessUnit?.id) return;
    await withLoader(async () => {
      await apiService.post("/branches/attach-to-organization-unit", {
        organization_id: selectedOrganization.id,
        business_unit_id: selectedBusinessUnit.id,
        branch_id: branchId,
      });
      await fetchBranches(selectedOrganization, selectedBusinessUnit);
    });
  };

  return {
    loading,
    currentStep,
    organizations,
    businessUnits,
    branches,
    selectedOrganization,
    selectedBusinessUnit,
    selectedBranch,
    selectOrganization,
    selectBusinessUnit,
    selectBranch,
    goBackToOrganizations,
    goBackToBusinessUnits,
    attachBusinessUnit,
    attachBranch,
    modals: {
        buModalOpen,
      setBuModalOpen,
      branchModalOpen,
      setBranchModalOpen,
      buImportOpen,
      setBuImportOpen,
      branchImportOpen,
      setBranchImportOpen,
     },
  };
};