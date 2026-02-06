import { endpointToFile } from "@/utils/endpointToFile";
import { loadPetitionMap } from "@/utils/optionMapLoader";

const s = (v) => v == null ? "" : String(v).trim();

const okType = (v, t) => {
  if (!t) return true;
  if (t === "onlyLetters") return /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/.test(v);
  if (t === "onlyNumbers") return /^[0-9]+$/.test(v);
  if (t === "alphanumeric") return /^[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ\s]+$/.test(v);
  if (t === "email") return /^[a-zA-Z][a-zA-Z0-9._-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v);
  if (t === "selectRequired") return v !== "";
  return true;
};

const allowedString = (map) => {
  const ids = Object.keys(map?.idToText || {});
  const labels = Object.keys(map?.textToId || {});
  const uniq = Array.from(new Set([...ids, ...labels]));
  return uniq.join(" | ");
};

export const useExcelMapper = () => {
  const mapRows = async (rows, fields, moduleKey) => {
    const selectMaps = {};
    for (const f of fields.filter(x => x.type === "select" && x.endpoint && x.name !== "status_id")) {
      const petitionFile = endpointToFile(f.endpoint);
      selectMaps[f.name] = await loadPetitionMap(moduleKey, petitionFile);
    }

    const validRows = [];
    const invalidRows = [];

    rows.forEach((row, idx) => {
      const payload = {};
      const errors = [];

      fields.forEach(f => {
        if (f.name === "status_id") {
          payload[f.name] = f.customValue ?? 1;
          return;
        }

        const raw = row[f.label] ?? row[f.name] ?? "";
        let val = s(raw);

        if (f.type === "select") {
          const m = selectMaps[f.name] || { textToId: {}, idToText: {} };
          if (val in m.textToId) val = m.textToId[val];
          else if (!(val in m.idToText) && val !== "") {
            errors.push(`${f.label} inválido. Valores permitidos: ${allowedString(m)}`);
          }
        }

        if (f.required && s(val) === "") errors.push(`${f.label} requerido`);
        if (s(val) !== "" && !okType(String(val), f.validationType)) errors.push(`${f.label} inválido`);

        payload[f.name] = val;
      });

      if (errors.length) invalidRows.push({ row: idx + 1, errors });
      else validRows.push(payload);
    });

    return { validRows, invalidRows, stats: { valid: validRows.length, invalid: invalidRows.length } };
  };

  return { mapRows };
};
