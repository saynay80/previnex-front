
import React, { useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import "bootstrap-icons/font/bootstrap-icons.css";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert.jsx";
import InputField from "@/components/shared/InputField";
import ConfirmAlert from "@/components/sweet/ConfirmAlert";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";


const DEFAULT_I18N = {
  title: "Cambiar Contraseña",
  current_password: "Contraseña Actual",
  new_password: "Nueva Contraseña",
  password_confirmation: "Confirmar Nueva Contraseña",
  placeholders: {
    current: "Ingresa tu contraseña actual",
    new: "Ingresa tu nueva contraseña",
    confirm: "Confirma tu nueva contraseña",
  },
  confirm: {
    title: "¿Actualizar contraseña?",
    text: "Se guardarán los cambios.",
    confirmText: "Guardar",
    cancelText: "Cancelar",
  },
  success: { title: "Listo", text: "¡Contraseña actualizada correctamente!" },
  errors: {
    fill_all: { title: "Completa los campos", text: "Todos son obligatorios." },
    same_password: {
      title: "Contraseña repetida",
      text: "La nueva no puede ser igual a la actual.",
    },
    not_match: {
      title: "No coinciden",
      text: "La confirmación no coincide.",
    },
    not_updated: { title: "No se pudo actualizar", default_text: "Intenta de nuevo." },
  },
  saving: "Guardando...",
};

const ProfilePasswordModal = ({ user, onClose }) => {
  const [labels, setLabels] = useState(DEFAULT_I18N);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);

 
  const t = (key) => {
    const parts = key.split(".");
    let cur = labels;
    for (const p of parts) cur = cur?.[p];
    return cur ?? key;
  };

  useEffect(() => {
    (async () => {
      try {
        const lang = await useModuleTranslations();
        
        const modalLabels = await loadModuleJson("modalProfile", lang, "modal");
      
        setLabels((prev) => ({
          ...prev,
          ...modalLabels,
          placeholders: { ...prev.placeholders, ...modalLabels?.placeholders },
          confirm: { ...prev.confirm, ...modalLabels?.confirm },
          success: { ...prev.success, ...modalLabels?.success },
          errors: { ...prev.errors, ...modalLabels?.errors },
        }));
      } catch {
        
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const updatePassword = async (data) => {
    const resp = await apiService.post(`/users/${user.id}/change-password/`, data);
    
    if (resp?.status === false) {
      const msg =
        resp?.data?.message ||
        resp?.message ||
        t("errors.not_updated.default_text");
      throw new Error(msg);
    }
    return resp;
  };

  const handleSavePassword = async () => {
    const { current_password, new_password, password_confirmation } = passwordData;

    if (!current_password || !new_password || !password_confirmation) {
      return SweetAlert("error", { title: t("errors.fill_all.title"), text: t("errors.fill_all.text") });
    }
    if (new_password === current_password) {
      return SweetAlert("error", { title: t("errors.same_password.title"), text: t("errors.same_password.text") });
    }
    if (new_password !== password_confirmation) {
      return SweetAlert("error", { title: t("errors.not_match.title"), text: t("errors.not_match.text") });
    }

    const confirm = await ConfirmAlert({
      title: t("confirm.title"),
      text: t("confirm.text"),
      confirmText: t("confirm.confirmText"),
      cancelText: t("confirm.cancelText"),
    });
    if (!confirm.isConfirmed) return;

    try {
      setLoading(true);
      const response = await updatePassword(passwordData);
      SweetAlert("success", {
        title: response?.data?.title || t("success.title"),
        text: response?.data?.message || t("success.text"),
      });
      setPasswordData({ current_password: "", new_password: "", password_confirmation: "" });
      onClose?.();
    } catch (error) {
      SweetAlert("error", {
        title: t("errors.not_updated.title"),
        text:
          error?.response?.data?.message ||
          error?.message ||
          t("errors.not_updated.default_text"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={t("title")} onClose={onClose} onSave={handleSavePassword}>
      <div className="password-form d-flex flex-column gap-3">
        <InputField
          type="password"
          name="current_password"
          label={t("current_password")}
          value={passwordData.current_password}
          onChange={handleChange}
          placeholder={t("placeholders.current")}
        />
        <InputField
          type="password"
          name="new_password"
          label={t("new_password")}
          value={passwordData.new_password}
          onChange={handleChange}
          placeholder={t("placeholders.new")}
        />
        <InputField
          type="password"
          name="password_confirmation"
          label={t("password_confirmation")}
          value={passwordData.password_confirmation}
          onChange={handleChange}
          placeholder={t("placeholders.confirm")}
        />
      </div>

      {loading && (
        <p className="text-center">
          <i className="bi bi-arrow-repeat spin-icon"></i> {t("saving")}
        </p>
      )}
    </Modal>
  );
};

export default ProfilePasswordModal;
