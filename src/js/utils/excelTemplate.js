import * as XLSX from "xlsx";
import { endpointToFile } from "@/utils/endpointToFile";
import { loadPetitionMap } from "@/utils/optionMapLoader";

const sampleVal = (f, map) => {
  if (f.type === "select") {
    const ids = Object.keys(map?.idToText || {});
    const labels = Object.keys(map?.textToId || {});
    const pool = Array.from(new Set([...ids, ...labels]));
    return pool.slice(0, 4).join(" | ");
  }
  if (f.validationType === "email") return "correo@dominio.com";
  if (f.validationType === "onlyNumbers") return "123";
  if (f.type === "checkbox") return "true";
  if (f.type === "textarea") return "Descripción";
  return "Ejemplo";
};

const exampleFromValueOrFallback = (field, value, map) => {
  if (value !== undefined) {
    if (Array.isArray(value)) return value.join(" | ");
    if (value === null) return "";
    return String(value);
  }
  return sampleVal(field, map);
};

const buildExampleRows = (fields, examples, maps) => {
  const rows = [];

  if (!examples) {
    const row = fields.map(f =>
      exampleFromValueOrFallback(f, undefined, maps[f.name])
    );
    rows.push(row);
    return rows;
  }

  if (Array.isArray(examples)) {
    const source = examples.length ? examples : [{}];
    source.forEach(exObj => {
      const row = fields.map(f => {
        const value = exObj[f.name];
        return exampleFromValueOrFallback(f, value, maps[f.name]);
      });
      rows.push(row);
    });
    return rows;
  }

  const row = fields.map(f => {
    const value = examples[f.name];
    return exampleFromValueOrFallback(f, value, maps[f.name]);
  });
  rows.push(row);
  return rows;
};

export const generateExcelTemplate = async (
  fields,
  moduleKey,
  filename = "layout.xlsx",
  examples = null
) => {
  const maps = {};
  for (const f of fields.filter(f => f.type === "select" && f.endpoint && f.name !== "status_id")) {
    const file = endpointToFile(f.endpoint);
    maps[f.name] = await loadPetitionMap(moduleKey, file);
  }

  const filteredFields = fields.filter(f => f.name !== "status_id");

  const headers = filteredFields.map(f => f.label || f.name);

  const exampleRows = buildExampleRows(filteredFields, examples, maps);

  const data = [headers, ...exampleRows];

  const wsLayout = XLSX.utils.aoa_to_sheet(data);

  const guide = [["Campo", "name", "Tipo", "Requerido", "Valores permitidos"]];
  filteredFields.forEach(f => {
    let allowed = "";
    if (f.type === "select") {
      const ids = Object.keys(maps[f.name]?.idToText || {});
      const labels = Object.keys(maps[f.name]?.textToId || {});
      allowed = Array.from(new Set([...ids, ...labels])).join(" | ");
    }
    guide.push([f.label || f.name, f.name, f.type || "", f.required ? "Sí" : "No", allowed]);
  });
  const wsGuide = XLSX.utils.aoa_to_sheet(guide);

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsLayout, "Layout");
  XLSX.utils.book_append_sheet(wb, wsGuide, "Guía");
  XLSX.writeFile(wb, filename);
};
