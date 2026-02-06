import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Section from "@/components/security/Section";
import MFileUploadModal from "@/modules/mfiles/components/MFileUploadModal";
import InventoryToolbar from "@/modules/inventory/components/InventoryToolbar";
import OperationEditPanel from "@/modules/inventory/components/OperationEditPanel";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { useInventoryOperation } from "@/modules/inventory/hooks/useInventoryOperation";
import OperationDocumentsPanel from "@/modules/inventory/components/OperationDocumentsPanel.jsx";

const InventoryPage = () => {
  const navigate = useNavigate();
  const [openUpload, setOpenUpload] = useState(false);
  const [titles, setTitles] = useState(null);

  useMemo(() => {
    let alive = true;
    (async () => {
      const languageId = useModuleTranslations();
      const json = await loadModuleJson("inventory", languageId);
      if (!alive) return;
      setTitles(json || {});
    })();
    return () => {
      alive = false;
    };
  }, []);

  const t = (key) => titles?.[key] || key;

  const redirectParam = useMemo(() => {
    try {
      const raw = localStorage.getItem("redirectParam");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const expected = useMemo(() => {
    const pedimento = redirectParam?.pedimento || "";
    const reference = redirectParam?.reference || "";
    return { pedimento, reference };
  }, [redirectParam]);

  const {
    operationId,
    title,
    endpointSave,
    initialData,
    loading,
    formRenderKey,
    bumpFormKey,
    refresh,
    hasTxt,
  } = useInventoryOperation({ t });

  return (
    <Section sectionName="inventory_main">
      {({ sectionName, permissions }) => (
        <div className="container-fluid py-3">
          <div className="row g-3">
            <div className="col-12">
              <InventoryToolbar
                title={title}
                operationId={operationId}
                loading={loading}
                onBack={() => navigate(-1)}
                onUpload={() => setOpenUpload(true)}
                hasTxt={hasTxt}
                labels={{
                  back: t("back"),
                  upload: t("upload_m_file"),
                  loading: t("loading"),
                  id: t("id"),
                  noSelected: t("no_operation_selected"),
                }}
              />
            </div>

            <div className="col-12">
              <OperationEditPanel
                t={t}
                operationId={operationId}
                loading={loading}
                initialData={initialData}
                endpointSave={endpointSave}
                formRenderKey={formRenderKey}
                onReset={bumpFormKey}
                onSubmitSuccess={refresh}
                sectionName={sectionName}
                permissions={permissions}
              />
            </div>

            <div className="col-12">
              <OperationDocumentsPanel operationId={operationId} formMode={formRenderKey} />
            </div>
          </div>

          {openUpload && !hasTxt && (
            <MFileUploadModal
              onClose={() => setOpenUpload(false)}
              onSaved={() => setOpenUpload(false)}
              sectionName={sectionName}
              permissions={permissions}
              operationId={operationId}
              pedimento={expected?.pedimento || ""}
              reference={expected?.reference || ""}
              expected={expected}
            />
          )}
        </div>
      )}
    </Section>
  );
};

export default InventoryPage;
