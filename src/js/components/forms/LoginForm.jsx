import React, { useState, useEffect } from "react";
import DynamicEditForm from "../forms/DynamicEditForm";
import Button from "../shared/Button";
import { Link } from "react-router-dom";
import Image from "@/components/images/Image";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

export default function LoginForm({ fields, buttons, authText = {}, onSubmit }) {
  const [formData, setFormData] = useState({});
  const [labels, setLabels] = useState({});

  useEffect(() => {
    (async () => {
      const lang = await useModuleTranslations();
      const loginLabels = await loadModuleJson("auth", lang, "login");
      setLabels(loginLabels || {});
    })();
  }, []);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const sideTitle =
    labels.sideTitle ||
    authText.sideTitle ||
    "Automatiza. Controla. Cumple.";

  const sideSubtitle =
    labels.sideSubtitle ||
    authText.sideSubtitle ||
    "Prevén riesgos y mantén tus procesos siempre bajo control con PreviNex.";

  const deviceTopBadge =
    labels.deviceTopBadge || "Control normativo";

  const deviceBottomBadge =
    labels.deviceBottomBadge || "Indicadores en tiempo real";

  const title =
    labels.title || authText.title || "";

  const subtitle =
    labels.subtitle || authText.subtitle || "";

  const forgotPassword =
    labels.forgotPassword || "¿Olvidaste tu contraseña?";

  const doesNotHaveAccount =
    labels.doesNotHaveAccount || authText.doesNotHaveAccount || "";

  const createAccount =
    labels.createAccount || authText.createAccount || "";

  const footer =
    "© PreviNex - " + new Date().getFullYear();

  return (
    <div className="auth-root">
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
      />

      <div className="auth-card">
        <div className="auth-illustration">
          <div className="auth-illustration-shape" />
          <div className="auth-illustration-content">
            <div className="auth-device-wrapper">
              <div className="auth-device">
                <div className="auth-device-glow" />
                <div className="auth-device-inner">
                  <Image
                    imageName="previnex.png"
                    width="120%"
                    className="auth-device-image"
                    simple
                  />
                </div>
              </div>

              <div className="auth-device-badge auth-device-badge-top">
                <i className="bi bi-shield-check" />
                <span>{deviceTopBadge}</span>
              </div>
              <div className="auth-device-badge auth-device-badge-bottom">
                <i className="bi bi-graph-up-arrow" />
                <span>{deviceBottomBadge}</span>
              </div>
            </div>

            <h2 className="auth-illustration-title">
              {sideTitle}
            </h2>
            <p className="auth-illustration-subtitle">
              {sideSubtitle}
            </p>
          </div>
        </div>

        <div className="auth-form-wrapper">
          <div className="auth-avatar-circle">
            <span className="bi bi-person-fill" />
          </div>

          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>

          <div className="auth-form-fields">
            <DynamicEditForm fields={fields} data={formData} onChange={handleChange} />
          </div>

          <div className="auth-actions">
            {buttons.map((btn, index) => (
              <Button
                key={index}
                label={btn.label}
                onClick={() => onSubmit(formData)}
                className={`auth-primary-button ${btn.width || ""}`}
              />
            ))}
          </div>

          <div className="auth-links">
            <Link to="/forgot-password" className="auth-link-underline">
              {forgotPassword}
            </Link>

            <p className="auth-bottom-text">
              {doesNotHaveAccount}{" "}
              <Link to="/preregistration" className="auth-link-highlight">
                {createAccount}
              </Link>
            </p>
          </div>

          <p className="auth-footer">{footer}</p>
        </div>
      </div>
    </div>
  );
}
