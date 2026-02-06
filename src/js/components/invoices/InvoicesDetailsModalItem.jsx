import { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "@/components/shared/Modal";
import Table from "@/components/table/Table";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const moneyMXN = (value) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(
        Number(value ?? 0)
    );

const InvoiceDetailModalItem = ({
                                isOpen,
                                onClose,
                                operationData,
                                originModule = "manifest",
                                isRectified = false,
                                invoiceRow,
                                endpoint = "/invoices/detail",
                            }) => {
    const [loading, setLoading] = useState(false);
    const [invoice, setInvoice] = useState(null);
    const [items, setItems] = useState([]);

    const operationId = useMemo(() => {
        return (
            operationData?.id ??
            operationData?.operation_id ??
            operationData?.operationId ??
            null
        );
    }, [operationData]);

    const invoiceId = useMemo(() => {
        return invoiceRow?.id ?? invoiceRow?.invoice_id ?? null;
    }, [invoiceRow]);

    const fetchDetail = useCallback(async () => {
        if (!operationId || !invoiceId) return;

        setLoading(true);
        try {
            const params = new URLSearchParams({
                operation_id: String(operationId),
                origin_module: String(originModule),
                is_rectified: String(isRectified ? 1 : 0),
                invoice_id: String(invoiceId),
            }).toString();

            const res = await apiService.get(`${endpoint}?${params}`);
            const payload = res?.data ?? res;

            if (payload?.status === false) {
                await SweetAlert("error", {
                    title: "Error",
                    text: payload?.message || "No se pudo cargar el detalle.",
                });
                setInvoice(null);
                setItems([]);
                return;
            }

            const data = payload?.data ?? payload;
            setInvoice(data?.invoice ?? null);
            setItems(Array.isArray(data?.items) ? data.items : []);
        } catch (e) {
            console.error("[InvoiceDetailModal] fetch error:", e);
            await SweetAlert("error", {
                title: "Error",
                text: "Ocurrió un error al cargar el detalle.",
            });
            setInvoice(null);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [endpoint, operationId, originModule, isRectified, invoiceId]);

    useEffect(() => {
        if (!isOpen) return;
        setInvoice(null);
        setItems([]);
        fetchDetail();
    }, [isOpen, fetchDetail]);

    const itemColumns = useMemo(
        () => [
            { Header: "#", accessor: "id" },
            { Header: "Desc ES", accessor: "desc_es" },
            { Header: "Desc EN", accessor: "desc_en" },
            { Header: "Qty", accessor: "qty" },
            { Header: "Unidad", accessor: "unit_name" },
            { Header: "Moneda", accessor: "currency_name" },
            {
                Header: "Unitario",
                accessor: "unit_price",
                Cell: ({ value }) => moneyMXN(value),
            },
            {
                Header: "Total",
                accessor: "total",
                Cell: ({ value }) => moneyMXN(value),
            },
            { Header: "Mark", accessor: "mark" },
            { Header: "Bruto", accessor: "gross_weight" },
            { Header: "Neto", accessor: "net_weight" },
        ],
        []
    );

    if (!isOpen) return null;

    return (
        <Modal
            title={`Detalle de factura${invoice?.invoice_number ? ` • ${invoice.invoice_number}` : ""}`}
            onClose={onClose}
            size="modal-xl"
            hideSaveButton={true}
        >
            <div className="mb-3">
                <div className="row g-2">
                    <div className="col-md-3">
                        <div className="small text-muted">Proveedor</div>
                        <div className="fw-semibold">{invoice?.provider_name ?? "-"}</div>
                    </div>

                    <div className="col-md-3">
                        <div className="small text-muted">Incoterms</div>
                        <div className="fw-semibold">{invoice?.incoterms_name ?? "-"}</div>
                    </div>

                    <div className="col-md-4">
                        <div className="small text-muted">Número</div>
                        <div className="fw-semibold">{invoice?.invoice_number ?? "-"}</div>
                    </div>

                    <div className="col-md-4">
                        <div className="small text-muted">Fecha</div>
                        <div className="fw-semibold">{invoice?.invoice_date ?? "-"}</div>
                    </div>

                    <div className="col-md-4">
                        <div className="small text-muted">País origen</div>
                        <div className="fw-semibold">{invoice?.origin_country_name ?? "-"}</div>
                    </div>

                    <div className="col-md-6">
                        <div className="small text-muted">Operador</div>
                        <div className="fw-semibold">{invoice?.operator_name ?? "-"}</div>
                    </div>

                    <div className="col-md-3">
                        <div className="small text-muted">RFC</div>
                        <div className="fw-semibold">{invoice?.operator_rfc ?? "-"}</div>
                    </div>

                    <div className="col-md-12">
                        <div className="small text-muted">Domicilio fiscal operador</div>
                        <div className="fw-semibold">{invoice?.operator_fiscal_address ?? "-"}</div>
                    </div>
                </div>
            </div>

            <hr className="my-3" />

            <h6 className="mb-2">Items</h6>
            <Table
                id="invoice-items-table"
                columns={itemColumns}
                data={items}
                loading={loading}
                showSearch={false}
                showPagination={false}
            />

            <div className="mt-2 small text-muted">
                Total items: <b>{items.length}</b>
            </div>
        </Modal>
    );
};

export default InvoiceDetailModalItem;
