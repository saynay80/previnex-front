import { useEffect, useState, useMemo } from "react";
import apiService from "@/services/apiService";
import Modal from "@/components/shared/Modal";
import Table from "@/components/table/Table";
import createMaritimePaymentDetailsColumns from "./MaritimePaymentDetailsColumns";
import MaritimeUploadInvoiceModal from "./MaritimeUploadInvoiceModal";

const MaritimePaymentDetailsModal = ({ isOpen, onClose, operationData }) => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [paymentRequestSelected, setPaymentRequestSelected] = useState({});

    const fetchPaymentDetails = async () => {
        setLoading(true);
        try {
            const payload = {
                master_bl: operationData.master_bl,
            };

            const res = await apiService.post("/maritime-payment-details", payload);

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
        () => createMaritimePaymentDetailsColumns(handleOpenUploadModal),
        []
    );

    if (!isOpen) return null;

    return (
        <>
            <Modal
                title="Detalles de pago - Operaciones Marítimas"
                onClose={onClose}
                size="modal-xl"
                hideSaveButton={true}
            >
                <p className="text-muted small mb-3">
                    Aquí podrás consultar las solicitudes de pago asociadas a la
                    operación marítima.
                </p>

                <Table
                    id="maritime-payment-details-table"
                    columns={columns}
                    data={payments}
                    loading={loading}
                    showSearch={false}
                    showPagination={false}
                />
            </Modal>

            <MaritimeUploadInvoiceModal
                isOpen={isUploadModalOpen}
                onClose={handleCloseUploadModal}
                onUploaded={fetchPaymentDetails}
                operationData={operationData}
                paymentRequest={paymentRequestSelected}
            />
        </>
    );
};

export default MaritimePaymentDetailsModal;