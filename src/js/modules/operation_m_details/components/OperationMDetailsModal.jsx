import React, { useCallback, useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import {
  OperationM500Section,
  CommercialTermsM505Section,
  DatesM506Section,
  IdentifiersM507Section,
  CustomsAccountsM508Section,
  ContributionsM509Section,
  ContributionBasesM510Section,
} from "./OperationMDetailsSections";

const Field = ({ label, value, emptySymbol = "—" }) => {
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

const OperationMDetailsModal = ({ operationId, pedimento, reference, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [labels, setLabels] = useState({});

  const emptySymbol = labels?.labels?.empty || "—";

  const title = (() => {
    const parts = [];
    if (pedimento) parts.push(`${labels?.labels?.pedimento || 'Pedimento'}: ${String(pedimento)}`);
    if (reference) parts.push(`${labels?.labels?.reference || 'Referencia'}: ${String(reference)}`);
    return parts.length ? parts.join(" • ") : labels?.title || "Detalles de Operación";
  })();

  useEffect(() => {
    let alive = true;
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("operation_m_details", languageId);
      if (!alive) return;
      setLabels(json || {});
    })();
    return () => {
      alive = false;
    };
  }, []);

  const fetchDetails = useCallback(async () => {
    if (!operationId || loading) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ operation_id: String(operationId) }).toString();
      const response = await apiService.get(`/operations/m-details?${params}`);

      if (response.status && response.data) {
        setData(response.data);
      } else {
        setError(response.message || labels?.messages?.error || "Error al cargar los datos");
      }
    } catch (err) {
      console.error("API Error:", err);
      setError(err.message || labels?.messages?.error || "Error al cargar los datos");
    } finally {
      setLoading(false);
    }
  }, [operationId, loading, labels]);

  useEffect(() => {
    if (operationId && Object.keys(labels).length > 0) {
      fetchDetails();
    }
  }, [operationId, labels]);

  return (
    <Modal title={title} onClose={onClose} size="modal-xl">
      <div className="p-3" style={{ maxHeight: "80vh", overflowY: "auto" }}>
        {loading && (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">{labels?.messages?.loading || "Cargando..."}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-danger rounded-4">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </div>
        )}

        {!loading && !error && data && (
          <div className="d-flex flex-column gap-3">
            <div className="rounded-4 border bg-light p-3">
              <div className="row g-2">
                <div className="col-12 col-md-4">
                  <Field label={labels?.labels?.pedimento} value={data.pedimento_number} emptySymbol={emptySymbol} />
                </div>
                <div className="col-12 col-md-4">
                  <Field label={labels?.labels?.reference} value={data.reference_number} emptySymbol={emptySymbol} />
                </div>
                <div className="col-12 col-md-4">
                  <Field label={labels?.labels?.operation_id} value={data.operation_id} emptySymbol={emptySymbol} />
                </div>
              </div>
            </div>

            <OperationM500Section data={data.operation_500} labels={labels} emptySymbol={emptySymbol} />
            <CommercialTermsM505Section data={data.commercial_terms_505} labels={labels} emptySymbol={emptySymbol} />
            <DatesM506Section data={data.dates_506} labels={labels} emptySymbol={emptySymbol} />
            <IdentifiersM507Section data={data.identifiers_507} labels={labels} emptySymbol={emptySymbol} rfc={data.operation_500.cfdi_issuer_tax_id} />
            <CustomsAccountsM508Section data={data.customs_accounts_508} labels={labels} emptySymbol={emptySymbol} />
            <ContributionsM509Section data={data.contributions_509} labels={labels} emptySymbol={emptySymbol} />
            <ContributionBasesM510Section data={data.contribution_bases_510} labels={labels} emptySymbol={emptySymbol} />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OperationMDetailsModal;