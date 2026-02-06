import { useCallback, useEffect, useState } from "react";
import apiService from "@/services/apiService.jsx";
import OperationDocumentsList from "./OperationDocumentsList.jsx";
import OperationDocumentUploadModal from "./OperationDocumentUploadModal.jsx";
import OperationDocumentPreviewModal from "./OperationDocumentPreviewModal.jsx";
import { loadModuleJson } from "@/../i18n/loader.js";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations.jsx";
import Button from "@/components/shared/Button.jsx";
import ConfirmAlert from "@/components/sweet/ConfirmAlert.jsx";
import SweetAlert from "@/components/sweet/SweetAlert.jsx";

const docsInFlight = new Map();
const docsCache = new Map();

const OperationDocumentsPanel = ({
  sectionName,
  permissions,
  operationId,
  isRectified,
  formMode,
  onLoaded,
}) => {
  const [texts, setTexts] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedRequired, setSelectedRequired] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");

  const canEdit = formMode !== "view";

  const loadTexts = useCallback(async () => {
    const languageId = await useModuleTranslations();
    const json = await loadModuleJson("operationDocuments", languageId);
    const base = json || {};
    setTexts({
      title: base.title || "",
      empty: base.empty || "",
      empty_list: base.empty_list || "",
      reload: base.reload || "",
      upload: base.upload || "",
      replace: base.replace || "",
      view: base.view || "",
      download: base.download || "",
      required: base.required || "",
      completed: base.completed || "",
      pending: base.pending || "",
      upload_title: base.upload_title || "",
      saving: base.saving || "",
      hint_pdf: base.hint_pdf || "",
      delete: base.delete || "",
      confirm_delete_title: base.confirm_delete_title || "",
      confirm_delete_text: base.confirm_delete_text || "",
      deleted_success: base.deleted_success || "",
      help: base.help || "",
    });
  }, []);

  const fetchDocuments = useCallback(
    async ({ force = false } = {}) => {
      if (!operationId) {
        setRows([]);
        if (typeof onLoaded === "function") onLoaded(true);
        return;
      }

      const cacheKey = String(operationId);

      if (!force && docsCache.has(cacheKey)) {
        setRows(docsCache.get(cacheKey) || []);
        if (typeof onLoaded === "function") onLoaded(true);
        return;
      }

      if (docsInFlight.has(cacheKey)) {
        setLoading(true);
        await docsInFlight.get(cacheKey);
        setLoading(false);
        if (docsCache.has(cacheKey)) setRows(docsCache.get(cacheKey) || []);
        if (typeof onLoaded === "function") onLoaded(true);
        return;
      }

      setLoading(true);

      const p = (async () => {
        const params = new URLSearchParams({ operation_id: String(operationId) });
        const res = await apiService.get(`/operation-documents/list-by-operation?${params}`);
        const data = res?.status && Array.isArray(res.data) ? res.data : [];
        docsCache.set(cacheKey, data);
      })();

      docsInFlight.set(cacheKey, p);

      try {
        await p;
      } finally {
        docsInFlight.delete(cacheKey);
        setLoading(false);
        setRows(docsCache.get(cacheKey) || []);
        if (typeof onLoaded === "function") onLoaded(true);
      }
    },
    [operationId, onLoaded]
  );

  useEffect(() => {
    loadTexts();
  }, [loadTexts]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const preview = async (doc, title) => {
    const r = await apiService.getBlob(`/operation-documents/view/${doc.id}`, { accept: "*/*" });
    if (!r?.ok) return;
    const url = URL.createObjectURL(r.data);
    setPreviewUrl(url);
    setPreviewTitle(title || texts?.view || "");
    setPreviewOpen(true);
  };

  const download = async (row) => {
    if (!row.operation_document_id) return;

    const r = await apiService.getBlob(
      `/operation-documents/download/${row.operation_document_id}`,
      { accept: "*/*" }
    );

    if (!r?.ok) return;

    const url = URL.createObjectURL(r.data);
    const filename =
      row.document?.name && row.document?.extension
        ? `${row.document.name}.${row.document.extension}`
        : "documento";

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const deleteDocument = async (row) => {
    if (!texts) return;

    const result = await ConfirmAlert({
      title: texts.confirm_delete_title || "",
      text: texts.confirm_delete_text || "",
    });

    if (!result.isConfirmed) return;

    const payload = { required_document_id: row.required_document_id };
    if (isRectified) payload.rectified_operation_id = operationId;
    else payload.operation_id = operationId;

    const res = await apiService.put("/operation-documents/delete", payload);

    if (res?.status) {
      await SweetAlert("success", { text: texts.deleted_success || "" });
      docsCache.delete(String(operationId));
      fetchDocuments({ force: true });
    }
  };

  const openUpload = (row) => {
    if (!canEdit) return;
    setSelectedRequired(row);
    setUploading(true);
  };

  const closeUpload = () => {
    setUploading(false);
    setSelectedRequired(null);
  };

  const afterUploaded = async () => {
    docsCache.delete(String(operationId));
    await fetchDocuments({ force: true });
    closeUpload();
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewTitle("");
    setPreviewOpen(false);
  };

  if (!texts) return null;

  if (!operationId) {
    return <div className="card br-10 shadow-sm mt-4 p-4 text-muted">{texts.empty}</div>;
  }

  return (
    <div className="card br-10 shadow-sm mt-4 border-0">
      <div className="card-header p-4 bg-white d-flex justify-content-between align-items-center">
        <div>
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-file-earmark-text" />
            <span className="fw-semibold">{texts.title}</span>
          </div>
          {texts.help && <small className="text-muted d-block mt-1">{texts.help}</small>}
        </div>

        <Button
          label={texts.reload}
          className="btn-outline-secondary btn-sm"
          icon={<i className="bi bi-arrow-clockwise" />}
          onClick={() => fetchDocuments({ force: true })}
        />
      </div>

      <div className="card-body p-4 br-15">
        <OperationDocumentsList
          rows={rows}
          loading={loading}
          canEdit={canEdit}
          texts={texts}
          onUploadClick={openUpload}
          onPreviewClick={(doc, title) => preview(doc, title)}
          onDownloadClick={download}
          onDeleteClick={deleteDocument}
        />
      </div>

      {uploading && selectedRequired && (
        <OperationDocumentUploadModal
          open={uploading}
          onClose={closeUpload}
          onUploaded={afterUploaded}
          requiredDocument={selectedRequired}
          operationId={operationId}
        />
      )}

      {previewOpen && previewUrl && (
        <OperationDocumentPreviewModal
          open={previewOpen}
          onClose={closePreview}
          url={previewUrl}
          title={previewTitle || texts.view}
        />
      )}
    </div>
  );
};

export default OperationDocumentsPanel;
