import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import { OptionsRepo } from "@/utils/optionsRepo";
import { endpointToFile } from "@/utils/endpointToFile";
import { buildMaps, isDifferent } from "@/utils/optionsSnapshot";
import { useExcelMapper } from "@/hooks/global/useExcelMapper";
import { generateExcelTemplate } from "@/utils/excelTemplate";
import Dropzone from "@/components/shared/Dropzone";

const ExcelUploadModal = ({
  moduleKey,
  fields,
  createEndpoint,
  onClose,
  onImported,
  jsonExample,
}) => {
  const [loading, setLoading] = useState(false);
  const [dropzoneKey, setDropzoneKey] = useState(0);
  const { mapRows } = useExcelMapper();

  const fetchSelectsAndSnapshot = async () => {
    const selects = fields.filter((f) => f.type === "select" && f.endpoint);
    const results = await Promise.allSettled(
      selects.map((f) => apiService.get(f.endpoint))
    );

    for (let i = 0; i < selects.length; i++) {
      const f = selects[i];
      const r = results[i];

      const opts =
        r.status === "fulfilled"
          ? Array.isArray(r.value)
            ? r.value
            : Array.isArray(r.value?.data)
            ? r.value.data
            : []
          : [];

      const maps = buildMaps(
        opts,
        f.snapshotLabelKey || "name",
        f.snapshotValueKey || "id"
      );

      const file = endpointToFile(f.endpoint);
      const prev = await OptionsRepo.readJson(`data/${moduleKey}`, file);

      if (!prev || isDifferent(prev, maps)) {
        await OptionsRepo.writeJson(`data/${moduleKey}`, file, maps);
      }
    }
  };

  useEffect(() => {
    const init = async () => {
      OptionsRepo.setMode("memory");
      await fetchSelectsAndSnapshot();
    };
    init();
  }, []);

  const sendRows = async (rows) => {
    return await apiService.post(createEndpoint, rows);
  };

  const buildBackendErrorsHtml = (errors) => {
    if (!errors || typeof errors !== "object") return "";
    const entries = Object.entries(errors);
    if (!entries.length) return "";

    return entries
      .slice(0, 100)
      .map(([key, messages]) => {
        const [rowIndex, field] = key.split(".");
        const rowNumber = isNaN(Number(rowIndex))
          ? rowIndex
          : Number(rowIndex) + 1;

        const msgText = Array.isArray(messages)
          ? messages.join(" ")
          : String(messages);

        return `<div>Fila ${rowNumber} (${field}): ${msgText}</div>`;
      })
      .join("");
  };

  const handleUpload = async (files) => {
    if (!files.length) return;

    setLoading(true);
    try {
      const file = files[0];
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);

      const { validRows, invalidRows, stats } = await mapRows(
        rows,
        fields,
        moduleKey
      );

      if (invalidRows.length) {
        await generateExcelTemplate(
          fields,
          moduleKey,
          `layout_${moduleKey}.xlsx`,
          jsonExample
        );

        const html = invalidRows
          .slice(0, 50)
          .map(
            (i) =>
              `<div>Fila ${i.row}: ${i.errors.join(", ")}</div>`
          )
          .join("");

        await SweetAlert("error", {
          title: "Registros inválidos",
          html,
        });

        setLoading(false);
        return;
      }

      const response = await sendRows(validRows);

      if (response?.status === false) {
        const backendHtml = buildBackendErrorsHtml(response.errors);
        const hasHtml = backendHtml && backendHtml.trim().length > 0;

        await SweetAlert("error", {
          title: "Error en la importación",
          ...(hasHtml
            ? {
                html: `<div class="mb-2">${response.message || ""}</div>${backendHtml}`,
              }
            : {
                text:
                  response.message ||
                  "No fue posible completar la importación.",
              }),
        });

        setDropzoneKey((prev) => prev + 1);

        setLoading(false);
        return;
      }

      if (response?.status === true) {
        await SweetAlert("success", {
          title: "Importación completada",
          text: `Válidos: ${stats.valid}`,
        });

        onImported && onImported();
        onClose && onClose();
        setLoading(false);
        return;
      }

      await SweetAlert("error", {
        title: "Error",
        text: "Respuesta inesperada del servidor.",
      });
      setLoading(false);
    } catch (err) {
      await SweetAlert("error", {
        title: "Error",
        text: err?.message || "Fallo al importar",
      });
      setLoading(false);
    }
  };

  return (
    <div>
      <Dropzone
        key={dropzoneKey}
        mimeTypesAccepted={{
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
            ".xlsx",
          ],
          "application/vnd.ms-excel": [".xls"],
        }}
        maxFiles={1}
        onUploaded={handleUpload}
      />
      {loading && <div className="mt-3">Procesando...</div>}
    </div>
  );
};

export default ExcelUploadModal;
