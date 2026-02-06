import React, { useMemo, useEffect, useState } from "react";
import { labels551, labels554, labels556, labels557, labels558 } from "@/modules/mfiles/utils/mfileFormat";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const getPath = (obj, path) =>
  String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

const formatTpl = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

const KV = ({ label, value, emptySymbol }) => (
  <div className="d-flex flex-column">
    <span className="text-muted" style={{ fontSize: 12 }}>
      {label}
    </span>
    <span className="fw-semibold text-truncate" title={String(value ?? "")}>
      {value || emptySymbol}
    </span>
  </div>
);

const SectionTitle = ({ icon, title, subtitle }) => (
  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
    <div className="d-flex align-items-center gap-2">
      <div
        className="rounded-circle d-flex align-items-center justify-content-center bg-dark bg-opacity-10"
        style={{ width: 34, height: 34 }}
      >
        <i className={`bi ${icon} text-dark`}></i>
      </div>
      <div className="d-flex flex-column">
        <span className="fw-bold">{title}</span>
        {subtitle ? (
          <span className="text-muted" style={{ fontSize: 12 }}>
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  </div>
);

export default function MFileSetCard({ item }) {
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

  const r551 = item?.records?.["551"] || [];
  const r554 = item?.records?.["554"] || [];
  const r556 = item?.records?.["556"] || [];
  const r557 = item?.records?.["557"] || [];
  const r558 = item?.records?.["558"] || [];

  const has558 = r558.length > 0;

  const primary551 = r551[0] || {};
  const primary558 = r558[0] || {};

  const headerBadges = useMemo(() => {
    const badges = [];
    if (item?.pedimento)
      badges.push({
        text: t("set_card.badges.pedimento", "Pedimento: {value}", { value: item.pedimento }),
        cls: "bg-dark",
      });
    if (item?.referencia)
      badges.push({
        text: t("set_card.badges.referencia", "Referencia: {value}", { value: item.referencia }),
        cls: "bg-primary",
      });
    if (has558 && primary558?.guia)
      badges.push({
        text: t("set_card.badges.guia", "Guía: {value}", { value: primary558.guia }),
        cls: "bg-success",
      });
    return badges;
  }, [item, has558, primary558, tx]);

  return (
    <div className="card border-0 shadow-sm rounded-4 w-100">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex flex-column">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-warning text-dark">
                {t("set_card.package_badge", "Paquete #{id}", { id: item?.packageId })}
              </span>
              {headerBadges.map((b, idx) => (
                <span key={`b-${idx}`} className={`badge ${b.cls}`}>
                  {b.text}
                </span>
              ))}
            </div>
            <span className="text-muted mt-2" style={{ fontSize: 12 }}>
              {t(
                "set_card.intro",
                "Este paquete agrupa los registros 551, 554, 556 y 557. El 558 puede venir o no dependiendo del archivo."
              )}
            </span>
          </div>
        </div>

        {has558 ? (
          <div className="rounded-4 border bg-light p-3 mb-3">
            <SectionTitle
              icon="bi-truck"
              title={t("set_card.sections.s558.title", "558 - Datos adicionales")}
              subtitle={t("set_card.sections.s558.subtitle", "Se extrae información del texto del registro 558.")}
            />
            <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              {labels558.map((f) => (
                <KV key={`558-${f.key}`} label={f.label} value={primary558?.[f.key]} emptySymbol={emptySymbol} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="rounded-4 border bg-white p-3 mb-3">
          <SectionTitle
            icon="bi-box-seam"
            title={t("set_card.sections.s551.title", "551 - Mercancía (partida)")}
            subtitle={t("set_card.sections.s551.subtitle", "Descripción y valores principales de la mercancía del registro 551.")}
          />
          <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {labels551.map((f) => (
              <KV key={`551-${f.key}`} label={f.label} value={primary551?.[f.key]} emptySymbol={emptySymbol} />
            ))}
          </div>
        </div>

        <div className="rounded-4 border bg-white p-3 mb-3">
          <SectionTitle
            icon="bi-shield-check"
            title={t("set_card.sections.s554.title", "554 - Normas")}
            subtitle={t("set_card.sections.s554.subtitle", "Cada 554 representa una norma/regla asociada a la partida.")}
          />
          {r554.length === 0 ? (
            <div className="text-muted">{t("set_card.sections.s554.empty", "Sin registros 554 en este paquete.")}</div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {r554.map((n, idx) => (
                <div key={`n-${idx}`} className="rounded-4 border bg-light p-3">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="badge bg-dark">{t("set_card.sections.s554.badge", "Norma #{id}", { id: idx + 1 })}</span>
                  </div>
                  <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                    {labels554.map((f) => (
                      <KV key={`554-${idx}-${f.key}`} label={f.label} value={n?.[f.key]} emptySymbol={emptySymbol} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-4 border bg-white p-3 mb-3">
          <SectionTitle
            icon="bi-list-check"
            title={t("set_card.sections.s556.title", "556 - Cantidades")}
            subtitle={t("set_card.sections.s556.subtitle", "Registros de cantidad y factor de conversión.")}
          />
          {r556.length === 0 ? (
            <div className="text-muted">{t("set_card.sections.s556.empty", "Sin registros 556 en este paquete.")}</div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {r556.map((q, idx) => (
                <div key={`q-${idx}`} className="rounded-4 border bg-light p-3">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="badge bg-dark">{t("set_card.sections.s556.badge", "Cantidad #{id}", { id: idx + 1 })}</span>
                  </div>
                  <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                    {labels556.map((f) => (
                      <KV key={`556-${idx}-${f.key}`} label={f.label} value={q?.[f.key]} emptySymbol={emptySymbol} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-4 border bg-white p-3 mb-3">
          <SectionTitle
            icon="bi-cash-coin"
            title={t("set_card.sections.s557.title", "557 - Tasas / Valores")}
            subtitle={t("set_card.sections.s557.subtitle", "Registros de tasa y valor relacionados al paquete.")}
          />
          {r557.length === 0 ? (
            <div className="text-muted">{t("set_card.sections.s557.empty", "Sin registros 557 en este paquete.")}</div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {r557.map((tt, idx) => (
                <div key={`t-${idx}`} className="rounded-4 border bg-light p-3">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="badge bg-dark">{t("set_card.sections.s557.badge", "Tasa #{id}", { id: idx + 1 })}</span>
                  </div>
                  <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                    {labels557.map((f) => (
                      <KV key={`557-${idx}-${f.key}`} label={f.label} value={tt?.[f.key]} emptySymbol={emptySymbol} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
