export const normalizeMFileName = (name = "") => {
  const n = String(name || "").trim();
  if (!n) return "archivo_m.txt";
  if (n.includes(".")) return n;
  return `${n}.txt`;
};

const EXPECTED_MIN_COLUMNS_BY_CODE = {
  "500": 6,
  "501": 35,
  "502": 9,
  "503": 4,
  "504": 4,
  "505": 17,
  "506": 4,
  "507": 7,
  "508": 12,
  "509": 5,
  "510": 5,
  "511": 4,
  "551": 22,
  "554": 8,
  "556": 7,
  "557": 7,
  "558": 6,
  "800": 2,
  "801": 2,
};

const padTo = (arr, minLen) => {
  const out = Array.isArray(arr) ? arr.slice() : [];
  while (out.length < minLen) out.push("");
  return out;
};

export const splitMLine = (line = "") => {
  const raw = String(line || "").replace(/\r/g, "");
  const parts = raw.split("|").map((p) => (p === null || p === undefined ? "" : String(p)));

  const code = String(parts[0] || "").trim();
  const minLen = EXPECTED_MIN_COLUMNS_BY_CODE[code];

  if (minLen) return padTo(parts, minLen);
  return parts;
};

export const isLikelyMFileContent = (content = "") => {
  const text = String(content || "");
  if (!text.trim()) return false;
  const has551 = /(^|\n)\s*551\|/m.test(text);
  const hasPipe = /\|/.test(text);
  return hasPipe && has551;
};

export const parse558Text = (text = "") => {
  const t = String(text || "").trim();

  const guiaMatch = t.match(/GUIA\s+([A-Z0-9\-]+)/i);
  const valorMatch = t.match(/VALOR\s+([\d.]+)/i);
  const monedaMatch = t.match(/\b(USD|MXN|EUR)\b/i);

  const nombreMatch = t.match(/NOMBRE\s+(.+?)(?:\s+RFC(?:-CURP)?\b|$)/i);
  const rfcCurpMatch = t.match(/RFC(?:-CURP)?\s+([A-Z0-9]{10,20})/i);

  return {
    guia: guiaMatch ? guiaMatch[1] : "",
    valor: valorMatch ? valorMatch[1] : "",
    moneda: monedaMatch ? monedaMatch[1].toUpperCase() : "",
    nombre: nombreMatch ? nombreMatch[1].trim() : "",
    rfc_curp: rfcCurpMatch ? rfcCurpMatch[1] : "",
    texto: t,
  };
};

export const labels551 = [
  { key: "codigo_producto", label: "Código producto" },
  { key: "numero_partida", label: "Número de partida" },
  { key: "subdivision_fraccion", label: "Subdivisión fracción" },
  { key: "descripcion_mercancia", label: "Descripción mercancía" },
  { key: "precio_unitario", label: "Precio unitario" },
  { key: "importe_precio_pagado_valor_comercial", label: "Valor comercial" },
  { key: "valor_en_aduana", label: "Valor en aduana" },
  { key: "valor_dolares_usd", label: "Valor en USD" },
  { key: "cantidad_umc", label: "Cantidad UMC" },
  { key: "unidad_medida_comercializacion", label: "U.M. comercialización" },
  { key: "cantidad_ligie", label: "Cantidad LIGIE" },
  { key: "unidad_medida_ligie", label: "U.M. LIGIE" },
  { key: "pais_origen_destino", label: "País origen/destino" },
  { key: "pais_vendedor_comprador", label: "País vendedor/comprador" },
];

export const labels554 = [
  { key: "clave_identificador", label: "Clave identificador" },
  { key: "complemento_1", label: "Complemento 1" },
  { key: "complemento_2", label: "Complemento 2" },
  { key: "complemento_3", label: "Complemento 3" },
];

export const labels556 = [
  { key: "clave_contribucion", label: "Clave contribución" },
  { key: "tasa_contribucion", label: "Tasa contribución" },
  { key: "tipo_tasa", label: "Tipo tasa" },
];

export const labels557 = [
  { key: "clave_contribucion", label: "Clave contribución" },
  { key: "forma_pago", label: "Forma de pago" },
  { key: "importe_contribucion", label: "Importe contribución" },
];

export const labels558 = [
  { key: "numero_partida", label: "Número de partida" },
  { key: "fraccion_arancelaria", label: "Fracción arancelaria" },
  { key: "guia", label: "Tracking" },
  { key: "valor", label: "Valor" },
  { key: "moneda", label: "Moneda" },
  { key: "nombre", label: "Nombre" },
  { key: "rfc_curp", label: "RFC/CURP" },
];

export const normalizeDigits = (v = "") => String(v || "").replace(/\D/g, "");
export const normalizeRef = (v = "") => String(v || "").replace(/-/g, "").trim();
