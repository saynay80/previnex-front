import React from "react";

const ManifestationValueCart = ({ t, items, onEdit, onDelete, readOnly = false }) => {
  if (!items || items.length === 0) {
    return (
      <div className="alert alert-info br-10 mb-0">
        <i className="bi bi-info-circle me-2"></i>
        {t("no_manifestations_added")}
      </div>
    );
  }

  const calculateTotals = (item) => {
    const paidTotal = parseFloat(item.paid_total) || 0;
    const toPayTotal = parseFloat(item.to_pay_total) || 0;
    
    // Incrementables desde operations (solo visualización)
    const incrementables = 
      (parseFloat(item.freight_amount) || 0) +
      (parseFloat(item.insurance_amount) || 0) +
      (parseFloat(item.packing_amount) || 0) +
      (parseFloat(item.other_incremental_amount) || 0);

    // Decrementables desde operations (solo visualización)
    const decrementables = 
      (parseFloat(item.freight_deductible) || 0) +
      (parseFloat(item.insurance_deductible) || 0) +
      (parseFloat(item.loading_deductible) || 0) +
      (parseFloat(item.unloading_deductible) || 0) +
      (parseFloat(item.other_deductible) || 0);

    // Total valor aduana: (precio_pagado + precio_por_pagar + incrementables) - decrementables
    const totalValorAduana = paidTotal + toPayTotal + incrementables - decrementables;

    return { 
      paidTotal,
      toPayTotal,
      incrementables, 
      decrementables, 
      totalValorAduana 
    };
  };

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-header bg-white border-bottom">
        <div className="d-flex align-items-center justify-content-between">
          <h6 className="fw-bold mb-0">
            <i className="bi bi-cart-check me-2 text-primary"></i>
            {t("manifestations_cart")}
          </h6>
          <span className="badge bg-primary">{items.length}</span>
        </div>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="text-center" style={{ width: 50 }}>#</th>
                <th>{t("valuation_method")}</th>
                <th>{t("figure_type")}</th>
                <th className="text-end">{t("paid_price")}</th>
                <th className="text-end">{t("to_pay_price")}</th>
                <th className="text-end">{t("incrementables")}</th>
                <th className="text-end">{t("decrementables")}</th>
                <th className="text-end">{t("total_customs_value")}</th>
                {!readOnly && <th className="text-center" style={{ width: 120 }}>{t("actions")}</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const { paidTotal, toPayTotal, incrementables, decrementables, totalValorAduana } = calculateTotals(item);
                
                return (
                  <tr key={index}>
                    <td className="text-center fw-bold">{index + 1}</td>
                    <td>
                      <small className="text-muted d-block">
                        {item.valuation_method_name || t("not_specified")}
                      </small>
                    </td>
                    <td>
                      <small className="text-muted d-block">
                        {item.figure_type_label || t("not_specified")}
                      </small>
                      {item.has_relationship && (
                        <span className="badge bg-warning text-dark mt-1">
                          <i className="bi bi-link-45deg me-1"></i>
                          {t("with_relationship")}
                        </span>
                      )}
                    </td>
                    <td className="text-end">
                      <span className="fw-semibold">
                        ${paidTotal.toFixed(2)}
                      </span>
                      <br />
                      <small className="text-muted">
                        {item.paid_currency_code || "USD"}
                      </small>
                    </td>
                    <td className="text-end">
                      <span className="fw-semibold">
                        ${toPayTotal.toFixed(2)}
                      </span>
                    </td>
                    <td className="text-end">
                      <span className="text-success fw-semibold">
                        +${incrementables.toFixed(2)}
                      </span>
                    </td>
                    <td className="text-end">
                      <span className="text-danger fw-semibold">
                        -${decrementables.toFixed(2)}
                      </span>
                    </td>
                    <td className="text-end">
                      <span className="fw-bold text-primary fs-6">
                        ${totalValorAduana.toFixed(2)}
                      </span>
                    </td>
                    {!readOnly && (
                      <td className="text-center">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => onEdit(index)}
                            title={t("edit")}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => onDelete(index)}
                            title={t("delete")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-footer bg-light border-top">
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted">
            {t("total_manifestations")}: <strong>{items.length}</strong>
          </span>
          <span className="text-muted">
            {t("grand_total_customs_value")}: 
            <strong className="text-primary ms-2 fs-5">
              ${items.reduce((sum, item) => sum + calculateTotals(item).totalValorAduana, 0).toFixed(2)}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};

export default ManifestationValueCart;