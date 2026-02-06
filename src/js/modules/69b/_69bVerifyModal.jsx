import React, { useState } from "react";
import Modal from "@/components/shared/Modal";
import Button from "@/components/shared/Button";
import InputField from "@/components/shared/InputField";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const VerifyModalContent = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [result, setResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleVerify = async (e) => {
    e?.preventDefault?.();
    if (!searchTerm.trim()) {
      SweetAlert("warning", {
        title: "Campo vacío",
        text: "Por favor ingrese un RFC o Razón Social para verificar.",
      });
      return;
    }

    setLoading(true);
    setResult(null);
    setHasSearched(false);

    try {
      const response = await apiService.post("/69b/verify", {
        search: searchTerm,
      });

      if (response && Array.isArray(response)) {
        setResult(response);
      } else if (response && response.data) {
        setResult(response.data);
      } else {
        setResult([]);
      }
      setHasSearched(true);
    } catch (err) {
      console.error("Error al verificar:", err);
      SweetAlert("error", {
        title: "Error",
        text: "Ocurrió un error al verificar la información.",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (statusName) => {
    const status = String(statusName || "").toLowerCase();
    if (status.includes("definitivo")) return "text-danger";
    if (status.includes("desvirtuado")) return "text-success";
    if (status.includes("presunto")) return "text-warning";
    if (status.includes("sentencia")) return "text-success";
    return "text-secondary";
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-search"></i>
          <span>Verificar RFC o Razón Social en 69-B</span>
        </span>
      }
      size="modal-lg"
      onClose={onClose}
      hideSaveButton={true}
    >
      <div className="mb-4">
        <div className="d-flex gap-2 align-items-end">
          <div className="flex-grow-1">
            <InputField
              label="RFC o Razón Social"
              name="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ingrese RFC o Razón Social..."
              disabled={loading}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleVerify();
                }
              }}
            />
          </div>
          <Button
            label={loading ? "Verificando..." : "Verificar"}
            onClick={handleVerify}
            className="btn-primary d-flex align-items-center gap-2"
            icon={loading ? <i className="bi bi-arrow-repeat spinner"></i> : <i className="bi bi-search"></i>}
            disabled={loading}
            style={{ height: "38px", marginBottom: "1px" }} // Alineación visual con el input
          />
        </div>
      </div>

      {loading && (
        <div className="text-center py-4">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2 text-muted">Buscando en la lista negra del SAT...</p>
        </div>
      )}

      {!loading && hasSearched && (
        <div className="animate__animated animate__fadeIn">
          {result && result.length > 0 ? (
            <div className="alert alert-danger border-danger">
              <div className="d-flex align-items-center gap-3 mb-3">
                <i className="bi bi-exclamation-triangle-fill text-danger fs-3"></i>
                <div>
                  <h5 className="alert-heading mb-1">¡Coincidencias Encontradas!</h5>
                  <p className="mb-0">
                    Se encontraron {result.length} registro(s) que coinciden con su búsqueda en la lista del 69-B.
                  </p>
                </div>
              </div>
              
              <div className="table-responsive bg-white rounded shadow-sm">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>RFC</th>
                      <th>Razón Social</th>
                      <th>Situación</th>
                      <th>Fecha Pub.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.map((item) => (
                      <tr key={item.id}>
                        <td className="fw-bold text-nowrap">{item.tax_id}</td>
                        <td>{item.name}</td>
                        <td>
                          <span className={`fw-bold ${getStatusColor(item.taxpayer_69b_status?.name)}`}>
                            {item.taxpayer_69b_status?.name || "Desconocido"}
                          </span>
                        </td>
                        <td className="text-nowrap small text-muted">
                          {item.sat_global_official_date || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="alert alert-success border-success text-center py-4">
              <i className="bi bi-check-circle-fill text-success fs-1 mb-3"></i>
              <h5 className="alert-heading">No se encontraron coincidencias</h5>
              <p className="mb-0">
                El RFC o Razón Social "<strong>{searchTerm}</strong>" no parece estar en la lista del 69-B registrada en el sistema.
              </p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

const _69bVerifyModal = () => {
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  return (
    <>
      <Button
        label="Verificar RFC/Razón Social"
        onClick={() => setShowVerifyModal(true)}
        className="btn-info text-white d-flex align-items-center gap-2 br-10"
        icon={<i className="bi bi-search" />}
        type="button"
      />
      
      {showVerifyModal && (
        <VerifyModalContent
          onClose={() => setShowVerifyModal(false)}
        />
      )}
    </>
  );
};

export default _69bVerifyModal;
