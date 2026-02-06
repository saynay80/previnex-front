import React, { useEffect, useState, useRef } from "react";
import SweetAlert from "@/components/sweet/SweetAlert";
import ConfirmAlert from "@/components/sweet/ConfirmAlert";
import apiService from "@/services/apiService";
import ProgressBar from "@/components/shared/ProgressBar";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const FolderUpload = ({ transmissionId, skusExpected = [], onSuccess, onCancel }) => {
  const [texts, setTexts] = useState(null);
  const dropRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    (async () => {
      const langId = await useModuleTranslations();
      const messages = await loadModuleJson("transmission", langId, "messages");
      setTexts(messages);
    })();
  }, []);

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const items = Array.from(e.dataTransfer.items);
    const filePromises = [];

    for (const item of items) {
      const entry = item.webkitGetAsEntry?.();
      if (entry && entry.isDirectory) {
        filePromises.push(readDirectory(entry));
      }
    }

    const allFiles = (await Promise.all(filePromises)).flat();
    if (allFiles.length === 0) {
      return SweetAlert("warning", {
        title: texts["no-files-title"],
        text: texts["no-files-text"],
      });
    }

    const grouped = {};
    for (const file of allFiles) {
      const parts = file.fullPath.split("/");
      const sku = parts[1] || "UNKNOWN";
      if (!grouped[sku]) grouped[sku] = [];
      grouped[sku].push(file.file);
    }

    const missing = skusExpected.filter((sku) => !grouped[sku]);
    let allowPartial = true;

    if (missing.length > 0) {
      const confirm = await ConfirmAlert({
        title: texts["incomplete-skus-title"],
        text: `${texts["incomplete-skus-text"]}\n${missing.join(", ")}`,
      });

      if (!confirm.isConfirmed) {
        return SweetAlert("info", {
          title: texts["upload-cancelled"],
          text: texts["user-cancelled-upload"],
        });
      }

      allowPartial = true;
    }

    const skuChunks = chunkObject(grouped, 10);
    setIsUploading(true);
    setProgress(0);

    for (let i = 0; i < skuChunks.length; i++) {
      if (!allowPartial && i === skuChunks.length - 1) break;

      const formData = new FormData();
      const chunk = skuChunks[i];

      Object.entries(chunk).forEach(([sku, images]) => {
        images.forEach((img) => {
          formData.append(`images[${sku}][]`, img);
        });
      });

      if (i === skuChunks.length - 1 && missing.length === 0) {
        formData.append("finished", "true");
      }

      const res = await apiService.postMultipart(`/transmissions/upload/${transmissionId}`, formData);
      if (!res.status) {
        setIsUploading(false);
        return SweetAlert("error", {
          title: texts["upload-error"],
          text: res.message,
        });
      }

      setProgress(Math.round(((i + 1) / skuChunks.length) * 100));
    }

    SweetAlert("success", {
      title: texts["upload-complete"],
      text: texts["images-saved"],
    });

    setIsUploading(false);
    setProgress(0);
    onSuccess?.(Object.keys(grouped));
    window.location.href = "/transmissions";
  };

  const readDirectory = (directoryEntry) => {
    return new Promise((resolve) => {
      const dirReader = directoryEntry.createReader();
      const entries = [];

      const readEntries = () => {
        dirReader.readEntries(async (results) => {
          if (!results.length) {
            const fileList = await Promise.all(
              entries
                .filter((entry) => entry.isFile)
                .map(
                  (entry) =>
                    new Promise((res) => {
                      entry.file((file) => {
                        res({ file, fullPath: entry.fullPath });
                      });
                    })
                )
            );
            resolve(fileList);
          } else {
            entries.push(...results);
            readEntries();
          }
        });
      };

      readEntries();
    });
  };

  const chunkObject = (obj, size) => {
    const keys = Object.keys(obj);
    const chunks = [];

    for (let i = 0; i < keys.length; i += size) {
      const chunk = {};
      keys.slice(i, i + size).forEach((key) => {
        chunk[key] = obj[key];
      });
      chunks.push(chunk);
    }

    return chunks;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const cancelUpload = () => {
    setIsUploading(false);
    setProgress(0);
    onCancel?.();
  };

  if (!texts) return null;

  return (
    <>
      {isUploading && <ProgressBar progress={progress} />}
      {!isUploading && (
        <div className="d-flex align-items-center gap-2 w-100">
          <div
            ref={dropRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            title={texts["drag-folders-here"]}
            className={`position-relative d-flex flex-column justify-content-center align-items-center rounded text-center w-100 ${
              isDragging ? "border-primary bg-light" : "bg-white"
            }`}
            style={{
              height: 120,
              border: "1px dashed #999",
              cursor: "pointer",
            }}
          >
            <i className="bi bi-upload fs-2 text-primary mb-2" />
            <span className="text-muted">{texts["drag-folders-here"]}</span>
  
            <button
              onClick={cancelUpload}
              className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
              title="Cancelar subida"
              style={{ padding: "2px 6px", fontSize: "0.75rem", lineHeight: "1rem" }}
            >
              <i className="bi bi-x" />
            </button>
          </div>
        </div>
      )}
    </>
  );
  
};

export default FolderUpload;
