import React from "react";

const InvoicesPanel = ({ onRequestClick, onDetailsClick, disabled }) => {
    return (
        <div className="card shadow-sm border-0 w-100 h-100 d-flex flex-column br-10">
            <div
                className="px-3 py-3 text-center text-white rounded-top"
                style={{
                    background: "linear-gradient(20000deg, #0f766e 0%, #14b8a6 35%, #2dd4bf 100%)",
                }}
            >
                <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-white bg-opacity-10 mb-2"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-layout-text-sidebar-reverse fs-4" />
                </div>
                <h6
                    className="fw-bold mb-0 text-uppercase"
                    style={{ letterSpacing: ".09em" }}
                >
                    Facturas
                </h6>
                <small className="d-block mt-1 text-white">
                    Control de Facturacion ligadas a esta operación.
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
                        <i className="bi bi-upload" />
                        <span>Cargar facturas</span>
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-primary fw-semibold w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                        onClick={onDetailsClick}
                        disabled={disabled}
                    >
                        <i className="bi bi-list-ul" />
                        <span>Ver facturas</span>
                    </button>

                    <small className="text-muted text-center mt-1">
                        Carga y consulta de facturas de la operación.
                    </small>
                </div>

                <div className="mt-3 small text-muted">
                    <div className="border-top pt-3">
                        <p className="mb-1">
                            Mantén actualizada la documentación fiscal asociada.
                        </p>
                        <p className="mb-0">
                            Usa este panel para cargar nuevos comprobantes y revisar el historial.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoicesPanel;
