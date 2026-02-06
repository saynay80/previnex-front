import { useCallback, useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import Dropzone from "@/components/shared/Dropzone";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import apiService from "@/services/apiService";
import { showLoader, hideLoader } from "@/components/global/globalLoader";

const OperationDocumentUploadModal = ({
  open,
  onClose,
  onUploaded,
  requiredDocument,
  operationId,
  isRectified,
  useMaritimeApi = false,
}) => {
  const [texts, setTexts] = useState(null);
  const [files, setFiles] = useState([]);

  const loadTexts = useCallback(async () => {
    const languageId = await useModuleTranslations();
    const json = await loadModuleJson("operationDocuments", languageId);
    const base = json || {};
    setTexts({
      title:
        base.upload_title ||
        base.title ||
        "" + (requiredDocument?.name ? `: ${requiredDocument.name}` : ""),
      upload_title: base.upload_title || "",
      saving: base.saving || "",
      hint_pdf: base.hint_pdf || "",
    });
  }, [requiredDocument]);

  useEffect(() => {
    if (open) {
      setFiles([]);
      loadTexts();
    }
  }, [open, loadTexts]);

  const handleUploadedFiles = (fileList) => {
    setFiles(fileList || []);
  };

  const handleSave = async () => {
    if (!files.length || !operationId || !requiredDocument) return;

    showLoader();
    try {
      const formData = new FormData();
      formData.append("required_document_id", requiredDocument.id);
      formData.append("file", files[0]);

      if (isRectified) {
        formData.append("rectified_operation_id", operationId);
        formData.append("is_rectified", "1");
      } else {
        formData.append("operation_id", operationId);
        formData.append("is_rectified", "0");
      }

      const endpoint = useMaritimeApi
        ? "/maritime-operation-documents/create"
        : "/operation-documents/create";

      await apiService.postMultipart(endpoint, formData);

      if (typeof onUploaded === "function") {
        await onUploaded();
      }

      onClose();
    } finally {
      hideLoader();
    }
  };

  if (!open || !texts) return null;

  const title =
    texts.upload_title && requiredDocument?.name
      ? `${texts.upload_title}: ${requiredDocument.name}`
      : texts.upload_title || texts.title;

  return (
    <Modal
      id="op-doc-upload"
      title={title}
      onClose={onClose}
      onSave={handleSave}
      size="modal-lg"
    >
      <div className="d-flex flex-column gap-3">
        {texts.hint_pdf && (
          <div className="small text-muted">{texts.hint_pdf}</div>
        )}

        <Dropzone
          maxFiles={1}
          accept={{ "application/pdf": [".pdf"] }}
          onUploaded={handleUploadedFiles}
        />

        {files.length > 0 && (
          <div className="rounded-4 border bg-light px-3 py-2 d-flex justify-content-between align-items-center small mt-2">
            <div className="d-flex align-items-center gap-2 text-truncate">
              <i className="bi bi-filetype-pdf text-danger fs-5" />
              <span className="text-truncate" title={files[0].name}>
                {files[0].name}
              </span>
            </div>
            <span className="text-muted">
              {(files[0].size / 1024).toFixed(1)} KB
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OperationDocumentUploadModal;
