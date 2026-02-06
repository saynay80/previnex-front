import React, { useState } from "react";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import Button from "@/components/shared/Button";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      SweetAlert("error", {
        title: "Campo requerido",
        text: "Por favor ingresa tu correo electrónico.",
      });
      return;
    }

    try {
      setLoading(true);

      
      const response = await apiService.post("/password/send-code", { email });
     

      SweetAlert("success", {
        title: "Código enviado",
        text: "Hemos enviado un código de verificación a tu correo.",
      }).then(() => {
        navigate("/verify-code", { state: { email } });
      });
    } catch (error) {
      SweetAlert("error", {
        title: "Error",
        text:
          error?.response?.data?.message ||
          "No se pudo enviar el código. Verifica tu correo e inténtalo de nuevo.",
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
        <h2 className="fw-bold text-center mb-3">Recuperar Contraseña</h2>
        <p className="text-muted text-center mb-4">
          Ingresa tu correo para enviarte un código de verificación.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Correo electrónico
            </label>
            <input
              type="email"
              className="form-control p-3"
              id="email"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            label={loading ? "Enviando..." : "Enviar código"}
            disabled={loading}
            className="w-100"
          />
        </form>

        <div className="text-center mt-4">
          <a
            href="/login"
            className="text-decoration-none"
            style={{ color: "var(--primary)" }}
          >
            ← Volver al inicio de sesión
          </a>
        </div>
      </div>
    </div>
  );
}
