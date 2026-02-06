import React, { useMemo, useState, useEffect, useCallback } from "react";
import Modal from "@/components/shared/Modal";
import Dropzone from "@/modules/mfiles/shared/Dropzone";
import SweetAlert from "@/components/sweet/SweetAlert";
import useMFileParser from "@/modules/mfiles/hooks/useMFileParser";
import MFilePackagesPreview from "@/modules/mfiles/components/MFilePackagesPreview";
import { normalizeMFileName } from "@/modules/mfiles/utils/mfileFormat";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const SAVE_ENDPOINT = "/mfiles/store";

const getPath = (obj, path) =>
  String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce(
      (acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined),
      obj
    );

const formatTpl = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

const build503Guides = (g, expectedRef) => {
  const codes503 = Array.isArray(g?.codes?.["503"]) ? g.codes["503"] : [];

  const all = codes503
    .map((r) => ({
      referencia: String(r?.referencia || ""),
      referencia_raw: String(r?.referencia_raw || ""),
      referencia_source: String(r?.referencia_source || ""),
    }))
    .filter((x) => x.referencia || x.referencia_raw);

  const normalizeRef = (v) =>
    String(v || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase();

  const exp = expectedRef ? normalizeRef(expectedRef) : "";

  const main =
    (exp
      ? all.find(
          (x) =>
            normalizeRef(x?.referencia || x?.referencia_raw || "") === exp
        )
      : null) ||
    all.find(
      (x) => String(x?.referencia_source || "").toUpperCase() === "M"
    ) ||
    all[0] ||
    null;

  const mainRef = main
    ? normalizeRef(main.referencia || main.referencia_raw || "")
    : "";

  const extras = all
    .map((x) => normalizeRef(x?.referencia || x?.referencia_raw || ""))
    .filter(Boolean)
    .filter((x) => x !== mainRef);

  return {
    main: main
      ? {
          referencia: mainRef,
          referencia_source:
            String(main.referencia_source || "").toUpperCase() || "UNK",
        }
      : null,
    extras,
  };
};

export default function MFileUploadModal({
  onClose,
  onSaved,
  expected = null,
  operationId = null,
  pedimento = null,
  reference = null,
}) {
  const [tx, setTx] = useState({});
  const t = useCallback(
    (key, varsOrFallback = undefined, maybeFallback = undefined) => {
      const raw = getPath(tx, key);

      if (typeof varsOrFallback === "object" && varsOrFallback !== null) {
        const fallback =
          typeof maybeFallback === "string" ? maybeFallback : key;
        const text = raw === undefined ? fallback : raw;
        return formatTpl(text, varsOrFallback);
      }

      const fallback =
        typeof varsOrFallback === "string" ? varsOrFallback : key;
      return raw === undefined ? fallback : raw;
    },
    [tx]
  );

  useEffect(() => {
    let alive = true;

    (async () => {
      const languageId = await useModuleTranslations(true);
      const json = await loadModuleJson("mfiles", languageId);
      if (!alive) return;
      setTx(json || {});
    })();

    return () => {
      alive = false;
    };
  }, []);

  const [files, setFiles] = useState([]);
  const [resetKey, setResetKey] = useState("");
  const [saving, setSaving] = useState(false);

  const expectedFromProps = useMemo(
    () => ({ pedimento: pedimento || "", reference: reference || "" }),
    [pedimento, reference]
  );

  const expectedFromStorage = useMemo(() => {
    try {
      const raw = localStorage.getItem("redirectParam");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return {
        pedimento: parsed?.pedimento || "",
        reference: parsed?.reference || "",
      };
    } catch {
      return null;
    }
  }, []);

  const expectedFinal = useMemo(() => {
    const p = expected || expectedFromProps;
    const pHas =
      (p?.pedimento && String(p.pedimento).trim()) ||
      (p?.reference && String(p.reference).trim());
    if (pHas) return p;

    const sHas =
      (expectedFromStorage?.pedimento &&
        String(expectedFromStorage.pedimento).trim()) ||
      (expectedFromStorage?.reference &&
        String(expectedFromStorage.reference).trim());
    return sHas ? expectedFromStorage : null;
  }, [expected, expectedFromProps, expectedFromStorage]);

  const expectedRef = useMemo(
    () => String(expectedFinal?.reference || "").trim(),
    [expectedFinal]
  );

  const { loading, error, parsed, clear } = useMFileParser(
    files,
    expectedFinal
  );

  const hasFile = !!files?.length;

  const fileName = useMemo(() => {
    const f = files?.[files.length - 1];
    return f ? normalizeMFileName(f.name) : "";
  }, [files]);

  const handleUploaded = (uploaded) => {
    setFiles(uploaded || []);
  };

  const handleClear = () => {
    setFiles([]);
    setResetKey(String(Date.now()));
    clear();
  };

  const showInvalidNameWarning = () => {
    const f = files?.[files.length - 1];
    if (!f) return false;
    const name = String(f.name || "");
    return !name.includes(".");
  };

  const stripRaw = (obj) => {
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(stripRaw);
    const out = {};
    Object.entries(obj).forEach(([k, v]) => {
      if (k === "raw") return;
      out[k] = stripRaw(v);
    });
    return out;
  };

  const base64Utf8 = (text) => {
    const bytes = new TextEncoder().encode(String(text ?? ""));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  };

  const buildFilesBase64Payload = () => {
    const pedimentos = parsed?.meta?.pedimentos || [];
    const allPackages = parsed?.packages || [];

    const filesPayload = pedimentos.map((ped) => {
      const g = parsed?.generalByPedimento?.[ped] || {};
      const codes = g?.codes || {};
      const packages = allPackages.filter(
        (p) => String(p?.pedimento || "") === String(ped)
      );

      const { main, extras } = build503Guides(g, expectedRef);

      const payload = {
        fileName: fileName || parsed?.meta?.fileName || "",
        pedimento: String(ped || ""),
        operation_id: operationId ? String(operationId) : "",
        "500": codes?.["500"] || [],
        "501": g?.header501 ? { ...g.header501 } : null,
        "502": codes?.["502"] || [],
        "503":
          main ||
          (g?.referencia
            ? {
                referencia: String(g.referencia),
                referencia_source: String(g.referencia_source || ""),
              }
            : null),
        "503_extra_guides": extras,
        "504": codes?.["504"] || [],
        "505": codes?.["505"] || [],
        "506": codes?.["506"] || [],
        "507": codes?.["507"] || [],
        "508": codes?.["508"] || [],
        "509": codes?.["509"] || [],
        "510": codes?.["510"] || [],
        "511": codes?.["511"] || [],
        partidas: packages.map((p) => ({
          secuencia: String(p?.secuencia || ""),
          referencia: String(p?.referencia || ""),
          referencia_source: String(p?.referencia_source || ""),
          "551": p?.records?.["551"] || [],
          "552": p?.records?.["552"] || [],
          "553": p?.records?.["553"] || [],
          "554": p?.records?.["554"] || [],
          "555": p?.records?.["555"] || [],
          "556": p?.records?.["556"] || [],
          "557": p?.records?.["557"] || [],
          "558": p?.records?.["558"] || [],
        })),
      };

      const clean = stripRaw(payload);
      const json = JSON.stringify(clean);

      return {
        pedimento: String(ped || ""),
        referencia: String(main?.referencia || g?.referencia || ""),
        file_name: String(payload.fileName || ""),
        payload_format: "mfile-json-v2-551-558-full",
        base64_data: base64Utf8(json),
      };
    });

    return {
      file_name: fileName || parsed?.meta?.fileName || "",
      operation_id: operationId ? String(operationId) : "",
      files: filesPayload.filter((f) => f.pedimento && f.base64_data),
    };
  };

const handleSave = async () => {
  if (saving || loading) return;

  if (!parsed?.packages?.length) {
    SweetAlert("warning", {
      title: t("upload.alerts.no_packages.title", "No packages"),
      text: t(
        "upload.alerts.no_packages.text",
        "No packages were detected to be saved."
      ),
    });
    return;
  }

  try {
    setSaving(true);

    const payload = buildFilesBase64Payload();
    const res = await apiService.post(SAVE_ENDPOINT, payload);

    if (res?.expired || res?.status === false) {
      SweetAlert("error", {
        title: t("upload.alerts.save_failed.title", "Save failed"),
        text:
          res?.message ||
          t(
            "upload.alerts.save_failed.text",
            "An error occurred while saving."
          ),
      });
      return;
    }

    const processed = res?.data?.processed?.length || 0;
    const failed = res?.data?.failed?.length || 0;

    SweetAlert("success", {
      title: t(
        "upload.alerts.mfile_created.title",
        "Archivo M creado correctamente"
      ),
      text: t(
        "upload.alerts.mfile_created.text",
        { processed, failed },
        `Procesados: ${processed} | Fallidos: ${failed}`
      ),
    }).then(() => {
      onSaved?.(res);
      onClose?.();
      window.location.reload();
    });
  } catch {
    SweetAlert("error", {
      title: t("upload.alerts.save_failed.title", "Save failed"),
      text: t(
        "upload.alerts.unexpected_save_error.text",
        "Unexpected error while saving."
      ),
    });
  } finally {
    setSaving(false);
  }
};


  return (
    <Modal
      title={t("upload.modal.title", "Upload M File")}
      onClose={onClose}
      hideSaveButton={true}
      size="modal-xl"
      customButtons={[
        {
          label: saving
            ? t("upload.buttons.saving", "Saving...")
            : t("upload.buttons.save", "Save"),
          className: "btn-success d-flex align-items-center gap-2",
          icon: saving ? (
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            ></span>
          ) : (
            <i className="bi bi-save"></i>
          ),
          onClick: handleSave,
          disabled: loading || saving || !parsed?.packages?.length,
        },
        {
          label: t("upload.buttons.clear", "Clear"),
          className: "btn-outline-secondary d-flex align-items-center gap-2",
          icon: <i className="bi bi-eraser"></i>,
          onClick: handleClear,
          disabled: loading || saving,
        },
      ]}
    >
      <div
        className="w-100"
        style={{ maxHeight: "70vh", overflowY: "auto", paddingRight: 6 }}
      >
        <div className="rounded-4 border bg-white shadow-sm p-3 mb-3">
          <div className="d-flex flex-column gap-2">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary-subtle text-primary-emphasis">
                  {t("upload.step1.badge", "1) File selection")}
                </span>
                {fileName ? (
                  <span className="badge bg-dark">{fileName}</span>
                ) : null}
              </div>
              {showInvalidNameWarning() ? (
                <span className="badge bg-warning text-dark">
                  {t(
                    "upload.step1.no_extension",
                    "No extension: treated as .txt"
                  )}
                </span>
              ) : null}
            </div>

            <span className="text-muted" style={{ fontSize: 12 }}>
              {t(
                "upload.step1.hint",
                'After loading a file, the dropzone is hidden. Use "Clear" to load another file.'
              )}
            </span>
          </div>

          <div className="mt-2">
            {!hasFile ? (
              <Dropzone
                maxFiles={1}
                onUploaded={handleUploaded}
                resetKey={resetKey}
                onClear={handleClear}
              />
            ) : (
              <div className="alert alert-light border rounded-4 mb-0 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-check-circle text-success"></i>
                  <span className="fw-semibold">
                    {t("upload.step1.file_loaded", "File loaded")}
                  </span>
                  {fileName ? (
                    <span className="text-muted" style={{ fontSize: 13 }}>
                      {fileName}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-4"
                  onClick={handleClear}
                  disabled={loading || saving}
                >
                  {t(
                    "upload.step1.clear_and_load_another",
                    "Clear and load another"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-4 border-0">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span className="badge bg-primary-subtle text-primary-emphasis">
              {t("upload.step2.badge", "2) Detected packages")}
            </span>
            {parsed?.meta?.packagesCount ? (
              <span className="badge bg-success">
                {t(
                  "upload.step2.packages_badge",
                  { count: parsed.meta.packagesCount },
                  `${parsed.meta.packagesCount} package${
                    parsed.meta.packagesCount === 1 ? "" : "s"
                  }`
                )}
              </span>
            ) : null}
          </div>

          <MFilePackagesPreview
            loading={loading}
            error={error}
            parsed={parsed}
          />
        </div>
      </div>
    </Modal>
  );
}
