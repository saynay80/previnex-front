import { useState, useCallback, useEffect, useMemo } from "react";
import { useDropzone } from "react-dropzone";
import SweetAlert from "@/components/sweet/SweetAlert";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { normalizeMFileName } from "@/modules/mfiles/utils/mfileFormat";

const FALLBACK_TEXTS = {
  drag: "Drag and drop a file here, or click to select",
  drop: "Drop the file here…",
  "hint-single": "Only one file is allowed.",
  "hint-multiple": "Up to {max} files are allowed.",
  "selected-files-title": "Selected files",
  "error-title": "Upload error",
  "invalid-type": "Invalid file type.",
  "too-many-files": "Too many files (max {max}).",
};

function Dropzone({ mimeTypesAccepted = null, maxFiles = 1, onUploaded, resetKey = "", onClear = null }) {
  const [files, setFiles] = useState([]);
  const [texts, setTexts] = useState(FALLBACK_TEXTS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("mfiles", languageId);

      const fromJson =
        json?.dropzone?.messages ||
        json?.dropzone ||
        json?.mfiles?.dropzone?.messages ||
        json?.mfiles?.dropzone ||
        null;

      if (!mounted) return;

      setTexts((prev) => ({
        ...prev,
        ...(fromJson || {}),
      }));
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setFiles([]);
    if (typeof onUploaded === "function") onUploaded([]);
  }, [resetKey, onUploaded]);

  const ERROR_MESSAGES = useMemo(() => {
    return {
      "file-invalid-type": () => texts?.["invalid-type"] || FALLBACK_TEXTS["invalid-type"],
      "too-many-files": () => {
        const tpl = texts?.["too-many-files"] || FALLBACK_TEXTS["too-many-files"];
        return tpl.replace("{max}", String(maxFiles || 0));
      },
    };
  }, [texts, maxFiles]);

  const onDrop = useCallback(
    (acceptedFiles) => {
      setFiles(() => {
        const updated = maxFiles === 1 ? acceptedFiles.slice(0, 1) : acceptedFiles;
        if (typeof onUploaded === "function") onUploaded(updated);
        return updated;
      });
    },
    [onUploaded, maxFiles]
  );

  const { fileRejections, getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    ...(maxFiles ? { maxFiles } : {}),
    ...(mimeTypesAccepted ? { accept: mimeTypesAccepted } : {}),
  });

  useEffect(() => {
    if (!fileRejections?.length) return;

    const reasons = fileRejections.map((file) => ({
      errors: file.errors,
      fileName: file.file.name,
    }));

    let errorsHTML = "";
    reasons.forEach((file) => {
      errorsHTML += `
        <div class="card mb-2 border-0 shadow-sm">
          <div class="card-body p-3">
            <p class="fw-bold mb-2">${file.fileName}</p>
            <ul class="mb-0 ps-3">
              ${file.errors
                .map((error) => {
                  const msgFn = ERROR_MESSAGES?.[error.code];
                  const msg = (msgFn ? msgFn() : error.message) || error.message;
                  return `<li>${msg}</li>`;
                })
                .join("")}
            </ul>
          </div>
        </div>
      `;
    });

    SweetAlert("error", {
      title: texts?.["error-title"] || FALLBACK_TEXTS["error-title"],
      html: errorsHTML,
    });
  }, [fileRejections, texts, ERROR_MESSAGES]);

  const formatSize = (sizeInBytes) => {
    if (!sizeInBytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(sizeInBytes) / Math.log(k));
    const formatted = parseFloat((sizeInBytes / Math.pow(k, i)).toFixed(2));
    return `${formatted} ${sizes[i]}`;
  };

  const clearAll = () => {
    setFiles([]);
    if (typeof onUploaded === "function") onUploaded([]);
    if (typeof onClear === "function") onClear();
  };

  const showDropzone = files.length === 0;

  return (
    <section className="p-2 w-100">
      {showDropzone && (
        <div
          {...getRootProps()}
          className={`w-100 rounded-4 mb-3 text-center d-flex flex-column flex-md-row align-items-center justify-content-center gap-3 p-3 p-md-4 ${
            isDragActive ? "bg-primary bg-opacity-10 border-primary" : "bg-light border-secondary"
          } border border-2`}
          style={{ borderStyle: "dashed", transition: "all 0.2s ease-in-out" }}
        >
          <input {...getInputProps()} />
          <div
            className="d-flex align-items-center justify-content-center rounded-circle bg-white shadow-sm"
            style={{ width: 56, height: 56 }}
          >
            <i className={`bi ${isDragActive ? "bi-cloud-arrow-down" : "bi-cloud-arrow-up"} fs-4 text-primary`}></i>
          </div>

          <div className="text-center text-md-start">
            <p className="m-0 fw-bold fs-6">{isDragActive ? (texts?.drop || FALLBACK_TEXTS.drop) : (texts?.drag || FALLBACK_TEXTS.drag)}</p>
            {maxFiles ? (
              <p className="m-0 text-muted small">
                {maxFiles === 1
                  ? (texts?.["hint-single"] || FALLBACK_TEXTS["hint-single"])
                  : (texts?.["hint-multiple"] || FALLBACK_TEXTS["hint-multiple"]).replace("{max}", String(maxFiles))}
              </p>
            ) : null}
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-2 w-100">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-semibold small text-uppercase text-muted">{texts?.["selected-files-title"] || FALLBACK_TEXTS["selected-files-title"]}</span>
            <span className="badge bg-primary-subtle text-primary-emphasis">{files.length}</span>
          </div>

          <div className="d-flex flex-column gap-2 w-100">
            {files.map((file) => (
              <div
                key={`${file.path || file.name}-${file.size}`}
                className="rounded-4 border bg-white shadow-sm px-3 py-2 d-flex flex-column flex-sm-row gap-2 justify-content-between align-items-start align-items-sm-center w-100"
              >
                <div className="d-flex align-items-center gap-3 w-100">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 flex-shrink-0"
                    style={{ width: 36, height: 36 }}
                  >
                    <i className="bi bi-file-earmark-text text-primary fs-6"></i>
                  </div>

                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <p className="fw-semibold m-0 text-truncate" title={file.name}>
                      {normalizeMFileName(file.name)}
                    </p>

                    <p className="text-muted m-0 small d-flex flex-wrap align-items-center gap-1" style={{ fontSize: "12px" }}>
                      <span>{formatSize(file.size)}</span>
                      {file.type ? (
                        <>
                          <span className="text-muted">•</span>
                          <span className="badge bg-light text-muted border text-truncate">{file.type}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger rounded-circle d-flex align-items-center justify-content-center mt-2 mt-sm-0"
                  style={{ width: 30, height: 30 }}
                  onClick={clearAll}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default Dropzone;
