import React from "react";

const PaymentRequestPanel = ({ onRequestClick, onDetailsClick, disabled }) => {
    return (
        <div className="card shadow-sm border-0 w-100 h-50 d-flex flex-column br-10">
            <div
                className="px-3 py-3 text-center text-white rounded-top"
                style={{
                    background:
                        "linear-gradient(20000deg, #0d6efd 0%, #1f8ef1 35%, #00c4ff 100%)",
                }}
            >
                <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-white bg-opacity-10 mb-2"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-receipt-cutoff fs-4" />
                </div>
                <h6
                    className="fw-bold mb-0 text-uppercase"
                    style={{ letterSpacing: ".09em" }}
                >
                    SOLICITUD DE PAGOS
                </h6>
                <small className="d-block mt-1 text-white">
                   Control de solicitudes ligadas a esta operación.
                </small>
            </div>
            <div className="card-body d-flex flex-column justify-content-between">
                <div className="mt-2 d-flex flex-column gap-2">
                    <button
                        type="button"
                        className="btn btn-success fw-semibold w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                        onClick={onRequestClick}
                        disabled={disabled}
                    >
                        <i className="bi bi-clipboard-check" />
                        <span>Solicitar pago</span>
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-primary fw-semibold w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                        onClick={onDetailsClick}
                        disabled={disabled}
                    >
                        <i className="bi bi-list-ul" />
                        <span>Detalles de pago</span>
                    </button>

                    <small className="text-muted text-center mt-1 d-block">
                        {disabled
                            ? "Para realizar los pagos la operación tiene que estar concluida."
                            : "Realiza los pagos correspondientes."}
                    </small>
                </div>
            </div>
        </div>
    );
};

export default PaymentRequestPanel;
