import React, { useMemo, useEffect, useState } from "react";
import MFileSetsCards from "@/modules/mfiles/components/MFileSetsCards";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const getPath = (obj, path) =>
  String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

const formatTpl = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

const pick = (obj, keys = []) => {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return undefined;
};

const normalizeRef = (v) => String(v || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase();

export default function MFilePackagesPreview({ loading, error, parsed }) {
  const [tx, setTx] = useState({});
  const [emptySymbol, setEmptySymbol] = useState("—");

  useEffect(() => {
    let alive = true;

    (async () => {
      const languageId = await useModuleTranslations(true);
      const json = await loadModuleJson("mfiles", languageId);
      if (!alive) return;
      setTx(json || {});
      setEmptySymbol(getPath(json, "labels.empty") || "—");
    })();

    return () => {
      alive = false;
    };
  }, []);

  const t = (path, fallback = path, vars = null) => {
    const value = getPath(tx, path);
    const out = value === undefined ? fallback : value;
    return vars ? formatTpl(out, vars) : out;
  };

  const InlineLoader = () => (
    <div className="w-100 d-flex align-items-center justify-content-center py-5">
      <div className="d-flex align-items-center gap-3">
        <div className="spinner-border" role="status" aria-hidden="true"></div>
        <div className="d-flex flex-column">
          <span className="fw-semibold">
            {t("messages.reading_grouping", "Reading and grouping packages…")}
          </span>
          <span className="text-muted" style={{ fontSize: 12 }}>
            {t("messages.reading_hint", "Splitting records 551–558 and building the preview.")}
          </span>
        </div>
      </div>
    </div>
  );

  const Field = ({ label, value }) => {
    const v = String(value ?? "").trim();
    return (
      <div className="d-flex flex-column">
        <span className="text-muted" style={{ fontSize: 11 }}>
          {label}
        </span>
        <span className="fw-semibold" style={{ fontSize: 13 }}>
          {v || emptySymbol}
        </span>
      </div>
    );
  };

  const GeneralPedimentosSummary = ({ parsed }) => {
    const pedimentos = parsed?.meta?.pedimentos || [];
    const generalByPedimento = parsed?.generalByPedimento || {};
    const packages = parsed?.packages || [];

    const pkgCountByPed = useMemo(() => {
      const map = {};
      for (const p of packages) {
        const ped = p?.pedimento;
        if (!ped) continue;
        map[ped] = (map[ped] || 0) + 1;
      }
      return map;
    }, [packages]);

    if (!pedimentos.length) return null;

    return (
      <div className="rounded-4 border bg-white shadow-sm p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-column">
            <span className="fw-bold">
              {t("general.title", "General records by pedimento (500–510)")}
            </span>
            <span className="text-muted" style={{ fontSize: 12 }}>
              {t("general.subtitle", "Header and general records detected in the file.")}
            </span>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <div className="rounded-4 bg-dark text-white px-3 py-2 d-flex flex-column">
              <span className="fw-bold" style={{ fontSize: 14 }}>
                {parsed?.meta?.pedimentos?.length || 0}
              </span>
              <span style={{ fontSize: 11 }}>
                {t("summary.counters.pedimentos", "Pedimentos")}
              </span>
            </div>
            <div className="rounded-4 bg-primary text-white px-3 py-2 d-flex flex-column">
              <span className="fw-bold" style={{ fontSize: 14 }}>
                {parsed?.meta?.packagesCount || 0}
              </span>
              <span style={{ fontSize: 11 }}>
                {t("summary.counters.packages", "Packages")}
              </span>
            </div>
            <div className="rounded-4 bg-secondary text-white px-3 py-2 d-flex flex-column">
              <span className="fw-bold" style={{ fontSize: 14 }}>
                {parsed?.meta?.totalLines || 0}
              </span>
              <span style={{ fontSize: 11 }}>
                {t("summary.counters.lines", "Lines")}
              </span>
            </div>
          </div>
        </div>

        <div className="accordion" id="mfileGeneralAccordion">
          {pedimentos.map((ped, idx) => {
            const g = generalByPedimento?.[ped] || {};
            const h = g?.header501 || {};
            const codes = g?.codes || {};
            const first500 = (codes?.["500"] || [])[0] || {};
            const list503 = Array.isArray(codes?.["503"]) ? codes["503"] : [];
            const list505 = codes?.["505"] || [];
            const list506 = codes?.["506"] || [];
            const list507 = codes?.["507"] || [];
            const list509 = codes?.["509"] || [];
            const list510 = codes?.["510"] || [];

            const tipoCambio = pick(h, ["tipo_cambio", "exchange_rate", "tipoCambio", "tc"]);
            const fletes = pick(h, [
              "importe_fletes",
              "fletes",
              "importe_pago_fletes",
              "freight_amount",
              "freight",
              "importeFletes",
            ]);
            const seguros = pick(h, [
              "importe_seguros",
              "seguros",
              "importe_primas_seguros",
              "insurance_amount",
              "insurance",
              "importeSeguros",
            ]);
            const embalajes = pick(h, [
              "importe_embalajes",
              "embalajes",
              "packing_amount",
              "packing",
              "importeEmbalajes",
            ]);
            const otrosIncrementables = pick(h, [
              "otros_incrementables",
              "importe_otros_incrementables",
              "other_incremental_amount",
              "other_incremental",
              "importeOtrosIncrementables",
            ]);
            const decrementables = pick(h, [
              "otros_decrementables",
              "importe_otros_decrementables",
              "otros_deducibles",
              "importe_otros_deducibles",
              "decrementables",
              "importeDecrementables",
              "otrosDeducibles",
            ]);

            const mainRefNorm = normalizeRef(g?.referencia || "");
            const extraGuidesFromCodes = list503
              .map((r) => ({
                refNorm: normalizeRef(r?.referencia || r?.referencia_raw || ""),
                display: r?.referencia || r?.referencia_raw || "",
              }))
              .filter((x) => x.refNorm && x.refNorm !== mainRefNorm);

            const extraGuidesFromMeta = Array.isArray(g?.["503_extra_guides"])
              ? g["503_extra_guides"].map((value) => ({
                  refNorm: normalizeRef(value),
                  display: value,
                }))
              : [];

            const allExtraGuidesMap = {};
            extraGuidesFromCodes.forEach((eg) => {
              if (!allExtraGuidesMap[eg.refNorm]) allExtraGuidesMap[eg.refNorm] = eg.display;
            });
            extraGuidesFromMeta.forEach((eg) => {
              if (!allExtraGuidesMap[eg.refNorm]) allExtraGuidesMap[eg.refNorm] = eg.display;
            });
            const extraGuides = Object.keys(allExtraGuidesMap).map((refNorm) => ({
              refNorm,
              display: allExtraGuidesMap[refNorm],
            }));

            const headingId = `mfileGenHeading-${ped}-${idx}`;
            const collapseId = `mfileGenCollapse-${ped}-${idx}`;

            return (
              <div className="accordion-item" key={`gen-${ped}`}>
                <h2 className="accordion-header" id={headingId}>
                  <button
                    className={`accordion-button ${idx === 0 ? "" : "collapsed"}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${collapseId}`}
                    aria-expanded={idx === 0 ? "true" : "false"}
                    aria-controls={collapseId}
                  >
                    <div className="d-flex flex-wrap align-items-center gap-2 w-100">
                      <span className="fw-bold">{ped}</span>
                      <span className="badge bg-secondary">
                        {t("general.badges.packages_for_ped", "Packages: {count}", {
                          count: pkgCountByPed[ped] || 0,
                        })}
                      </span>
                      {g?.referencia ? (
                        <span className="badge bg-dark">
                          {t("general.badges.reference_503", "Reference (503): {value}", {
                            value: g.referencia,
                          })}
                        </span>
                      ) : null}
                      {h?.rfc_importador ? (
                        <span className="badge bg-light text-dark border">
                          {t("general.badges.rfc", "RFC: {value}", { value: h.rfc_importador })}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </h2>

                <div
                  id={collapseId}
                  className={`accordion-collapse collapse ${idx === 0 ? "show" : ""}`}
                  aria-labelledby={headingId}
                  data-bs-parent="#mfileGeneralAccordion"
                >
                  <div className="accordion-body p-2">
                    <div className="row g-3">
                      <div className="col-12 col-xl-6">
                        <div className="border rounded-4 p-3 h-100">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="fw-semibold">
                              {t("sections.header", "Header")}
                            </span>
                            <span className="text-muted" style={{ fontSize: 11 }}>
                              500 / 501 / 503
                            </span>
                          </div>

                          <div
                            className="d-grid"
                            style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}
                          >
                            <Field
                              label={t("labels.patent", "Patent")}
                              value={h?.patente || first500?.patente}
                            />
                            <Field
                              label={t("labels.customs_office", "Customs office")}
                              value={h?.aduana_despacho || first500?.aduana}
                            />
                            <Field
                              label={t("labels.importer", "Importer")}
                              value={h?.nombre_importador}
                            />
                            <Field label={t("labels.country", "Country")} value={h?.pais} />
                            <Field
                              label={t("labels.exchange_rate_501", "Exchange rate (501)")}
                              value={tipoCambio}
                            />
                            <Field
                              label={t("labels.freight_amount_501", "Freight amount (501)")}
                              value={fletes}
                            />
                            <Field
                              label={t("labels.insurance_amount_501", "Insurance amount (501)")}
                              value={seguros}
                            />
                            <Field
                              label={t("labels.packing_amount_501", "Packing amount (501)")}
                              value={embalajes}
                            />
                            <Field
                              label={t(
                                "labels.other_incremental_amount_501",
                                "Other incremental amount (501)"
                              )}
                              value={otrosIncrementables}
                            />
                            <Field
                              label={t(
                                "labels.decrementable_amount_501",
                                "Decrementables (501)"
                              )}
                              value={decrementables}
                            />
                            <Field
                              label={t("labels.gross_weight", "Gross weight")}
                              value={h?.peso_bruto || h?.pesoBruto}
                            />
                            <Field
                              label={t("labels.cfdi_issuer_tax_id", "CFDI issuer tax id")}
                              value={h?.rfc_emisor_cfdi}
                            />
                            <Field
                              label={t("labels.reference_source", "Reference source")}
                              value={g?.referencia_source}
                            />
                          </div>

                          {extraGuides.length ? (
                            <div className="mt-3 rounded-4 bg-light border p-2">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="fw-semibold" style={{ fontSize: 13 }}>
                                  {t(
                                    "sections.extra_guides",
                                    "Additional guides (503 extra)"
                                  )}
                                </span>
                                <span className="badge bg-info text-dark">
                                  {extraGuides.length}
                                </span>
                              </div>
                              <div className="d-flex flex-wrap gap-2">
                                {extraGuides.map((eg, i) => (
                                  <span
                                    key={`extra503-${ped}-${i}`}
                                    className="badge bg-white text-dark border rounded-pill px-3 py-1"
                                    style={{ fontSize: 12 }}
                                  >
                                    {eg.display}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="col-12 col-xl-6">
                        <div className="border rounded-4 p-3 h-100">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="fw-semibold">
                              {t("sections.cove_dates", "COVE / Dates")}
                            </span>
                            <span className="text-muted" style={{ fontSize: 11 }}>
                              505 / 506
                            </span>
                          </div>

                          <div className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <span className="text-muted" style={{ fontSize: 11 }}>
                                {t("labels.coves_505_all", "All COVEs (505)")}
                              </span>
                              {list505.length ? (
                                <span className="badge bg-primary">
                                  {t("labels.coves_505_count", "{count} COVEs", {
                                    count: list505.length,
                                  })}
                                </span>
                              ) : null}
                            </div>

                            {list505.length ? (
                              <div className="d-flex flex-wrap gap-2">
                                {list505.map((r, i) => (
                                  <div
                                    key={`505-${ped}-${i}`}
                                    className="border rounded-4 p-2 flex-grow-1"
                                    style={{ minWidth: 220 }}
                                  >
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                      <span className="badge bg-dark">#{i + 1}</span>
                                      <span className="text-muted" style={{ fontSize: 11 }}>
                                        {r.fecha || emptySymbol}
                                      </span>
                                    </div>
                                    <div className="d-flex flex-column gap-1">
                                      <span className="fw-semibold" style={{ fontSize: 13 }}>
                                        {r.cove || emptySymbol}
                                      </span>
                                      <span style={{ fontSize: 12 }}>
                                        {t("tables.coves_505.incoterm", "Incoterm")}:{" "}
                                        <strong>{r.incoterm || emptySymbol}</strong>
                                      </span>
                                      <span style={{ fontSize: 12 }}>
                                        {t("tables.coves_505.supplier", "Supplier")}:{" "}
                                        {r.proveedor_nombre ||
                                          r.proveedor_id ||
                                          emptySymbol}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-muted" style={{ fontSize: 13 }}>
                                {emptySymbol}
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="text-muted mb-1" style={{ fontSize: 11 }}>
                              {t("labels.records_506", "Records 506")}
                            </div>
                            {list506.length ? (
                              <div className="d-flex flex-column gap-1">
                                {list506.map((r, i) => (
                                  <div
                                    key={`506-${ped}-${i}`}
                                    className="d-flex align-items-center gap-2"
                                  >
                                    <span className="badge bg-light text-dark border">
                                      #{r.consecutivo || i + 1}
                                    </span>
                                    <span className="text-dark" style={{ fontSize: 13 }}>
                                      {r.fecha || emptySymbol}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-muted" style={{ fontSize: 13 }}>
                                {emptySymbol}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-12 col-lg-6">
                        <div className="border rounded-4 p-3 h-100">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="fw-semibold">
                              {t("sections.identifiers", "Identifiers")}
                            </span>
                            <span className="text-muted" style={{ fontSize: 11 }}>
                              507
                            </span>
                          </div>

                          {list507.length ? (
                            <div className="table-responsive">
                              <table className="table table-sm mb-0" style={{ fontSize: 13 }}>
                                <thead>
                                  <tr>
                                    <th>{t("tables.identifiers.key", "Key")}</th>
                                    <th>{t("tables.identifiers.value", "Value")}</th>
                                    <th>{t("tables.identifiers.comp1", "Comp 1")}</th>
                                    <th>{t("tables.identifiers.comp2", "Comp 2")}</th>
                                    <th>{t("tables.identifiers.comp3", "Comp 3")}</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {list507.map((r, i) => (
                                    <tr key={`507-${ped}-${i}`}>
                                      <td className="fw-semibold">{r.clave || emptySymbol}</td>
                                      <td>{r.identificador || emptySymbol}</td>
                                      <td>{r.complemento_1 || emptySymbol}</td>
                                      <td>{r.complemento_2 || emptySymbol}</td>
                                      <td>{r.complemento_3 || emptySymbol}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="text-muted" style={{ fontSize: 13 }}>
                              {emptySymbol}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="col-12 col-lg-6">
                        <div className="border rounded-4 p-3 h-100">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="fw-semibold">
                              {t("sections.contributions", "Contributions")}
                            </span>
                            <span className="text-muted" style={{ fontSize: 11 }}>
                              509 / 510
                            </span>
                          </div>

                          <div className="row g-2">
                            <div className="col-12">
                              <div className="border rounded-4 p-2">
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                  <span className="fw-semibold">
                                    {t("sections.amounts", "Amounts")}
                                  </span>
                                  <span className="text-muted" style={{ fontSize: 11 }}>
                                    509
                                  </span>
                                </div>

                                {list509.length ? (
                                  <div className="table-responsive">
                                    <table
                                      className="table table-sm mb-0"
                                      style={{ fontSize: 13 }}
                                    >
                                      <thead>
                                        <tr>
                                          <th>
                                            {t("tables.amounts_509.code", "Code")}
                                          </th>
                                          <th>
                                            {t("tables.amounts_509.amount", "Amount")}
                                          </th>
                                          <th>
                                            {t(
                                              "tables.amounts_509.pay_method",
                                              "Pay method"
                                            )}
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {list509.map((r, i) => (
                                          <tr key={`509-${ped}-${i}`}>
                                            <td className="fw-semibold">
                                              {r.contribucion || emptySymbol}
                                            </td>
                                            <td>{r.importe || emptySymbol}</td>
                                            <td>{r.forma_pago || emptySymbol}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="text-muted" style={{ fontSize: 13 }}>
                                    {emptySymbol}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="col-12">
                              <div className="border rounded-4 p-2">
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                  <span className="fw-semibold">
                                    {t("sections.bases", "Bases")}
                                  </span>
                                  <span className="text-muted" style={{ fontSize: 11 }}>
                                    510
                                  </span>
                                </div>

                                {list510.length ? (
                                  <div className="table-responsive">
                                    <table
                                      className="table table-sm mb-0"
                                      style={{ fontSize: 13 }}
                                    >
                                      <thead>
                                        <tr>
                                          <th>
                                            {t("tables.bases_510.code", "Code")}
                                          </th>
                                          <th>
                                            {t("tables.bases_510.rate", "Rate")}
                                          </th>
                                          <th>
                                            {t("tables.bases_510.base", "Base")}
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {list510.map((r, i) => (
                                          <tr key={`510-${ped}-${i}`}>
                                            <td className="fw-semibold">
                                              {r.contribucion || emptySymbol}
                                            </td>
                                            <td>{r.tasa || emptySymbol}</td>
                                            <td>{r.base || emptySymbol}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="text-muted" style={{ fontSize: 13 }}>
                                    {emptySymbol}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12">
                        <div className="alert alert-light border rounded-4 mb-0">
                          <div className="text-muted" style={{ fontSize: 12 }}>
                            {t(
                              "notes.record_511_not_displayed",
                              "Note: Record 511 (remarks) is not displayed here."
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading) return <InlineLoader />;

  if (error) {
    return (
      <div className="alert alert-danger rounded-4 border-0 shadow-sm">
        <div className="fw-bold mb-1">
          {t("messages.could_not_process", "Could not process the file")}
        </div>
        <div>{error}</div>
      </div>
    );
  }

  if (!parsed) {
    return (
      <div className="alert alert-light border rounded-4 shadow-sm mb-0">
        <div className="fw-semibold">
          {t("messages.no_data_title", "No data loaded yet")}
        </div>
        <div className="text-muted" style={{ fontSize: 12 }}>
          {t(
            "messages.no_data_hint",
            "Upload a valid M File to display the detected packages."
          )}
        </div>
      </div>
    );
  }

  const pedimentosCount = parsed?.meta?.pedimentos?.length || 0;

  return (
    <div className="d-flex flex-column gap-3 w-100">
      <div className="rounded-4 border bg-white shadow-sm p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex flex-column">
            <span className="fw-bold">
              {t("summary.title", "Summary")}
            </span>
            <span className="text-muted" style={{ fontSize: 12 }}>
              {t("summary.meta", "Pedimentos: {pedimentos} • Packages: {packages} • Lines: {lines}", {
                pedimentos: pedimentosCount,
                packages: parsed?.meta?.packagesCount || 0,
                lines: parsed?.meta?.totalLines || 0,
              })}
            </span>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {(parsed?.meta?.pedimentos || []).map((p) => (
              <span key={`ped-${p}`} className="badge bg-dark">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <GeneralPedimentosSummary parsed={parsed} />

      <MFileSetsCards packages={parsed?.packages || []} parsed={parsed} />
    </div>
  );
}
