import React, { useEffect, useMemo, useState, useCallback } from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import Section from "@/components/security/Section";
import Button from "@/components/shared/Button";
import OperationsCreateModal from "@/modules/mfiles/pages/OperationsCreateModal";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { buildOperationsColumns } from "@/modules/mfiles/pages/OperationsColumns";

const getPath = (obj, path) =>
  String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

const formatTpl = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

const MFilesPage = () => {
  const [openCreate, setOpenCreate] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [tx, setTx] = useState({});
  const [headers, setHeaders] = useState({});

  let databyOrganization = JSON.parse(localStorage.getItem("panel_nav_v1")) || '';
  let organization = databyOrganization.selection.organization.id;
  let branch = databyOrganization.selection.branch.id;
  let businessUnit = databyOrganization.selection.businessUnit.id;
  const tableEndpoint = "/operations?organization_id="+organization+"&branch_id="+branch + "&business_unit_id="+businessUnit

  const t = useCallback(
    (key, varsOrFallback = undefined, maybeFallback = undefined) => {
      const raw = getPath(tx, key);
      if (typeof varsOrFallback === "object" && varsOrFallback !== null) {
        const fallback = typeof maybeFallback === "string" ? maybeFallback : key;
        const text = raw === undefined ? fallback : raw;
        return formatTpl(text, varsOrFallback);
      }
      const fallback = typeof varsOrFallback === "string" ? varsOrFallback : key;
      return raw === undefined ? fallback : raw;
    },
    [tx]
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const languageId = await useModuleTranslations();
      const mfiles = await loadModuleJson("mfiles", languageId);
      const opsHeaders = await loadModuleJson("operations", languageId, "headers");
      if (!alive) return;
      setTx(mfiles || {});
      setHeaders(opsHeaders || {});
    })();
    return () => {
      alive = false;
    };
  }, []);

  const columns = useMemo(() => buildOperationsColumns(headers || {}), [headers]);

  const handleOperationCreated = useCallback(() => {
    setRefresh((v) => v + 1);
  }, []);

  return (
    <Section sectionName="mfiles_main">
      {({ sectionName, permissions }) => (
        <>
          <DynamicCrudPage
            title={t("title", "M Files")}
            endpoint={tableEndpoint}
            columns={columns}
            sectionName={sectionName}
            permissions={permissions}
            modalSize="modal-xl"
            refresh={refresh}
            customActionButton={() => (
              <div className="d-flex gap-2">
                <Button
                  label={t("add_operation", "Agregar operación")}
                  onClick={() => setOpenCreate(true)}
                  className="btn-dark d-flex align-items-center gap-2 br-10"
                  icon={<i className="bi bi-plus-circle" />}
                  type="button"
                />
              </div>
            )}
          />

          {openCreate && (
            <OperationsCreateModal
              onClose={() => setOpenCreate(false)}
              onSaved={handleOperationCreated}
              sectionName={sectionName}
              permissions={permissions}
            />
          )}
        </>
      )}
    </Section>
  );
};

export default MFilesPage;
