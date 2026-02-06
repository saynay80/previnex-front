import React, { useRef, useState } from "react";
import * as XLSX from "xlsx";
import Modal from "@/components/shared/Modal";
import Dropzone from "@/components/shared/Dropzone";
import Button from "@/components/shared/Button";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const _69bSatImportModal = ({ onClose, onImported }) => {
  const [loading, setLoading] = useState(false);
  const [dropzoneKey, setDropzoneKey] = useState(0);
  const [processingStage, setProcessingStage] = useState("");
  const [errorData, setErrorData] = useState(null);
  const [stats, setStats] = useState(null);

  const statusesCacheRef = useRef({ loaded: false, map: {} });

  const normalizeKey = (v) =>
    String(v || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

  const makePairKey = (taxId, name) => `${normalizeKey(taxId)}__${normalizeKey(name)}`;

  const parseOficioData = (text) => {
    const result = { number: null, date: null };

    if (!text || String(text).trim() === "") return result;

    const textStr = String(text).trim();

    const numberMatch = textStr.match(/^([^\s]+(?:\s\/\/\s[^\s]+)?)/);
    if (numberMatch) result.number = numberMatch[1].trim();

    const dateMatch = textStr.match(/de fecha\s+(\d{1,2})\s+de\s+(\w+)\s+de\s+(\d{4})/);
    if (dateMatch) {
      const day = dateMatch[1];
      const monthText = dateMatch[2];
      const year = dateMatch[3];

      const months = {
        enero: "01",
        febrero: "02",
        marzo: "03",
        abril: "04",
        mayo: "05",
        junio: "06",
        julio: "07",
        agosto: "08",
        septiembre: "09",
        octubre: "10",
        noviembre: "11",
        diciembre: "12",
      };

      const monthNumber = months[monthText.toLowerCase()];
      if (monthNumber) result.date = `${year}-${monthNumber}-${day.padStart(2, "0")}`;
    }

    return result;
  };

  const isValidRFC = (rfc) => {
    const rfcUpper = String(rfc || "").trim().toUpperCase();

    if (/^X+$/.test(rfcUpper)) return false;
    if (rfcUpper.length < 10) return false;

    const personaMoral = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/;
    const personaFisica = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;
    const sinHomoclave = /^[A-ZÑ&]{3,4}\d{6}$/;

    return personaMoral.test(rfcUpper) || personaFisica.test(rfcUpper) || sinHomoclave.test(rfcUpper);
  };

  const loadTaxpayerStatusesMap = async () => {
    if (statusesCacheRef.current.loaded) return statusesCacheRef.current.map;

    const res = await apiService.get("/taxpayer-69b-statuses/active");
    const arr = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];

    const map = {};
    arr.forEach((item) => {
      const key = normalizeKey(item?.name);
      const id = item?.id;
      if (key && id != null) map[key] = id;
    });

    statusesCacheRef.current = { loaded: true, map };
    return map;
  };

  const getSituacionId = (situacion, statusesMap) => {
    const key = normalizeKey(situacion);
    return statusesMap?.[key] ?? null;
  };

  const downloadErrorFile = () => {
    if (!errorData) return;

    try {
      const wb = XLSX.utils.book_new();

      const wsData = [
        ["Fila", "RFC", "Nombre", "Error"],
        ...errorData.map((err) => [
          err.row || "N/A",
          err.rfc || "N/A",
          err.nombre || "N/A",
          Array.isArray(err.errors) ? err.errors.join("; ") : String(err.errors || ""),
        ]),
      ];

      const ws = XLSX.utils.aoa_to_sheet(wsData);

      ws["!cols"] = [{ wch: 8 }, { wch: 15 }, { wch: 40 }, { wch: 60 }];

      XLSX.utils.book_append_sheet(wb, ws, "Errores");

      const timestamp = new Date().toISOString().split("T")[0];
      XLSX.writeFile(wb, `errores_importacion_69b_${timestamp}.xlsx`);

      SweetAlert("success", {
        title: "Descarga completada",
        text: "El archivo de errores se ha descargado correctamente.",
      });
    } catch (err) {
      console.error("Error al descargar archivo de errores:", err);
      SweetAlert("error", {
        title: "Error",
        text: "No se pudo descargar el archivo de errores.",
      });
    }
  };

  const handleUpload = async (files) => {
    if (!files.length) return;

    setLoading(true);
    setErrorData(null);
    setStats(null);

    try {
      setProcessingStage("reading");

      const statusesMap = await loadTaxpayerStatusesMap();

      const file = files[0];
      const buf = await file.arrayBuffer();

      const wb = XLSX.read(buf, { type: "array", codepage: 65001 });
      const ws = wb.Sheets[wb.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json(ws, {
        range: 2,
        defval: "",
        raw: false,
      });

      setProcessingStage("validating");

      const validRows = [];
      const invalidRows = [];
      const skippedRows = [];

      const seen = new Set();

      rows.forEach((row, index) => {
        const rowNumber = index + 4;

        const rfc = row["RFC"] || row["rfc"] || "";
        const nombre =
          row["Nombre del Contribuyente"] ||
          row["nombre_del_contribuyente"] ||
          row["NOMBRE_DEL_CONTRIBUYENTE"] ||
          "";

        const situacion =
          row["Situación del contribuyente"] ||
          row["situacion_del_contribuyente"] ||
          row["SITUACION_DEL_CONTRIBUYENTE"] ||
          "";

        if (!rfc || !nombre) {
          invalidRows.push({
            row: rowNumber,
            rfc: rfc || "Sin RFC",
            nombre: nombre || "Sin nombre",
            errors: ["RFC y Nombre del contribuyente son obligatorios"],
          });
          return;
        }

        if (!isValidRFC(rfc)) {
          skippedRows.push({
            row: rowNumber,
            rfc: String(rfc).trim(),
            nombre: String(nombre).trim(),
          });
          return;
        }

        const taxId = String(rfc).trim();
        const name = String(nombre).trim();

        const pairKey = makePairKey(taxId, name);
        if (seen.has(pairKey)) {
          return;
        }
        seen.add(pairKey);

        const presuncionText =
          row["Número y fecha de oficio global de presunción SAT"] ||
          row["numero_y_fecha_de_oficio_global_de_presuncion_sat"] ||
          "";
        const presuncionData = parseOficioData(presuncionText);

        const definitivoText =
          row["Número y fecha de oficio global de definitivos DOF"] ||
          row["numero_y_fecha_de_oficio_global_de_definitivos_dof"] ||
          "";
        const definitivoData = parseOficioData(definitivoText);

        const desvirtualText =
          row["Número y fecha de oficio global de contribuyentes que desvirtuaron DOF"] ||
          row["numero_y_fecha_de_oficio_global_de_contribuyentes_que_desvirtuaron_dof"] ||
          "";
        const desvirtualData = parseOficioData(desvirtualText);

        const sentenciaText =
          row["Número y fecha de oficio global de sentencia favorable DOF"] ||
          row["numero_y_fecha_de_oficio_global_de_sentencia_favorable_dof"] ||
          "";
        const sentenciaData = parseOficioData(sentenciaText);

        validRows.push({
          tax_id: taxId,
          name,
          taxpayer_69b_status_id: getSituacionId(situacion, statusesMap),
          presumption_number: presuncionData.number,
          presumption_date: presuncionData.date,
          sat_global_official_number:
            definitivoData.number || desvirtualData.number || sentenciaData.number,
          sat_global_official_date:
            definitivoData.date || desvirtualData.date || sentenciaData.date,
        });
      });

      if (invalidRows.length > 0) {
        setErrorData(invalidRows);
        setStats({
          total: rows.length,
          valid: validRows.length,
          invalid: invalidRows.length,
          skipped: skippedRows.length,
          imported: 0,
        });

        const html = `
          <div class="text-start">
            <p><strong>Total procesado:</strong> ${rows.length}</p>
            <p><strong>Válidos (deduplicados por RFC+Nombre):</strong> ${validRows.length}</p>
            <p><strong>Inválidos:</strong> ${invalidRows.length}</p>
            <p><strong>Excluidos (RFC inválido):</strong> ${skippedRows.length}</p>
            <hr>
            <p class="mb-2">Primeros errores:</p>
            ${invalidRows
              .slice(0, 10)
              .map((i) => `<div class="small mb-1">• Fila ${i.row}: ${i.errors.join(", ")}</div>`)
              .join("")}
            ${
              invalidRows.length > 10
                ? `<div class="small text-muted">... y ${invalidRows.length - 10} errores más</div>`
                : ""
            }
          </div>
        `;

        await SweetAlert("error", {
          title: "Registros inválidos encontrados",
          html,
        });

        setLoading(false);
        setProcessingStage("");
        return;
      }

      if (validRows.length === 0) {
        await SweetAlert("warning", {
          title: "Sin registros válidos",
          text: `No se encontraron registros válidos para importar. ${skippedRows.length} registros fueron excluidos por tener RFC inválido.`,
        });
        setLoading(false);
        setProcessingStage("");
        return;
      }

      setProcessingStage("uploading");

      const CHUNK_SIZE = 1000;
      const chunks = [];
      for (let i = 0; i < validRows.length; i += CHUNK_SIZE) {
        chunks.push(validRows.slice(i, i + CHUNK_SIZE));
      }

      let totalImported = 0;
      let totalSkipped = 0;
      const allErrors = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const chunkNumber = i + 1;

        setStats({
          total: validRows.length,
          valid: validRows.length,
          invalid: 0,
          skipped: skippedRows.length,
          imported: totalImported,
          progress: Math.round(((i + 1) / chunks.length) * 100),
          currentChunk: chunkNumber,
          totalChunks: chunks.length,
        });

        try {
          const response = await apiService.post("/69b/import", chunk);

          if (response?.status === true) {
            const chunkImported = response.data?.imported ?? chunk.length;
            const chunkSkipped = response.data?.skipped ?? 0;

            totalImported += chunkImported;
            totalSkipped += chunkSkipped;

            if (Array.isArray(response.data?.errors) && response.data.errors.length > 0) {
              allErrors.push(...response.data.errors);
            }
          } else {
            const msg =
              response?.errors?.[0] ||
              response?.message ||
              `Error en lote ${chunkNumber}`;
            throw new Error(msg);
          }
        } catch (err) {
          console.error(`Error en lote ${chunkNumber}:`, err);
          allErrors.push(`Error en lote ${chunkNumber}: ${err?.message || "Error desconocido"}`);
        }
      }

      const totalSkippedFinal = skippedRows.length + totalSkipped;

      setStats({
        total: validRows.length,
        valid: validRows.length,
        invalid: 0,
        skipped: totalSkippedFinal,
        imported: totalImported,
        serverErrors: allErrors.length,
        progress: 100,
      });

      if (allErrors.length > 0) {
        const formattedErrors = allErrors.map((err, idx) => ({
          row: idx + 1,
          rfc: "N/A",
          nombre: "N/A",
          errors: [String(err)],
        }));

        setErrorData(formattedErrors);

        await SweetAlert("warning", {
          title: "Importación parcial",
          html: `
            <div class="text-start">
              <p><strong>Importados:</strong> ${totalImported} registros</p>
              <p><strong>Excluidos:</strong> ${totalSkippedFinal} registros</p>
              <p><strong>Con errores:</strong> ${allErrors.length} registros</p>
              <hr>
              <p class="small">Puedes descargar el detalle de errores usando el botón en el modal.</p>
            </div>
          `,
        });
      } else {
        let message = `Se importaron ${totalImported} registros correctamente.`;
        if (totalSkippedFinal > 0) {
          message += ` Se excluyeron ${totalSkippedFinal} registros con RFC inválido (XXXXX, XXX, etc.).`;
        }

        await SweetAlert("success", {
          title: "Importación completada",
          text: message,
        });

        onImported && onImported();
        onClose && onClose();
      }
    } catch (err) {
      console.error("Error en importación:", err);
      await SweetAlert("error", {
        title: "Error",
        text: err?.message || "Fallo al importar el archivo",
      });
      setDropzoneKey((prev) => prev + 1);
    } finally {
      setLoading(false);
      setProcessingStage("");
    }
  };

  const getStageText = () => {
    switch (processingStage) {
      case "reading":
        return "Leyendo archivo...";
      case "validating":
        return "Validando registros...";
      case "uploading":
        if (stats?.currentChunk && stats?.totalChunks) {
          return `Enviando lote ${stats.currentChunk} de ${stats.totalChunks}...`;
        }
        return "Enviando al servidor...";
      default:
        return "Procesando...";
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-file-earmark-excel"></i>
          <span>Importar Archivo SAT 69-B</span>
        </span>
      }
      size="modal-lg"
      onClose={() => !loading && onClose()}
      hideSaveButton={true}
      closeOnOutsideClick={!loading}
    >
      <div className="mb-3">
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          <strong>Formato esperado:</strong>
          <ul className="mb-0 mt-2">
            <li>Archivo CSV o Excel (.csv, .xlsx, .xls) del SAT</li>
            <li>Formato oficial del "Listado completo de contribuyentes (Artículo 69-B del CFF)"</li>
            <li>Los datos deben comenzar en la fila 4</li>
            <li>Se extraerán: RFC, Nombre, Situación, Oficios y Fechas</li>
            <li className="text-primary">
              <strong>Nota:</strong> Se excluirán automáticamente RFC inválidos (XXXXX, XXX, etc.)
            </li>
            <li className="text-primary">
              <strong>Nota:</strong> Se deduplicará por RFC + Nombre (tax_id + name) antes de enviar
            </li>
          </ul>
        </div>
      </div>

      {stats && (
        <div className="alert alert-secondary mb-3">
          <strong>Resumen del proceso:</strong>
          <div className="row mt-2">
            <div className="col-6 col-md-3">
              <div className="text-center">
                <div className="h4 mb-0">{stats.total}</div>
                <small className="text-muted">Total</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center">
                <div className="h4 mb-0 text-success">{stats.imported}</div>
                <small className="text-muted">Importados</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center">
                <div className="h4 mb-0 text-warning">{stats.skipped || 0}</div>
                <small className="text-muted">Excluidos</small>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center">
                <div className="h4 mb-0 text-danger">{(stats.invalid || 0) + (stats.serverErrors || 0)}</div>
                <small className="text-muted">Errores</small>
              </div>
            </div>
          </div>
          {(stats.skipped || 0) > 0 && (
            <div className="mt-2 small text-muted">
              <i className="bi bi-info-circle me-1"></i>
              Los registros excluidos tenían RFC inválido (XXXXX, XXX, etc.) y fueron omitidos automáticamente.
            </div>
          )}
        </div>
      )}

      {errorData && errorData.length > 0 && (
        <div className="mb-3">
          <Button
            label="Descargar Errores en Excel"
            onClick={downloadErrorFile}
            className="btn-danger d-flex align-items-center gap-2 w-100"
            icon={<i className="bi bi-download" />}
          />
        </div>
      )}

      <Dropzone
        key={dropzoneKey}
        mimeTypesAccepted={{
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
          "application/vnd.ms-excel": [".xls"],
          "text/csv": [".csv"],
        }}
        maxFiles={1}
        onUploaded={handleUpload}
        disabled={loading}
      />

      {loading && (
        <div className="mt-3 text-center">
          <div className="d-flex flex-column justify-content-center align-items-center gap-3">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Procesando...</span>
            </div>

            <div className="w-100" style={{ maxWidth: "400px" }}>
              <p className="mb-2 fw-semibold">{getStageText()}</p>

              {stats?.progress !== undefined && (
                <>
                  <div className="progress" style={{ height: "25px" }}>
                    <div
                      className="progress-bar progress-bar-striped progress-bar-animated bg-success"
                      role="progressbar"
                      style={{ width: `${stats.progress}%` }}
                      aria-valuenow={stats.progress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <strong>{stats.progress}%</strong>
                    </div>
                  </div>

                  <small className="text-muted mt-1 d-block">
                    {stats.imported} de {stats.total} registros procesados
                  </small>
                </>
              )}

              {stats?.progress === undefined && (
                <small className="text-muted">Por favor espera...</small>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default _69bSatImportModal;
