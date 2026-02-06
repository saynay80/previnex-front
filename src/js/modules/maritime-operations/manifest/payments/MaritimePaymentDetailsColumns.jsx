const API_URL = import.meta.env.VITE_API_URL;

const setButtonLoading = (
    button,
    loading,
    textWhenLoading = "Descargando..."
) => {
    if (!button) return;

    if (loading) {
        if (!button.dataset.originalHtml) {
            button.dataset.originalHtml = button.innerHTML;
        }
        button.disabled = true;
        button.innerHTML = `
            <span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
            ${textWhenLoading}
        `;
    } else {
        if (button.dataset.originalHtml) {
            button.innerHTML = button.dataset.originalHtml;
            delete button.dataset.originalHtml;
        }
        button.disabled = false;
    }
};

const downloadMaritimePaymentFile = async (documentId, buttonEl) => {
    if (!documentId) return;

    try {
        setButtonLoading(buttonEl, true);

        const token = localStorage.getItem("token") || "";

        const response = await fetch(
            `${API_URL}/maritime-payment-details/download-file`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "*/*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ document_id: documentId }),
            }
        );

        if (!response.ok) {
            const text = await response.text().catch(() => "");
            console.error(
                "Error al descargar archivo:",
                text || response.status
            );
            alert("No se pudo descargar el archivo.");
            return;
        }

        const blob = await response.blob();

        let filename = "archivo.pdf";
        const disposition =
            response.headers.get("Content-Disposition") ||
            response.headers.get("content-disposition");

        if (disposition) {
            const match = disposition.match(
                /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i
            );
            if (match && match[1]) {
                filename = match[1].replace(/['"]/g, "");
            }
        }

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Error inesperado al descargar archivo:", error);
        alert("Ocurrió un error al descargar el archivo.");
    } finally {
        setButtonLoading(buttonEl, false);
    }
};

const createMaritimePaymentDetailsColumns = (onOpenUploadModal) => [
    {
        Header: "Operación",
        accessor: "Num_Operacion",
    },
    {
        Header: "Referencia",
        accessor: "Referencia_Valem",
    },
    {
        Header: "Cliente",
        accessor: "Cliente",
    },
    {
        Header: "Importador/Exportador",
        accessor: "Operador",
    },
    {
        Header: "Concepto",
        accessor: "Concepto",
    },
    {
        Header: "Tipo solicitud",
        accessor: "Tipo_Solicitud",
    },
    {
        Header: "Monto",
        accessor: "Monto",
        Cell: ({ value }) =>
            new Intl.NumberFormat("es-MX", {
                style: "currency",
                currency: "MXN",
            }).format(value ?? 0),
    },
    {
        Header: "Usuario",
        accessor: "Id_Usuario_Valem",
    },
    {
        Header: "Fecha operación",
        accessor: "Fechope",
    },
    {
        Header: "Subir facturas",
        accessor: "subir_facturas",
        Cell: ({ row }) => {
            const documentId = row.original.Ruta_Factura;
            const hasFile = !!documentId;

            return hasFile ? (
                <div className="d-flex gap-2">
                    <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={(e) =>
                            downloadMaritimePaymentFile(documentId, e.currentTarget)
                        }
                    >
                        <i className="bi bi-save-fill me-1"></i>
                        Descargar
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        title="Modificar"
                        onClick={() => onOpenUploadModal(row.original)}
                    >
                        <i className="bi bi-pencil me-1"></i>
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenUploadModal(row.original)}
                >
                    <i className="bi bi-arrow-up-square-fill me-1"></i>
                    Subir
                </button>
            );
        },
    },
    {
        Header: "Anticipos",
        accessor: "anticipos",
        Cell: ({ row }) => {
            const requestType = row.original.Tipo_Solicitud;
            const documentId = row.original.Ruta_Anticipo;
            const hasFile = !!documentId;

            if (requestType === "ANTICIPO") {
                return hasFile ? (
                    <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={(e) =>
                            downloadMaritimePaymentFile(documentId, e.currentTarget)
                        }
                    >
                        <i className="bi bi-save-fill me-1"></i>
                        Descargar
                    </button>
                ) : (
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled
                    >
                        <i className="bi bi-x-circle-fill me-1"></i>
                        Sin archivo
                    </button>
                );
            } else {
                return (
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled
                    >
                        <i className="bi bi-x-circle-fill me-1"></i>
                        No aplica
                    </button>
                );
            }
        },
    },
    {
        Header: "Solicitud de pago",
        accessor: "solicitud_pago",
        Cell: ({ row }) => {
            const documentId = row.original.Ruta_solicitud;
            const hasFile = !!documentId;

            return hasFile ? (
                <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={(e) => downloadMaritimePaymentFile(documentId, e.currentTarget)}
                >
                    <i className="bi bi-save-fill me-1"></i>
                    Descargar
                </button>
            ) : (
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled
                >
                    <i className="bi bi-x-circle-fill me-1"></i>
                    Sin archivo
                </button>
            );
        },
    },
    {
        Header: "Comprobante pago administración",
        accessor: "pago_administracion",
        Cell: ({ row }) => {
            const documentId = row.original.rutaComprobantePago;
            const hasFile = !!documentId;

            return hasFile ? (
                <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={(e) => downloadMaritimePaymentFile(documentId, e.currentTarget)}
                >
                    <i className="bi bi-save-fill me-1"></i>
                    Descargar
                </button>
            ) : (
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled
                >
                    <i className="bi bi-x-circle-fill me-1"></i>
                    Sin archivo
                </button>
            );
        },
    },
    {
        Header: "Proforma",
        accessor: "proforma",
        Cell: ({ row }) => {
            const documentId = row.original.Ruta_proforma;
            const hasFile = !!documentId;

            return hasFile ? (
                <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={(e) => downloadMaritimePaymentFile(documentId, e.currentTarget)}
                >
                    <i className="bi bi-save-fill me-1"></i>
                    Descargar
                </button>
            ) : (
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled
                >
                    <i className="bi bi-x-circle-fill me-1"></i>
                    Sin archivo
                </button>
            );
        },
    },
    {
        Header: "Solicitud del proveedor",
        accessor: "solicitud_proveedor",
        Cell: () => (
            <button type="button" className="btn btn-danger btn-sm" disabled>
                <i className="bi bi-x-circle-fill me-1"></i>
                Sin archivo
            </button>
        ),
    },
];

export default createMaritimePaymentDetailsColumns;