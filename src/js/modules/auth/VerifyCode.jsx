import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import Button from "@/components/shared/Button";

export default function VerifyCode() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!code) {
      SweetAlert("error", {
        title: "Campo requerido",
        text: "Por favor ingresa el código enviado a tu correo.",
      });
      return;
    }

    try {
      setLoading(true);

     
      const response = await apiService.post("/password/verify-code", {
        email,
        token: code,
      });

      // Se obtiene obtener el reset_token desde ambas estructuras posibles
      const resetToken = response?.reset_token || response?.data?.reset_token;

      // Validación
      if (!resetToken || typeof resetToken !== "string") {
        SweetAlert("error", {
          title: "Error",
          text: "No se recibió un reset_token válido desde el backend.",
        });
        return;
      }

      //Guardar temporalmente para fallback
      localStorage.setItem("reset_token", resetToken);
      localStorage.setItem("reset_email", email);

      SweetAlert("success", {
        title: "Código verificado",
        text: "El código es correcto. Ahora puedes restablecer tu contraseña.",
      }).then(() => {
        navigate("/reset-password", {
          state: {
            email,
            reset_token: resetToken,
          },
        });
      });
    } catch (error) {
      SweetAlert("error", {
        title: "Error",
        text:
          error?.response?.data?.message ||
          "El código ingresado es incorrecto o ha expirado.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="custom-background2 d-flex justify-content-center align-items-center vh-100">
      <div
        className="card p-4 shadow-lg"
        style={{ width: "100%", maxWidth: "420px", borderRadius: "20px" }}
      >
        <h2 className="fw-bold text-center mb-3">Verificar Código</h2>
        <p className="text-muted text-center mb-4">
          Introduce el código que enviamos a <strong>{email}</strong>.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="code" className="form-label">
              Código de verificación
            </label>
            <input
              type="text"
              className="form-control p-3"
              id="code"
              placeholder="Ej: 123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            label={loading ? "Verificando..." : "Verificar código"}
            disabled={loading}
            className="w-100"
          />
        </form>
      </div>
    </div>
  );
}
