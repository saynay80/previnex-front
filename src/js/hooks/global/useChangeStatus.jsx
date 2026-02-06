import { useCallback } from "react";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const useChangeStatus = () => {
    const changeStatus = useCallback(async (endpoint, id, onStatusChanged) => {
        try {
            const response = await apiService.put(`${endpoint}/delete/${id}`);
            if (response) {
                SweetAlert("success", {
                    title: "Estado actualizado",
                    text: "El estado del registro ha sido actualizado correctamente.",
                });
                if (onStatusChanged) onStatusChanged(id);
            } else {
                throw new Error("No se recibió respuesta del servidor.");
            }
        } catch (error) {
            SweetAlert("error", {
                title: "Error",
                text: "Hubo un problema al actualizar el estado.",
            });
            console.error("Error al actualizar el estado:", error);
        }
    }, []);

    return { changeStatus };
};

export default useChangeStatus;
