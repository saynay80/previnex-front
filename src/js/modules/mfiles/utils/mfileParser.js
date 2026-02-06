import { splitMLine, isLikelyMFileContent, parse558Text, normalizeRef } from "./mfileFormat";

const pick = (arr, idx) => (arr?.[idx] === undefined || arr?.[idx] === null ? "" : String(arr[idx]));

const VALID_CODES = new Set([
  "500",
  "501",
  "502",
  "503",
  "504",
  "505",
  "506",
  "507",
  "508",
  "509",
  "510",
  "511",
  "551",
  "552",
  "553",
  "554",
  "555",
  "556",
  "557",
  "558",
  "800",
  "801",
]);

const parse551 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  subdivision_fraccion: pick(parts, 4),
  descripcion_mercancia: pick(parts, 5),
  precio_unitario: pick(parts, 6),
  valor_en_aduana: pick(parts, 7),
  importe_precio_pagado_valor_comercial: pick(parts, 8),
  valor_dolares_usd: pick(parts, 9),
  cantidad_umc: pick(parts, 10),
  unidad_medida_comercializacion: pick(parts, 11),
  cantidad_ligie: pick(parts, 12),
  unidad_medida_ligie: pick(parts, 13),
  valor_agregado: pick(parts, 14),
  vinculacion: pick(parts, 15),
  metodo_valoracion: pick(parts, 16),
  codigo_producto: pick(parts, 17),
  marca: pick(parts, 18),
  modelo_lote: pick(parts, 19),
  pais_origen_destino: pick(parts, 20),
  pais_vendedor_comprador: pick(parts, 21),
  entidad_origen: pick(parts, 22),
  entidad_destino: pick(parts, 23),
  entidad_comprador: pick(parts, 24),
  entidad_vendedor: pick(parts, 25),
});

const parse552 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  vin_numero_serie: pick(parts, 4),
  kilometraje: pick(parts, 5),
});

const parse553 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  clave_permiso: pick(parts, 4),
  firma_descargo_certificado_nom_autorizacion_sagarpa: pick(parts, 5),
  numero_permisos_autorizacion: pick(parts, 6),
  valor_comercial_usd: pick(parts, 7),
  cantidad_umt_umc: pick(parts, 8),
});

const parse554 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  clave_identificador: pick(parts, 4),
  complemento_1: pick(parts, 5),
  complemento_2: pick(parts, 6),
  complemento_3: pick(parts, 7),
});

const parse555 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  institucion_emisora: pick(parts, 4),
  numero_cuenta_garantia: pick(parts, 5),
  folio_constancia: pick(parts, 6),
  fecha_constancia: pick(parts, 7),
  tipo_garantia: pick(parts, 8),
  valor_unitario_titulo: pick(parts, 9),
  importe_total_garantia: pick(parts, 10),
  cantidad_unidades_medida: pick(parts, 11),
  titulos_asignados: pick(parts, 12),
});

const parse556 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  clave_contribucion: pick(parts, 4),
  tasa_contribucion: pick(parts, 5),
  tipo_tasa: pick(parts, 6),
});

const parse557 = (parts) => ({
  tipo_registro: pick(parts, 0),
  numero_pedimento: pick(parts, 1),
  fraccion_arancelaria: pick(parts, 2),
  numero_partida: pick(parts, 3),
  clave_contribucion: pick(parts, 4),
  forma_pago: pick(parts, 5),
  importe_contribucion: pick(parts, 6),
});

const parse558 = (parts) => {
  const texto = pick(parts, 5);
  const extracted = parse558Text(texto);
  return {
    tipo_registro: pick(parts, 0),
    numero_pedimento: pick(parts, 1),
    fraccion_arancelaria: pick(parts, 2),
    numero_partida: pick(parts, 3),
    secuencia_observaciones: pick(parts, 4),
    observaciones: texto,
    ...extracted,
  };
};

const parse500 = (parts) => ({
  tipo_registro: pick(parts, 0),
  tipo_movimiento: pick(parts, 1),
  patente: pick(parts, 2),
  pedimento: pick(parts, 3),
  aduana: pick(parts, 4),
  acuse_electronico: pick(parts, 5),
});

const parse501 = (parts) => ({
  tipo_registro: pick(parts, 0),
  patente: pick(parts, 1),
  pedimento: pick(parts, 2),
  aduana_despacho: pick(parts, 3),
  tipo_operacion: pick(parts, 4),
  clave_pedimento: pick(parts, 5),
  aduana_entrada_salida: pick(parts, 6),
  curp_importador: pick(parts, 7),
  rfc_importador: pick(parts, 8),
  curp_agente: pick(parts, 9),
  tipo_cambio: pick(parts, 10),
  importe_fletes: pick(parts, 11),
  importe_seguros: pick(parts, 12),
  importe_embalajes: pick(parts, 13),
  importe_otros_incrementables: pick(parts, 14),
  uso_futuro: pick(parts, 15),
  peso_bruto: pick(parts, 16),
  medio_transporte_salida: pick(parts, 17),
  medio_transporte_arribo: pick(parts, 18),
  medio_transporte_entrada_salida: pick(parts, 19),
  origen_destino: pick(parts, 20),
  nombre_importador: pick(parts, 21),
  calle: pick(parts, 22),
  numero_interior: pick(parts, 23),
  numero_exterior: pick(parts, 24),
  codigo_postal: pick(parts, 25),
  municipio: pick(parts, 26),
  entidad_federativa: pick(parts, 27),
  pais: pick(parts, 28),
  rfc_emisor_cfdi: pick(parts, 29),
  decrementables_fletes: pick(parts, 30),
  decrementables_seguros: pick(parts, 31),
  decrementables_carga: pick(parts, 32),
  decrementables_descarga: pick(parts, 33),
  otros_decrementables: pick(parts, 34),
});

const parse502 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  rfc_transportista: pick(parts, 2),
  curp_transportista: pick(parts, 3),
  nombre_transportista: pick(parts, 4),
  pais_transporte: pick(parts, 5),
  identificador_transporte: pick(parts, 6),
  total_bultos: pick(parts, 7),
  domicilio_transportista: pick(parts, 8),
});

const parse503 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  referencia_raw: pick(parts, 2),
  referencia: normalizeRef(pick(parts, 2)),
  referencia_source: String(pick(parts, 3) || "").trim().toUpperCase(),
});

const parse504 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  numero_contenedor: pick(parts, 2),
  tipo_contenedor: pick(parts, 3),
});

const parse505 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  fecha: pick(parts, 2),
  cove: pick(parts, 3),
  incoterm: pick(parts, 4),
  moneda: pick(parts, 5),
  valor_dolares: pick(parts, 6),
  valor_moneda: pick(parts, 7),
  pais_cfdi: pick(parts, 8),
  entidad_federativa_cfdi: pick(parts, 9),
  proveedor_id: pick(parts, 10),
  proveedor_nombre: pick(parts, 11),
  proveedor_calle: pick(parts, 12),
  proveedor_numero_interior: pick(parts, 13),
  proveedor_numero_exterior: pick(parts, 14),
  proveedor_codigo_postal: pick(parts, 15),
  proveedor_municipio: pick(parts, 16),
});

const parse506 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  tipo_fecha: pick(parts, 2),
  fecha: pick(parts, 3),
});

const parse507 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  clave: pick(parts, 2),
  identificador: pick(parts, 3),
  complemento_1: pick(parts, 4),
  complemento_2: pick(parts, 5),
  complemento_3: pick(parts, 6),
});

const parse508 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  institucion_emisora: pick(parts, 2),
  numero_contrato: pick(parts, 3),
  folio_constancia: pick(parts, 4),
  fecha_constancia: pick(parts, 5),
  tipo_cuenta: pick(parts, 6),
  tipo_garantia: pick(parts, 7),
  valor_unitario_titulo: pick(parts, 8),
  importe_total_garantia: pick(parts, 9),
  cantidad_unidades: pick(parts, 10),
  titulos_asignados: pick(parts, 11),
});

const parse509 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  contribucion: pick(parts, 2),
  tasa: pick(parts, 3),
  tipo_tasa: pick(parts, 4),
});

const parse510 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  contribucion: pick(parts, 2),
  forma_pago: pick(parts, 3),
  importe: pick(parts, 4),
});

const parse511 = (parts) => ({
  tipo_registro: pick(parts, 0),
  pedimento: pick(parts, 1),
  secuencia: pick(parts, 2),
  observaciones: pick(parts, 3),
});

const ensurePackage = (map, pedimento, secuencia) => {
  const key = `${pedimento}__${secuencia}`;
  if (!map.has(key)) {
    map.set(key, {
      packageId: 0,
      pedimento,
      secuencia,
      referencia: "",
      referencia_source: "",
      records: {
        "551": [],
        "552": [],
        "553": [],
        "554": [],
        "555": [],
        "556": [],
        "557": [],
        "558": [],
      },
      computed: {
        descripcion_mercancia: "",
        fraccion_arancelaria: "",
        numero_partida: "",
        clave_producto: "",
        tracking: "",
        valor: "",
        moneda: "",
        nombre: "",
        rfc_curp: "",
      },
      lines: [],
    });
  }
  return map.get(key);
};

const ensureGeneral = (generalByPedimento, pedimento) => {
  if (!pedimento) return null;
  if (!generalByPedimento[pedimento]) {
    generalByPedimento[pedimento] = {
      pedimento,
      header501: null,
      referencia: "",
      referencia_source: "",
      codes: {
        "500": [],
        "502": [],
        "503": [],
        "504": [],
        "505": [],
        "506": [],
        "507": [],
        "508": [],
        "509": [],
        "510": [],
        "511": [],
      },
    };
  }
  return generalByPedimento[pedimento];
};

const validateMFileContent = (content = "") => {
  if (!isLikelyMFileContent(content)) {
    return { ok: false, error: "Formato inválido: el contenido no parece un Archivo M." };
  }

  const lines = String(content || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let invalid = 0;
  let seen551 = 0;

  for (const line of lines) {
    const parts = splitMLine(line);
    const code = pick(parts, 0);
    if (!/^\d{3}$/.test(code)) invalid++;
    if (code === "551") seen551++;
  }

  if (seen551 === 0) return { ok: false, error: "Formato inválido: faltan registros 551." };

  if (invalid > Math.max(3, Math.floor(lines.length * 0.1))) {
    return { ok: false, error: "Formato inválido: demasiadas líneas no cumplen el patrón de registros." };
  }

  return { ok: true };
};

const validateExpected = (parsed, expected) => {
  const expPed = expected?.pedimento ? String(expected.pedimento).trim() : "";
  const expRef = expected?.reference ? normalizeRef(expected.reference) : "";
  if (!expPed && !expRef) return { ok: true };

  const pedimentos = parsed?.meta?.pedimentos || [];
  const hasPed = expPed ? pedimentos.some((p) => String(p) === expPed) : true;
  if (!hasPed) return { ok: false, error: `El Archivo M no corresponde al pedimento esperado: ${expPed}.` };

  if (!expRef) return { ok: true };

  const refs = new Set();

  for (const ped of pedimentos) {
    const g = parsed?.generalByPedimento?.[ped];
    if (g?.referencia) refs.add(normalizeRef(g.referencia));

    const codes503 = Array.isArray(g?.codes?.["503"]) ? g.codes["503"] : [];
    for (const r of codes503) {
      const a = r?.referencia ? normalizeRef(r.referencia) : "";
      if (a) refs.add(a);
      const b = r?.referencia_raw ? normalizeRef(r.referencia_raw) : "";
      if (b) refs.add(b);
    }
  }

  for (const p of parsed?.packages || []) {
    const r1 = p?.referencia ? normalizeRef(p.referencia) : "";
    if (r1) refs.add(r1);

    const guia = p?.computed?.tracking ? normalizeRef(p.computed.tracking) : "";
    if (guia) refs.add(guia);

    const first558 = p?.records?.["558"]?.[0] || null;
    const guia2 = first558?.guia ? normalizeRef(first558.guia) : "";
    if (guia2) refs.add(guia2);
  }

  if (!refs.size) return { ok: false, error: "No se encontró referencia/guía dentro del Archivo M para validar." };
  if (!refs.has(expRef)) return { ok: false, error: `El Archivo M no corresponde a la guía/referencia esperada: ${expected.reference}.` };

  return { ok: true };
};

export const parseMFileContent = (content = "", fileName = "", expected = null) => {
  const validation = validateMFileContent(content);
  if (!validation.ok) return { ok: false, error: validation.error, result: null };

  const lines = String(content || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const header501 = {};
  const pedReferences = {};
  const generalByPedimento = {};
  const pkgMap = new Map();

  let lineId = 1;

  for (const line of lines) {
    const parts = splitMLine(line);
    const code = pick(parts, 0);

    if (!VALID_CODES.has(code) && !/^\d{3}$/.test(code)) {
      lineId++;
      continue;
    }

    if (code === "500") {
      const ped = pick(parts, 3);
      const g = ensureGeneral(generalByPedimento, ped);
      if (g) g.codes["500"].push({ ...parse500(parts), raw: line });
      lineId++;
      continue;
    }

    if (code === "501") {
      const ped = pick(parts, 2);
      if (ped) {
        header501[ped] = parse501(parts);
        const g = ensureGeneral(generalByPedimento, ped);
        if (g) g.header501 = header501[ped];
      }
      lineId++;
      continue;
    }

    if (code === "503") {
      const ped = pick(parts, 1);
      const payload = parse503(parts);

      if (!pedReferences[ped]) {
        pedReferences[ped] = {
          referencia: "",
          referencia_source: "",
          all: [],
        };
      }

      pedReferences[ped].all.push(payload);

      const g = ensureGeneral(generalByPedimento, ped);
      if (g) g.codes["503"].push({ ...payload, raw: line });

      lineId++;
      continue;
    }

    if (
      code === "502" ||
      code === "504" ||
      code === "505" ||
      code === "506" ||
      code === "507" ||
      code === "508" ||
      code === "509" ||
      code === "510" ||
      code === "511"
    ) {
      const ped = pick(parts, 1);
      const g = ensureGeneral(generalByPedimento, ped);
      if (g) {
        const payload =
          code === "502"
            ? parse502(parts)
            : code === "504"
              ? parse504(parts)
              : code === "505"
                ? parse505(parts)
                : code === "506"
                  ? parse506(parts)
                  : code === "507"
                    ? parse507(parts)
                    : code === "508"
                      ? parse508(parts)
                      : code === "509"
                        ? parse509(parts)
                        : code === "510"
                          ? parse510(parts)
                          : parse511(parts);

        g.codes[code].push({ ...payload, raw: line });
      }
      lineId++;
      continue;
    }

    if (!["551", "552", "553", "554", "555", "556", "557", "558"].includes(code)) {
      lineId++;
      continue;
    }

    const pedimento = pick(parts, 1);
    const secuencia = pick(parts, 3);
    if (!pedimento || !secuencia) {
      lineId++;
      continue;
    }

    const pkg = ensurePackage(pkgMap, pedimento, secuencia);

    pkg.lines.push({ lineId, code, columns: parts, raw: line });

    if (code === "551") pkg.records["551"].push(parse551(parts));
    if (code === "552") pkg.records["552"].push(parse552(parts));
    if (code === "553") pkg.records["553"].push(parse553(parts));
    if (code === "554") pkg.records["554"].push(parse554(parts));
    if (code === "555") pkg.records["555"].push(parse555(parts));
    if (code === "556") pkg.records["556"].push(parse556(parts));
    if (code === "557") pkg.records["557"].push(parse557(parts));
    if (code === "558") pkg.records["558"].push(parse558(parts));

    lineId++;
  }

  const expectedRef = expected?.reference ? normalizeRef(expected.reference) : "";

  for (const ped of Object.keys(generalByPedimento)) {
    const all503 = Array.isArray(pedReferences?.[ped]?.all) ? pedReferences[ped].all : [];

    let selected = null;

    if (expectedRef) {
      selected = all503.find((x) => normalizeRef(x?.referencia || "") === expectedRef) || null;
    }

    if (!selected) {
      const m = all503.find((x) => String(x?.referencia_source || "").toUpperCase() === "M") || null;
      selected = m || all503[0] || null;
    }

    if (selected) {
      pedReferences[ped].referencia = selected.referencia || "";
      pedReferences[ped].referencia_source = selected.referencia_source || "UNK";

      generalByPedimento[ped].referencia = selected.referencia || "";
      generalByPedimento[ped].referencia_source = selected.referencia_source || "UNK";
    }
  }

  const packages = Array.from(pkgMap.values())
    .filter((p) => Object.values(p.records).some((arr) => Array.isArray(arr) && arr.length > 0))
    .sort((a, b) => {
      const ap = String(a.pedimento || "");
      const bp = String(b.pedimento || "");
      if (ap !== bp) return ap.localeCompare(bp);
      const as = Number(a.secuencia || 0);
      const bs = Number(b.secuencia || 0);
      return as - bs;
    })
    .map((p, idx) => {
      const ped = String(p?.pedimento || "");
      const ref = pedReferences?.[ped]?.referencia || "";
      const refSrc = pedReferences?.[ped]?.referencia_source || "";

      if (ref) {
        p.referencia = ref;
        p.referencia_source = refSrc;
      }

      const first551 = (p.records["551"] || [])[0] || {};
      const first558 = (p.records["558"] || [])[0] || {};

      const guia = String(first558.guia || "").trim();
      const valor = String(first558.valor || "").trim();
      const moneda = String(first558.moneda || "").trim();
      const nombre = String(first558.nombre || "").trim();
      const rfc_curp = String(first558.rfc_curp || "").trim();

      p.packageId = idx + 1;

      p.computed.descripcion_mercancia = String(first551.descripcion_mercancia || "").trim();
      p.computed.fraccion_arancelaria = String(first551.fraccion_arancelaria || "").trim();
      p.computed.numero_partida = String(first551.numero_partida || "").trim();
      p.computed.clave_producto = String(first551.codigo_producto || "").trim();
      p.computed.tracking = guia;
      p.computed.valor = valor;
      p.computed.moneda = moneda;
      p.computed.nombre = nombre;
      p.computed.rfc_curp = rfc_curp;

      return p;
    });

  const pedimentos = Array.from(
    new Set(
      [
        ...Object.keys(header501),
        ...Object.keys(generalByPedimento),
        ...packages.map((p) => String(p.pedimento || "")),
      ].filter(Boolean)
    )
  ).sort((a, b) => String(a).localeCompare(String(b)));

  const result = {
    meta: {
      fileName: String(fileName || ""),
      totalLines: lines.length,
      packagesCount: packages.length,
      pedimentos,
    },
    generalByPedimento,
    packages,
  };

  const exp = validateExpected(result, expected);
  if (!exp.ok) return { ok: false, error: exp.error, result: null };

  return { ok: true, error: null, result };
};
