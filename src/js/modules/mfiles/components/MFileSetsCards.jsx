import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import MFileSetCard from "@/modules/mfiles/components/MFileSetCard";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const CHUNK_SIZE = 10;

const getPath = (obj, path) =>
  String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

const formatTpl = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

const getScrollParent = (el) => {
  if (!el) return null;
  let p = el.parentElement;
  while (p) {
    const style = window.getComputedStyle(p);
    const overflowY = style.overflowY;
    if (overflowY === "auto" || overflowY === "scroll") return p;
    p = p.parentElement;
  }
  return null;
};

export default function MFileSetsCards({ packages, parsed }) {
  const [tx, setTx] = useState({});

  const [startIndex, setStartIndex] = useState(0);
  const [query, setQuery] = useState("");
  const cardsTopRef = useRef(null);
  const pendingScrollRef = useRef(false);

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

  const t = useCallback(
    (key, varsOrFallback = undefined, maybeFallback = undefined) => {
      const raw = getPath(tx, key);

      if (typeof varsOrFallback === "object" && varsOrFallback !== null) {
        const fallback = typeof maybeFallback === "string" ? maybeFallback : key;
        const text = raw === undefined ? fallback : raw;
        return formatTpl(text, varsOrFallback);
      }

      const fallback = typeof varsOrFallback === "string" ? varsOrFallback : key;
      return raw === undefined ? fallback : raw;
    },
    [tx]
  );

  const filtered = useMemo(() => {
    const list = Array.isArray(packages) ? packages : [];
    const q = query.trim().toLowerCase();
    if (!q) return list;

    return list.filter((p) => {
      const tracking = String(p?.computed?.tracking || p?.referencia || "").toLowerCase();
      const partNumber = String(p?.secuencia || "").toLowerCase();
      const first558 = (p?.records?.["558"] || [])[0] || {};
      const position = String(first558?.posicion || "").toLowerCase();
      const pedimento = String(p?.pedimento || "").toLowerCase();
      const productKey = String(p?.computed?.clave_producto || "").toLowerCase();

      return (
        tracking.includes(q) ||
        partNumber.includes(q) ||
        position.includes(q) ||
        pedimento.includes(q) ||
        productKey.includes(q)
      );
    });
  }, [packages, query]);

  const total = filtered.length;
  const visible = useMemo(
    () => filtered.slice(startIndex, startIndex + CHUNK_SIZE),
    [filtered, startIndex]
  );

  const hasPrev = startIndex > 0;
  const hasNext = startIndex + CHUNK_SIZE < total;

  const startShown = total ? startIndex + 1 : 0;
  const endShown = total ? Math.min(startIndex + CHUNK_SIZE, total) : 0;

  const scrollToCardsTop = useCallback(() => {
    const anchor = cardsTopRef.current;
    if (!anchor) return;

    const scroller = getScrollParent(anchor);
    const top = anchor.offsetTop;

    const doScroll = () => {
      if (!scroller) {
        window.scrollTo({ top: Math.max(top - 12, 0), behavior: "smooth" });
        return;
      }
      scroller.scrollTo({ top: Math.max(top - 12, 0), behavior: "smooth" });
    };

    requestAnimationFrame(() => requestAnimationFrame(doScroll));
  }, []);

  const viewNext = useCallback(() => {
    if (!hasNext) return;
    pendingScrollRef.current = true;
    setStartIndex((v) => Math.min(v + CHUNK_SIZE, Math.max(total - CHUNK_SIZE, 0)));
  }, [hasNext, total]);

  const viewPrev = useCallback(() => {
    if (!hasPrev) return;
    pendingScrollRef.current = true;
    setStartIndex((v) => Math.max(v - CHUNK_SIZE, 0));
  }, [hasPrev]);

  useEffect(() => {
    setStartIndex(0);
  }, [query]);

  useEffect(() => {
    setStartIndex((v) => Math.min(v, Math.max(total - CHUNK_SIZE, 0)));
  }, [total]);

  useEffect(() => {
    if (!pendingScrollRef.current) return;
    pendingScrollRef.current = false;
    scrollToCardsTop();
  }, [startIndex, scrollToCardsTop]);

  if (!packages?.length) return null;

  return (
    <div className="d-flex flex-column gap-3 w-100">
      <div className="position-sticky top-0 z-3">
        <div className="rounded-4 border bg-white shadow-sm p-3">
          <div className="d-flex flex-column gap-2">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="badge bg-dark">
                  {t("sets_cards.toolbar.showing", { start: startShown, end: endShown, total })}
                </span>
                {query.trim() ? (
                  <span className="badge bg-primary">
                    {t("sets_cards.toolbar.filter_active")}
                  </span>
                ) : (
                  <span className="badge bg-secondary">
                    {t("sets_cards.toolbar.no_filter")}
                  </span>
                )}
              </div>

              {query.trim() ? (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-4"
                  onClick={() => setQuery("")}
                >
                  {t("sets_cards.toolbar.clear")}
                </button>
              ) : null}
            </div>

            <div
              className="d-flex align-items-center gap-2 rounded-4 border bg-light px-3 py-2"
              style={{ minHeight: 44 }}
            >
              <i className="bi bi-search text-muted"></i>
              <input
                type="text"
                className="form-control border-0 bg-transparent p-0"
                style={{ boxShadow: "none", outline: "none" }}
                placeholder={t("sets_cards.toolbar.search_placeholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query.trim() ? (
                <button
                  type="button"
                  className="btn btn-sm btn-light border rounded-4"
                  onClick={() => setQuery("")}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div ref={cardsTopRef} />

      {hasPrev ? (
        <div className="w-100 d-flex justify-content-center">
          <button
            type="button"
            className="btn btn-outline-dark rounded-4 px-4 py-2 d-flex align-items-center gap-2"
            onClick={viewPrev}
          >
            <i className="bi bi-chevron-up"></i>
            {t("sets_cards.pagination.view_prev", { count: CHUNK_SIZE })}
          </button>
        </div>
      ) : null}

      {visible.map((item) => (
        <div key={`pkg-${item.packageId}`} className="w-100">
          <MFileSetCard item={item} />
        </div>
      ))}

      {hasNext ? (
        <div className="w-100 d-flex justify-content-center">
          <button
            type="button"
            className="btn btn-success rounded-4 px-4 py-2 shadow-sm d-flex align-items-center gap-2"
            onClick={viewNext}
          >
            <i className="bi bi-chevron-down"></i>
            {t("sets_cards.pagination.view_next", { count: CHUNK_SIZE })}
          </button>
        </div>
      ) : (
        <div className="alert alert-light border rounded-4 mb-0">
          <div className="fw-semibold">{t("sets_cards.end.title")}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>
            {t("sets_cards.end.subtitle")}
          </div>
        </div>
      )}
    </div>
  );
}
