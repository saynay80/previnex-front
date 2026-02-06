import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import Section from "@/components/security/Section";
import MaritimeOperationsCreateModal from "./modals/MaritimeOperationsCreateModal";
import makeMaritimeOperationsColumns from "./MaritimeOperationsColumns";
import MaritimeRectifiedListModal from "./modals/MaritimeRectifiedListModal";
import Button from "@/components/shared/Button";
import SweetAlert from "@/components/sweet/SweetAlert";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import apiService from "@/services/apiService";
import { showLoader, hideLoader } from "@/components/global/globalLoader";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("maritime_operations", languageId);
const t = (key) => titles?.labels?.[key] || titles?.[key] || key;

const MaritimeOperationsPage = () => {
  const navigate = useNavigate();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [rectifyData, setRectifyData] = useState(null);
  const [rectifiedListFor, setRectifiedListFor] = useState(null);
  const fetchDataRef = useRef(null);

  const tableEndpoint = "/maritime-operations";

  const handleSaved = () => {
    setShowCreateModal(false);
    setRefresh((v) => !v);
  };

  const handleRectifyClick = (rowOriginal) => {
    setRectifyData(rowOriginal);
  };

  const handleViewRectifiedClick = (rowOriginal) => {
    setRectifiedListFor(rowOriginal);
  };

  const columns = useMemo(
    () =>
      makeMaritimeOperationsColumns(
        handleRectifyClick,
        handleViewRectifiedClick,
        () => fetchDataRef.current
      ),
    []
  );

  const handleRectifySaved = async (res) => {
    showLoader();
    try {
      const server = res?.data?.data || res?.data || {};
      let rectifiedId = server?.id;
      const master = server?.master_bl ?? rectifyData?.master_bl;
      const house = server?.house_bl ?? rectifyData?.house_bl;
      const guideLabel = house || master || `#${rectifiedId || rectifyData?.id}`;
      let status_id = server?.operation_status_id ?? 2;

      if (!rectifiedId && rectifyData?.id) {
        const r = await apiService.get(
          `/maritime-operations/show/rectify/${rectifyData.id}?latest=1`
        );
        const last = Array.isArray(r?.data?.data)
          ? r.data.data[0]
          : r?.data?.data;
        rectifiedId = last?.id ?? rectifiedId;
        status_id = last?.operation_status_id ?? status_id;
      }

      if (!rectifiedId) {
        hideLoader();
        await SweetAlert("error", {
          text: "No se pudo obtener el ID del rectificado creado."
        });
        return;
      }

      setRectifyData(null);
      setRefresh((v) => !v);

      localStorage.setItem(
        "redirectParam",
        JSON.stringify({
          operation_id: rectifiedId,
          guide: guideLabel,
          operation_status_id: status_id,
          traffic_type_id: 1,
          is_rectified: true,
          rectified: true,
          rectify_base: "operation"
        })
      );
      navigate("/maritime-operations-manifest");
    } catch {
      hideLoader();
      await SweetAlert("error", {
        text: "Ocurrió un problema al procesar la rectificación."
      });
    } finally {
      hideLoader();
    }
  };

  return (
    <Section sectionName="maritime_operations_main">
      {({ sectionName, permissions }) => (
        <>
          <DynamicCrudPage
            title={t("title") || "Operaciones marítimas"}
            modalSize="modal-xl"
            endpoint={tableEndpoint}
            columns={columns}
            sectionName={sectionName}
            permissions={permissions}
            refresh={refresh}
            customActionButton={() => (
              <Button
                label={t("new_maritime_operation") || "Nueva operación marítima"}
                className="btn-dark d-flex align-items-center gap-2 br-10"
                icon={<i className="bi bi-plus-circle" />}
                onClick={() => setShowCreateModal(true)}
              />
            )}
            customPageButtons={[
              ({ fetchData }) => {
                if (typeof fetchData === "function") {
                  fetchDataRef.current = fetchData;
                }
                return null;
              }
            ]}
          />

          {showCreateModal && (
            <MaritimeOperationsCreateModal
              onClose={() => setShowCreateModal(false)}
              onSaved={handleSaved}
              sectionName={sectionName}
              permissions={permissions}
            />
          )}

          {rectifyData && (
            <MaritimeOperationsCreateModal
              titleOverride={t("rectify") || "Rectificar operación marítima"}
              mode="rectify"
              initialData={rectifyData}
              rectifyBase="operation"
              onClose={() => setRectifyData(null)}
              onSaved={handleRectifySaved}
              sectionName={sectionName}
              permissions={permissions}
            />
          )}

          {rectifiedListFor && (
            <MaritimeRectifiedListModal
              parentOperation={rectifiedListFor}
              onClose={() => setRectifiedListFor(null)}
            />
          )}
        </>
      )}
    </Section>
  );
};

export default MaritimeOperationsPage;
