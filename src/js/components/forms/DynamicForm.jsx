import React, { useState } from "react";
import DynamicEditForm from "@/components/forms/DynamicEditForm";
import Button from "@/components/shared/Button";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const DynamicForm = ({ fields = [], endpoint = "", buttons = [], onSubmitSuccess, showAlertAfterSend = true }) => {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationState, setValidationState] = useState({ isValid: true, hasInvalidFields: false });

  const handleChange = (name, value) => {
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleValidationChange = (validation) => {
    setValidationState((prev) => {
      if (
        prev.isValid === validation.isValid &&
        prev.hasInvalidFields === validation.hasInvalidFields
      ) {
        return prev; 
      }
      return validation;
    });
  };

  const validateFields = () => {
    const missingFields = fields
      .filter(field => field.required && !formData[field.name])
      .map(field => field.label);

    if (missingFields.length > 0) {
      SweetAlert("error", {
        title: "Campos incompletos",
        text: `Por favor llena los siguientes campos: ${missingFields.join(", ")}.`,
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validationState.hasInvalidFields) {
      SweetAlert("error", {
        title: "Error de validación",
        text: "Por favor, corrija los errores en el formulario antes de enviar. Verifique que todos los campos requeridos estén completos y que el formato del email sea correcto.",
      });
      return;
    }

    if (!validateFields()) return;

    setLoading(true);
    setError("");
    try {
      const response = await apiService.post(endpoint, formData);
      onSubmitSuccess?.(response);
      if (!showAlertAfterSend) return;
      setFormData({});
      SweetAlert("success", {
        title: "¡Éxito!",
        text: "El formulario se envió correctamente.",
      });
    } catch (err) {
      setError(err.message);
      SweetAlert("error", {
        title: "Error",
        text: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <DynamicEditForm 
        fields={fields} 
        data={formData} 
        onChange={handleChange} 
        onValidationChange={handleValidationChange}
        disabled={loading}
      />
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="d-flex justify-content-end mt-3">
        {buttons.map((button, index) => (
          <Button
            key={index}
            type={button.action}
            className={`btn-primary ${button.width || ""} ${loading ? "disabled" : ""}`}
            disabled={loading}
            label={loading && button.action === "submit" ? "Procesando..." : button.label}
            icon={loading && button.action === "submit" ? <i className="bi bi-arrow-repeat spinner"></i> : button.icon}
          />
        ))}
      </div>
    </form>
  );
};

export default DynamicForm;
