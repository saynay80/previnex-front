import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import Button from "@/components/shared/Button";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();


  const email =
    location.state?.email || localStorage.getItem("reset_email") || "";
  const reset_token =
    location.state?.reset_token || localStorage.getItem("reset_token") || "";

  useEffect(() => {

  }, [email, reset_token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !passwordConfirmation) {
      SweetAlert("error", {
        title: "Campos requeridos",
        text: "Completa todos los campos.",
      });
      return;
    }

    if (password !== passwordConfirmation) {
      SweetAlert("error", {
        title: "Error",
        text: "Las contraseñas no coinciden.",
      });
      return;
    }

    if (!reset_token) {
    
      SweetAlert("error", {
        title: "Token no encontrado",
        text: "Intenta generar un nuevo correo de recuperación.",
      });
      return;
    }

    try {
      setLoading(true);
      console.log("📤 Enviando datos al backend...");

      const response = await apiService.post("/password/reset", {
        email,
        reset_token,
        password,
        password_confirmation: passwordConfirmation,
      });

   

      // Limpiar localStorage
      localStorage.removeItem("reset_token");
      localStorage.removeItem("reset_email");

      SweetAlert("success", {
        title: "Contraseña actualizada",
        text: "Tu contraseña ha sido cambiada correctamente.",
      }).then(() => {
        navigate("/login");
      });
    } catch (error) {
      console.error("Error al restablecer contraseña:", error?.response?.data || error);
      SweetAlert("error", {
        title: "Error",
        text:
          error?.response?.data?.message ||
          "No se pudo actualizar la contraseña.",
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
        <h2 className="fw-bold text-center mb-3">Restablecer Contraseña</h2>
        <p className="text-muted text-center mb-4">
          Ingresa tu nueva contraseña para continuar.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Nueva contraseña
            </label>
            <input
              type="password"
              className="form-control p-3"
              id="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="passwordConfirmation" className="form-label">
              Confirmar contraseña
            </label>
            <input
              type="password"
              className="form-control p-3"
              id="passwordConfirmation"
              placeholder="********"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            label={loading ? "Actualizando..." : "Cambiar contraseña"}
            disabled={loading}
            className="w-100"
          />
        </form>
      </div>
    </div>
  );
}
