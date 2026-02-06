import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import SweetAlert from "@/components/sweet/SweetAlert";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

function Dropzone({
  mimeTypesAccepted = null,
  maxFiles = null,
  onUploaded,
  onFilesSelected
}) {
  const [files, setFiles] = useState([]);
  const [texts, setTexts] = useState(null);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("dropzone", languageId);
      setTexts(json.dropzone.messages);
    })();
  }, []);

  useEffect(() => {
    if (typeof onUploaded === 'function') {
      onUploaded(files);
    }
  }, [files, onUploaded]);

  const ERROR_MESSAGES = {
    "file-invalid-type": () => texts?.["invalid-type"],
    "too-many-files": () =>
      maxFiles === 1
        ? texts?.["too-many-files"]?.replace("{max}", "1")
        : texts?.["too-many-files"]?.replace("{max}", maxFiles),
  };

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (typeof onFilesSelected === 'function') {
        onFilesSelected(acceptedFiles);
      }

      setFiles((prev) => {
        const updated = [...prev, ...acceptedFiles];
        return updated;
      });
      if (typeof onFilesSelected === "function") {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected]
  );

  const { fileRejections, getRootProps, getInputProps, isDragActive } =
    useDropzone({
      onDrop,
      ...(maxFiles && { maxFiles }),
      ...(mimeTypesAccepted && { accept: mimeTypesAccepted }),
    });

  useEffect(() => {
    if (typeof onUploaded === "function") {
      onUploaded(files);
    }
  }, [files, onUploaded]);

  useEffect(() => {
    if (fileRejections.length > 0 && texts) {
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
                  .map((error) => `<li>${ERROR_MESSAGES[error.code]()}</li>`)
                  .join("")}
              </ul>
            </div>
          </div>
        `;
      });

      SweetAlert("error", {
        title: texts["error-title"],
        html: errorsHTML,
      });
    }
  }, [fileRejections, texts]);

  if (!texts) return null;

  const showDropzone = files.length === 0;
  const rootProps = getRootProps();

  return (
    <section className="p-2 w-100">
      {showDropzone && (
        <div
          {...rootProps}
          className={`w-100 rounded-4 mb-3 text-center d-flex flex-column flex-md-row align-items-center justify-content-center gap-3 p-3 p-md-4 ${
            isDragActive
              ? "bg-primary bg-opacity-10 border-primary"
              : "bg-light border-secondary"
          } border border-2`}
          style={{ borderStyle: "dashed" }}
        >
          <input {...getInputProps()} />
          <div className="text-center">
            <p className="fw-bold m-0">
              {isDragActive ? texts.drop : texts.drag}
            </p>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-2 w-100">
          {files.map((file) => (
            <div
              key={`${file.path || file.name}-${file.size}`}
              className="border rounded-3 p-2 mb-2 d-flex justify-content-between"
            >
              <span className="text-truncate">{file.name}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => setFiles([])}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Dropzone;
