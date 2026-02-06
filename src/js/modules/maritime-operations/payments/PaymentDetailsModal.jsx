import { useEffect, useState, useMemo } from "react";
import apiService from "@/services/apiService";
import Modal from "@/components/shared/Modal";
import Table from "@/components/table/Table";
import createPaymentDetailsColumns from "./PaymentDetailsColumns";
import UploadInvoiceModal from "./UploadInvoiceModal";

const PaymentDetailsModal = ({ isOpen, onClose, operationData }) => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [paymentRequestSelected, setPaymentRequestSelected] = useState({});

    const fetchPaymentDetails = async () => {
        setLoading(true);
        try {
            const payload = {
                pedimento: operationData.pedimento_number,
                guia: operationData.guide_number,
            };

            const res = await apiService.post("/payment-details", payload);

            if (res.data) {
                setPayments(res.data ?? []);
            } else {
                setPayments([]);
            }
        } catch (error) {
            console.error("Error al obtener detalles de pago:", error);
            setPayments([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen || !operationData) return;
        fetchPaymentDetails();
    }, [isOpen, operationData]);

    const handleOpenUploadModal = (row) => {
        setPaymentRequestSelected(row);
        setIsUploadModalOpen(true);
    };
    const handleCloseUploadModal = () => {
        setPaymentRequestSelected({});
        setIsUploadModalOpen(false);
    };

    const columns = useMemo(
        () => createPaymentDetailsColumns(handleOpenUploadModal),
        []
    );

    if (!isOpen) return null;

    return (
        <>
            <Modal
                title="Detalles de pago"
                onClose={onClose}
                size="modal-xl"
                hideSaveButton={true}
            >
                <p className="text-muted small mb-3">
                    Aquí podrás consultar las solicitudes de pago asociadas a la
                    operación.
                </p>

                <Table
                    id="payment-details-table"
                    columns={columns}
                    data={payments}
                    loading={loading}
                    showSearch={false}
                    showPagination={false}
                />
            </Modal>

            {/* Modal Subir factura */}
            <UploadInvoiceModal
                isOpen={isUploadModalOpen}
                onClose={handleCloseUploadModal}
                onUploaded={fetchPaymentDetails}
                operationData={operationData}
                paymentRequest={paymentRequestSelected}
            />
        </>
    );
};

export default PaymentDetailsModal;
