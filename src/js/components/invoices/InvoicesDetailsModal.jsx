import { useEffect, useMemo, useState, useCallback } from "react";
import apiService from "@/services/apiService";
import Modal from "@/components/shared/Modal";
import Table from "@/components/table/Table";
import createInvoicesDetailsColumns from "./InvoicesDetailsColumns";
import SweetAlert from "@/components/sweet/SweetAlert";
import InvoiceDetailModalItem from "./InvoicesDetailsModalItem.jsx";
import InvoicesWizardModal from "./InvoicesWizardModal.jsx";

const normalizePaginator = (payload) => {
    if (!payload || typeof payload !== "object") return null;
    if (!Array.isArray(payload.data)) return null;
    if (payload.current_page == null && payload.total == null) return null;

    return {
        rows: payload.data,
        meta: {
            current_page: Number(payload.current_page ?? 1),
            last_page: Number(payload.last_page ?? 1),
            total: Number(payload.total ?? payload.data.length ?? 0),
            per_page: Number(payload.per_page ?? 10),
        },
    };
};

const setButtonLoading = (button, loading, textWhenLoading = "Procesando...") => {
    if (!button) return;

    if (loading) {
        if (!button.dataset.originalHtml) button.dataset.originalHtml = button.innerHTML;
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

const saveBlob = (blob, filename = "archivo.pdf") => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};

const getFilenameFromHeaders = (headersMap, fallback = "archivo.pdf") => {
    const disposition =
        headersMap?.["content-disposition"] ||
        headersMap?.["Content-Disposition"] ||
        "";

    if (!disposition) return fallback;

    const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i);
    if (match && match[1]) return match[1].replace(/['"]/g, "");

    return fallback;
};

const downloadBinaryGet = async (endpoint, payload, buttonEl, loadingText = "Generando...") => {
    if (!endpoint) return;

    try {
        setButtonLoading(buttonEl, true, loadingText);

        const res = await apiService.getBlob(endpoint, {
            params: payload,
            accept: "application/pdf",
        });

        if (res?.expired) {
            await SweetAlert("warning", {
                title: "Sesión expirada",
                text: "Tu sesión expiró. Vuelve a iniciar sesión.",
            });
            return;
        }

        if (!res?.ok) {
            await SweetAlert("error", {
                title: "Error",
                text: res?.message || "No se pudo descargar el archivo.",
            });
            return;
        }

        const filename = getFilenameFromHeaders(res.headers, "archivo.pdf");
        saveBlob(res.data, filename);
    } catch (error) {
        console.error("Error inesperado al descargar:", error);
        await SweetAlert("error", {
            title: "Error",
            text: "Ocurrió un error inesperado al descargar.",
        });
    } finally {
        setButtonLoading(buttonEl, false);
    }
};

const InvoicesDetailsModal = ({
                                  isOpen,
                                  onClose,
                                  operationData,
                                  isRectified = false,
                                  originModule = "manifest",
                                  endpoint = "/invoices/by-operation",
                                  printInvoiceEndpoint = "/invoice/download",
                                  packingListEndpoint = "/packing-list/download",
                                  deleteEndpoint = "/invoices/delete",
                                  detailEndpoint = "/invoices/detail",
                                  updateEndpoint = "/invoices/update",
                              }) => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [invoiceSelected, setInvoiceSelected] = useState(null);
    const [serverMode, setServerMode] = useState(true);
    const [showInvoicesWizard, setShowInvoicesWizard] = useState(false);
    const [wizardPrefill, setWizardPrefill] = useState(null);
    const [wizardInvoiceId, setWizardInvoiceId] = useState(null);
    const [search, setSearch] = useState("");
    const [perPage, setPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10,
    });

    const operationId = useMemo(() => {
        return (
            operationData?.id ??
            operationData?.operation_id ??
            operationData?.operationId ??
            null
        );
    }, [operationData]);

    const ctx = useMemo(() => {
        return {
            operation_id: operationId,
            origin_module: originModule,
            is_rectified: isRectified ? 1 : 0,
        };
    }, [operationId, originModule, isRectified]);

    const fetchInvoices = useCallback(async () => {
        if (!operationId) {
            console.warn("[InvoicesDetailsModal] No operation id yet:", operationData);
            return;
        }

        setLoading(true);
        try {
            const params = {
                operation_id: operationId,
                origin_module: originModule,
                is_rectified: isRectified ? 1 : 0,
                per_page: perPage,
                page,
                search: search || "",
            };

            const qs = new URLSearchParams(params).toString();
            const url = `${endpoint}?${qs}`;

            const res = await apiService.get(url);
            const payload = res?.data ?? res;

            const normalized = normalizePaginator(payload);
            if (normalized) {
                setServerMode(true);
                setRows(normalized.rows);
                setMeta(normalized.meta);
                return;
            }

            const list = Array.isArray(payload)
                ? payload
                : Array.isArray(payload?.data)
                    ? payload.data
                    : [];

            setServerMode(false);
            setRows(list);
        } catch (e) {
            console.error("[InvoicesDetailsModal] fetch error:", e);
            setRows([]);
        } finally {
            setLoading(false);
        }
    }, [
        operationId,
        operationData,
        originModule,
        isRectified,
        perPage,
        page,
        search,
        endpoint,
    ]);

    useEffect(() => {
        if (!isOpen) return;

        setRows([]);
        setLoading(false);
        setSearch("");
        setPerPage(10);
        setPage(1);
        setMeta({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
        setShowDetailModal(false);
        setInvoiceSelected(null);
        setShowInvoicesWizard(false);
        setWizardPrefill(null);
        setWizardInvoiceId(null);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        if (!operationId) return;
        fetchInvoices();
    }, [isOpen, operationId, perPage, page, search, fetchInvoices]);

    const onOpenDetail = useCallback((row) => {
        setInvoiceSelected(row);
        setShowDetailModal(true);
    }, []);

    const onPrintInvoice = useCallback(
        async (row, btn) => {
            const payload = { ...ctx, invoice_id: row?.id };
            await downloadBinaryGet(printInvoiceEndpoint, payload, btn, "Generando...");
        },
        [ctx, printInvoiceEndpoint]
    );

    const onPrintPackingList = useCallback(
        async (row, btn) => {
            const payload = { ...ctx, invoice_id: row?.id };
            await downloadBinaryGet(packingListEndpoint, payload, btn, "Generando...");
        },
        [ctx, packingListEndpoint]
    );

    const onOpenEdit = useCallback(
        async (row) => {
            const invoiceId = row?.id ?? row?.invoice_id;
            if (!invoiceId || !operationId) return;

            try {
                const params = new URLSearchParams({
                    operation_id: String(operationId),
                    origin_module: String(originModule),
                    is_rectified: String(isRectified ? 1 : 0),
                    invoice_id: String(invoiceId),
                }).toString();

                const res = await apiService.get(`${detailEndpoint}?${params}`);
                const payload = res?.data ?? res;

                if (payload?.status === false) {
                    await SweetAlert("error", {
                        title: "Error",
                        text: payload?.message || "No se pudo cargar el detalle para edición.",
                    });
                    return;
                }

                const data = payload?.data ?? payload;

                setWizardInvoiceId(invoiceId);
                setWizardPrefill({
                    invoice: data?.invoice ?? null,
                    items: Array.isArray(data?.items) ? data.items : [],
                });

                setShowInvoicesWizard(true);
            } catch (e) {
                console.error("[InvoicesDetailsModal] edit load error:", e);
                await SweetAlert("error", {
                    title: "Error",
                    text: "Ocurrió un error al cargar la factura para edición.",
                });
            }
        },
        [operationId, originModule, isRectified, detailEndpoint]
    );

    const onDelete = useCallback(
        async (row, btn) => {
            const resp = await SweetAlert("warning", {
                title: "Confirmar",
                text: "¿Deseas eliminar esta factura?",
                showCancelButton: true,
                confirmButtonText: "Sí, eliminar",
                cancelButtonText: "Cancelar",
                reverseButtons: true,
            });

            if (!resp?.isConfirmed) return;

            setButtonLoading(btn, true, "Eliminando...");
            try {
                const payload = { ...ctx, invoice_id: row?.id };
                const res = await apiService.post(deleteEndpoint, payload);

                const ok = res?.status === true || res?.data?.status === true;
                if (!ok) {
                    await SweetAlert("error", {
                        title: "Error",
                        text: res?.message || res?.data?.message || "No se pudo eliminar.",
                    });
                    return;
                }

                await SweetAlert("success", {
                    title: "Eliminado",
                    text: "Factura eliminada correctamente.",
                });

                await fetchInvoices();
            } catch (e) {
                console.error("[InvoicesDetailsModal] delete error:", e);
                await SweetAlert("error", {
                    title: "Error",
                    text: "Ocurrió un error al eliminar.",
                });
            } finally {
                setButtonLoading(btn, false);
            }
        },
        [ctx, deleteEndpoint, fetchInvoices]
    );

    const columns = useMemo(
        () =>
            createInvoicesDetailsColumns({
                onOpenDetail,
                onPrintInvoice,
                onPrintPackingList,
                onOpenEdit,
                onDelete,
            }),
        [onOpenDetail, onPrintInvoice, onPrintPackingList, onOpenEdit, onDelete]
    );

    if (!isOpen) return null;

    return (
        <>
            <Modal title="Ver facturas" onClose={onClose} size="modal-xl" hideSaveButton={true}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div className="d-flex align-items-center gap-2">
                        <span className="text-muted">Mostrar</span>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: 90 }}
                            value={perPage}
                            onChange={(e) => {
                                setPage(1);
                                setPerPage(Number(e.target.value));
                            }}
                            disabled={loading}
                        >
                            {[10, 25, 50, 100].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <span className="text-muted">registros</span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span className="text-muted">Buscar:</span>
                        <input
                            className="form-control form-control-sm"
                            style={{ width: 240 }}
                            value={search}
                            onChange={(e) => {
                                setPage(1);
                                setSearch(e.target.value);
                            }}
                            placeholder="Buscar..."
                            disabled={loading}
                        />
                    </div>
                </div>

                <Table
                    id="invoices-details-table"
                    columns={columns}
                    data={rows}
                    loading={loading}
                    showSearch={false}
                    showPagination={false}
                />

                {serverMode && (
                    <div className="d-flex flex-wrap justify-content-between align-items-center mt-3">
                        <div className="text-muted small">
                            {(() => {
                                const total = Number(meta.total ?? 0);
                                const cp = Number(meta.current_page ?? page);
                                const pp = Number(meta.per_page ?? perPage);
                                const from = total === 0 ? 0 : (cp - 1) * pp + 1;
                                const to = Math.min(cp * pp, total);
                                return `Mostrando registros del ${from} al ${to} de un total de ${total} registros`;
                            })()}
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                disabled={loading || page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                            >
                                Anterior
                            </button>

                            <span className="badge bg-light text-dark">{page}</span>

                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                disabled={loading || page >= Number(meta.last_page ?? 1)}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <InvoiceDetailModalItem
                isOpen={showDetailModal}
                onClose={() => {
                    setShowDetailModal(false);
                    setInvoiceSelected(null);
                }}
                operationData={operationData}
                originModule={originModule}
                isRectified={isRectified}
                invoiceRow={invoiceSelected}
                endpoint={detailEndpoint}
            />
            <InvoicesWizardModal
                isOpen={showInvoicesWizard}
                onClose={async () => {
                    setShowInvoicesWizard(false);
                    setWizardPrefill(null);
                    setWizardInvoiceId(null);
                    await fetchInvoices();
                }}
                operationData={operationData}
                isRectified={isRectified}
                originModule={originModule}
                saveEndpoint={updateEndpoint}
                mode="edit"
                invoiceId={wizardInvoiceId}
                prefillData={wizardPrefill}
            />
        </>
    );
};

export default InvoicesDetailsModal;
