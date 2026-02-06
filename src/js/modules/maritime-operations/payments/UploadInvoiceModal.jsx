import { useState, useEffect, useMemo } from "react";
import apiService from "@/services/apiService";
import Dropzone from "@/components/shared/Dropzone";
import Modal from "@/components/shared/Modal";
import SweetAlert from "@/components/sweet/SweetAlert";

const UploadInvoiceModal = ({
    isOpen,
    onClose,
    onUploaded,
    operationData,
    paymentRequest,
}) => {
    const [files, setFiles] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editReason, setEditReason] = useState("");

    const isEdit = useMemo(
        () => !!paymentRequest?.Ruta_Factura,
        [paymentRequest]
    );

    useEffect(() => {
        if (isOpen) {
            setFiles([]);
            setIsSubmitting(false);
            setEditReason("");
        }
    }, [isOpen, paymentRequest]);

    const handleUploaded = (uploadedFiles) => {
        setFiles(uploadedFiles);
    };

    const handleSaveUpload = async () => {
        if (!files.length) {
            SweetAlert("error", {
                title: "Sin archivo",
                text: "Debes seleccionar un archivo para subir.",
            });
            return;
        }

        if (!operationData || !paymentRequest) {
            console.error(
                "operationData o paymentRequest no fue proporcionado"
            );
            SweetAlert("error", {
                title: "Error",
                text: "No se encontró la información de la operación.",
            });
            return;
        }

        const file = files[0];

        const formData = new FormData();
        formData.append("file", file);
        formData.append("pedimento", operationData.pedimento_number);
        formData.append("guia", operationData.guide_number);
        formData.append("payment_request_id", paymentRequest.Num_Operacion);

        if (isEdit && editReason.trim()) {
            formData.append("correction_message", editReason.trim());
        }

        setIsSubmitting(true);

        try {
            const response = await apiService.postMultipart(
                "/payment-details/upload-invoice",
                formData
            );

            if (response?.status === false) {
                SweetAlert("error", {
                    title: "Error al subir",
                    text:
                        response.message ||
                        "Ocurrió un error al subir el archivo.",
                });
                return;
            }

            SweetAlert("success", {
                title: "Factura subida",
                text:
                    response?.success ||
                    "El archivo ha sido subido exitosamente.",
            });

            onUploaded?.();
            onClose();
        } catch (error) {
            console.error(error);
            SweetAlert("error", {
                title: "Error",
                text: "Ocurrió un error inesperado al subir el archivo.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal
            title={isEdit ? "Editar factura" : "Subir factura"}
            onClose={onClose}
            onSave={handleSaveUpload}
            saveButtonText={isSubmitting ? "Guardando..." : "Guardar"}
            size="modal-lg"
        >
            <p className="mb-3">
                {isEdit
                    ? "Actualiza la factura y describe el motivo de la edición."
                    : "Selecciona el archivo de la factura que deseas subir."}
            </p>

            {isEdit && (
                <div className="mb-3">
                    <label className="form-label fw-bold text-start">
                        Describe el motivo de la edición
                    </label>
                    <textarea
                        className="form-control"
                        rows={3}
                        value={editReason}
                        onChange={(e) => setEditReason(e.target.value)}
                        placeholder="Ejemplo: Se corrigió el monto, RFC, descripción, etc."
                    />
                </div>
            )}

            <Dropzone
                mimeTypesAccepted={[
                    "application/pdf",
                    "image/*",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    "application/zip",
                    "application/x-rar-compressed",
                    ".zip",
                    ".rar",
                ]}
                maxFiles={1}
                onUploaded={handleUploaded}
            />

            <p className="text-muted small mb-0">
                Se permiten archivos PDF, imágenes, Word, ZIP y RAR. Máximo 1
                archivo.
            </p>
        </Modal>
    );
};

export default UploadInvoiceModal;
