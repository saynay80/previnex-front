import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/../assets/css/panel.css";
import Button from "@/components/shared/Button";
import SweetAlert from "@/components/sweet/SweetAlert";
import apiService from "@/services/apiService";
import ContentLoader from "@/components/loaders/ContentLoader";
import FileExplorer from "../folders/FileExplorer";

import { usePanelI18n } from "./panel.hooks";

import OrganizationGrid from "./organization/OrganizationGrid";
import BusinessUnitGrid from "./business_units/BusinessUnitGrid";
import BranchGrid from "./branches/BranchGrid";
import OptionsPage from "./options/OptionsPage";

import PanelBreadcrumb from "@/modules/panel/components/PanelBreadcrumb";

import {
  OrganizationCreateModal,
  BusinessUnitCreateModal,
  BranchCreateModal,
  ImportBusinessUnitModal,
  ImportBranchModal,
} from "./panel.modals";

import { getPanelNav, setPanelStep, setPanelSelection, setPanelActiveMenu } from "@/modules/panel/panel.nav";

const normalizeList = (res) => {
  const data = res?.data?.data ?? res?.data ?? res ?? [];
  return Array.isArray(data) ? data : [];
};

const pickEntity = (list, id) => {
  if (!id) return null;
  const sid = String(id);
  return list.find((x) => String(x?.id) === sid) || null;
};

const asId = (v) => (v == null ? "" : String(v));

const PanelPage = () => {
  const { t } = usePanelI18n();

  const [loading, setLoading] = useState(false);

  const [step, setStep] = useState("organizations");
  const [activeMenu, setActiveMenuState] = useState(() => getPanelNav().ui.activeMenu);

  const [organizations, setOrganizations] = useState([]);
  const [businessUnits, setBusinessUnits] = useState([]);
  const [branches, setBranches] = useState([]);

  const [selectedOrg, setSelectedOrg] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [buModalOpen, setBuModalOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [buImportOpen, setBuImportOpen] = useState(false);
  const [branchImportOpen, setBranchImportOpen] = useState(false);

  const reqSeq = useRef(0);
  const suppressNavRef = useRef(0);

  const withLoading = useCallback(async (fn) => {
    const mySeq = ++reqSeq.current;
    setLoading(true);
    try {
      const res = await fn();
      if (mySeq !== reqSeq.current) return null;
      return res;
    } finally {
      if (mySeq === reqSeq.current) setLoading(false);
    }
  }, []);

  const fetchOrganizations = useCallback(async () => {
    const res = await withLoading(() => apiService.get("/organization/active"));
    if (!res) return [];
    const list = normalizeList(res);
    setOrganizations(list);
    return list;
  }, [withLoading]);

  const fetchBusinessUnits = useCallback(
    async (org) => {
      if (!org?.id) return [];
      const res = await withLoading(() =>
        apiService.post("/organization/business-units/active", { organization_id: org.id })
      );
      if (!res) return [];
      const list = normalizeList(res);
      setBusinessUnits(list);
      return list;
    },
    [withLoading]
  );

  const fetchBranches = useCallback(
    async (org, unit) => {
      if (!org?.id || !unit?.id) return [];
      const res = await withLoading(() =>
        apiService.post("/branches/active-by-organization-unit", {
          organization_id: org.id,
          business_unit_id: unit.id,
        })
      );
      if (!res) return [];
      const list = normalizeList(res);
      setBranches(list);
      return list;
    },
    [withLoading]
  );

  const applyStep = useCallback((nextStep) => {
    setStep(nextStep);
    setPanelStep(nextStep);
  }, []);

  const applyStepLocal = useCallback((nextStep) => {
    setStep(nextStep);
  }, []);

  const setMenu = useCallback((menu) => {
    const v = menu || null;
    setActiveMenuState(v);
    setPanelActiveMenu(v);
  }, []);

  const setMenuLocal = useCallback((menu) => {
    const v = menu || null;
    setActiveMenuState(v);
  }, []);

  const resetLocal = useCallback(
    (persist = true) => {
      setBusinessUnits([]);
      setBranches([]);
      setSelectedOrg(null);
      setSelectedUnit(null);
      setSelectedBranch(null);
      if (persist) setMenu(null);
      else setMenuLocal(null);
    },
    [setMenu, setMenuLocal]
  );

  const hydrateFromStorage = useCallback(
    async (orgList) => {
      const nav = getPanelNav();
      const sel = nav.selection || {};
      setMenu(nav?.ui?.activeMenu || null);

      const org = pickEntity(orgList, sel?.organization?.id);
      if (!org) {
        resetLocal(true);
        applyStep("organizations");
        return;
      }

      setSelectedOrg(org);

      const buList = await fetchBusinessUnits(org);
      if (!buList.length) {
        setSelectedUnit(null);
        setSelectedBranch(null);
        setBranches([]);
        applyStep("business_units");
        setMenu(null);
        return;
      }

      const unit = pickEntity(buList, sel?.businessUnit?.id);
      if (!unit) {
        setSelectedUnit(null);
        setSelectedBranch(null);
        setBranches([]);
        applyStep("business_units");
        setMenu(null);
        return;
      }

      setSelectedUnit(unit);

      const brList = await fetchBranches(org, unit);
      if (!brList.length) {
        setSelectedBranch(null);
        applyStep("branches");
        setMenu(null);
        return;
      }

      const br = pickEntity(brList, sel?.branch?.id);
      if (!br) {
        setSelectedBranch(null);
        applyStep("branches");
        setMenu(null);
        return;
      }

      setSelectedBranch(br);
      applyStep("options");
    },
    [applyStep, fetchBusinessUnits, fetchBranches, resetLocal, setMenu]
  );

  const hydrateFromStorageLocal = useCallback(
    async (orgList) => {
      const nav = getPanelNav();
      const sel = nav.selection || {};
      const ui = nav.ui || {};

      const org = pickEntity(orgList, sel?.organization?.id);
      if (!org) {
        resetLocal(false);
        applyStepLocal("organizations");
        return;
      }

      setSelectedOrg(org);

      const buList = await fetchBusinessUnits(org);

      if (!sel?.businessUnit?.id) {
        setSelectedUnit(null);
        setSelectedBranch(null);
        setBranches([]);
        setMenuLocal(null);
        applyStepLocal("business_units");
        return;
      }

      const unit = pickEntity(buList, sel?.businessUnit?.id);
      if (!unit) {
        setSelectedUnit(null);
        setSelectedBranch(null);
        setBranches([]);
        setMenuLocal(null);
        applyStepLocal("business_units");
        return;
      }

      setSelectedUnit(unit);

      const brList = await fetchBranches(org, unit);

      if (!sel?.branch?.id) {
        setSelectedBranch(null);
        setMenuLocal(null);
        applyStepLocal("branches");
        return;
      }

      const br = pickEntity(brList, sel?.branch?.id);
      if (!br) {
        setSelectedBranch(null);
        setMenuLocal(null);
        applyStepLocal("branches");
        return;
      }

      setSelectedBranch(br);
      setMenuLocal(ui?.activeMenu || null);
      applyStepLocal("options");
    },
    [applyStepLocal, fetchBusinessUnits, fetchBranches, resetLocal, setMenuLocal]
  );

  useEffect(() => {
    (async () => {
      const list = await fetchOrganizations();
      if (!list.length) {
        resetLocal(true);
        applyStep("organizations");
        return;
      }

      const nav = getPanelNav();
      if (nav?.selection?.organization?.id) {
        await hydrateFromStorage(list);
        return;
      }

      resetLocal(true);
      applyStep("organizations");
    })();
  }, [fetchOrganizations, hydrateFromStorage, resetLocal, applyStep]);

  useEffect(() => {
    const onNav = async (e) => {
      if (suppressNavRef.current > 0) {
        suppressNavRef.current -= 1;
        return;
      }

      const nav = e?.detail || getPanelNav();
      const sel = nav?.selection || {};
      const ui = nav?.ui || {};
      const nextStep = nav?.step || "organizations";

      const nextOrgId = asId(sel?.organization?.id);
      const nextBuId = asId(sel?.businessUnit?.id);
      const nextBrId = asId(sel?.branch?.id);

      const curOrgId = asId(selectedOrg?.id);
      const curBuId = asId(selectedUnit?.id);
      const curBrId = asId(selectedBranch?.id);

      const onlyMenuChanged =
        nextStep === step &&
        nextOrgId === curOrgId &&
        nextBuId === curBuId &&
        nextBrId === curBrId;

      if (onlyMenuChanged) {
        setMenuLocal(ui?.activeMenu || null);
        return;
      }

      if (!sel?.organization?.id) {
        resetLocal(false);
        applyStepLocal("organizations");
        return;
      }

      const orgList = organizations.length ? organizations : await fetchOrganizations();
      await hydrateFromStorageLocal(orgList);
    };

    window.addEventListener("panel:nav", onNav);
    return () => window.removeEventListener("panel:nav", onNav);
  }, [
    organizations,
    fetchOrganizations,
    hydrateFromStorageLocal,
    resetLocal,
    applyStepLocal,
    setMenuLocal,
    selectedOrg,
    selectedUnit,
    selectedBranch,
    step,
  ]);

  const handleOrganizationClick = useCallback(
    async (org) => {
      suppressNavRef.current = 5;

      setSelectedOrg(org);
      setSelectedUnit(null);
      setSelectedBranch(null);
      setBranches([]);
      setMenu(null);

      setPanelSelection("organization", { id: org.id, name: org.name });
      applyStep("business_units");

      const list = await fetchBusinessUnits(org);
      setBranches([]);

      if (!list.length) {
        await SweetAlert("error", {
          text: t("alerts.no_business_units") || "Esta organización no tiene unidades de negocio relacionadas.",
        });
      }
    },
    [applyStep, fetchBusinessUnits, t, setMenu]
  );

  const handleBusinessUnitClick = useCallback(
    async (unit) => {
      if (!selectedOrg) return;

      suppressNavRef.current = 5;

      setSelectedUnit(unit);
      setSelectedBranch(null);
      setMenu(null);

      setPanelSelection("businessUnit", { id: unit.id, name: unit.name });
      applyStep("branches");

      const list = await fetchBranches(selectedOrg, unit);

      if (!list.length) {
        await SweetAlert("error", {
          text: t("alerts.no_branches") || "Esta unidad de negocio no tiene sucursales relacionadas.",
        });
      }
    },
    [applyStep, fetchBranches, selectedOrg, t, setMenu]
  );

  const handleBranchClick = useCallback(
    (br) => {
      suppressNavRef.current = 5;

      setSelectedBranch(br);
      setMenu(null);
      setPanelSelection("branch", { id: br.id, name: br.name });
      applyStep("options");
    },
    [applyStep, setMenu]
  );

  const handleBusinessUnitAttached = useCallback(
    async (id) => {
      if (!selectedOrg) return;

      const res = await withLoading(() =>
        apiService.post("/organization/business-units/attach", {
          organization_id: selectedOrg.id,
          business_unit_id: id,
        })
      );
      if (!res) return;

      await handleOrganizationClick(selectedOrg);
    },
    [withLoading, selectedOrg, handleOrganizationClick]
  );

  const handleBranchAttached = useCallback(
    async (id) => {
      if (!selectedOrg || !selectedUnit) return;

      const res = await withLoading(() =>
        apiService.post("/branches/attach-to-organization-unit", {
          organization_id: selectedOrg.id,
          business_unit_id: selectedUnit.id,
          branch_id: id,
        })
      );
      if (!res) return;

      await handleBusinessUnitClick(selectedUnit);
    },
    [withLoading, selectedOrg, selectedUnit, handleBusinessUnitClick]
  );

  const renderRightActions = useMemo(() => {
    if (step === "organizations") {
      return (
        <div className="panel-step-actions-right">
          <Button
            type="button"
            className="btn-primary d-flex align-items-center btn-panel"
            icon={<i className="bi bi-building-add me-1" />}
            label={t("texts.create_organization", "Nueva organización")}
            onClick={() => setOrgModalOpen(true)}
            disabled={loading}
          />
        </div>
      );
    }

    if (step === "business_units" && selectedOrg) {
      return (
        <div className="panel-step-actions-right">
          <Button
            type="button"
            className="btn-outline-primary d-flex align-items-center"
            icon={<i className="bi bi-box-arrow-in-down me-1" />}
            label={t("texts.import_business_unit", "Importar unidad")}
            onClick={() => setBuImportOpen(true)}
            disabled={loading}
          />
          <Button
            type="button"
            className="btn-primary d-flex align-items-center"
            icon={<i className="bi bi-patch-plus me-1" />}
            label={t("texts.create_business_unit", "Nueva unidad")}
            onClick={() => setBuModalOpen(true)}
            disabled={loading}
          />
        </div>
      );
    }

    if (step === "branches" && selectedOrg && selectedUnit) {
      return (
        <div className="panel-step-actions-right">
          <Button
            type="button"
            className="btn-outline-primary d-flex align-items-center"
            icon={<i className="bi bi-box-arrow-in-down me-1" />}
            label={t("texts.import_branch", "Importar sucursal")}
            onClick={() => setBranchImportOpen(true)}
            disabled={loading}
          />
          <Button
            type="button"
            className="btn-primary d-flex align-items-center"
            icon={<i className="bi bi-building-add me-1" />}
            label={t("texts.create_branch", "Nueva sucursal")}
            onClick={() => setBranchModalOpen(true)}
            disabled={loading}
          />
        </div>
      );
    }

    return null;
  }, [step, selectedOrg, selectedUnit, t, loading]);

  return (
    <>
      <div className="panel-page">
        <div className="panel-page-inner" style={{ position: 'relative' }}>
          {loading && <ContentLoader />}

          <div className="panel-step-actions">
            <PanelBreadcrumb disabled={loading} />
            {renderRightActions}
          </div>

          {step === 'organizations' && <OrganizationGrid items={organizations} onSelect={handleOrganizationClick} />}

          {step === 'business_units' && <BusinessUnitGrid items={businessUnits} onSelect={handleBusinessUnitClick} />}

          {step === 'branches' && <BranchGrid items={branches} onSelect={handleBranchClick} />}

          {step === 'options' && (
            // <OptionsPage
            //   organization={selectedOrg}
            //   businessUnit={selectedUnit}
            //   branch={selectedBranch}
            //   activeMenu={activeMenu}
            //   onActiveMenuChange={setMenu}
            // />
            <FileExplorer organizationId={selectedOrg?.id ?? null} />
          )}
        </div>
      </div>

      {orgModalOpen && (
        <OrganizationCreateModal
          t={t}
          onClose={() => setOrgModalOpen(false)}
          onCreated={async () => {
            setOrgModalOpen(false);
            await fetchOrganizations();
          }}
        />
      )}

      {buModalOpen && (
        <BusinessUnitCreateModal
          t={t}
          onClose={() => setBuModalOpen(false)}
          onCreated={async (id) => {
            await handleBusinessUnitAttached(id);
          }}
        />
      )}

      {branchModalOpen && (
        <BranchCreateModal
          t={t}
          onClose={() => setBranchModalOpen(false)}
          onCreated={async (id) => {
            await handleBranchAttached(id);
          }}
        />
      )}

      {buImportOpen && (
        <ImportBusinessUnitModal
          t={t}
          onClose={() => setBuImportOpen(false)}
          organizationId={selectedOrg?.id || ''}
          onAttach={async (id) => {
            await handleBusinessUnitAttached(id);
            setBuImportOpen(false);
          }}
        />
      )}

      {branchImportOpen && (
        <ImportBranchModal
          t={t}
          onClose={() => setBranchImportOpen(false)}
          organizationId={selectedOrg?.id || ''}
          businessUnitId={selectedUnit?.id || ''}
          onAttach={async (id) => {
            await handleBranchAttached(id);
            setBranchImportOpen(false);
          }}
        />
      )}
    </>
  );
};

export default PanelPage;
