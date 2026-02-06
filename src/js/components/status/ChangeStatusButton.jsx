import React, { useState, useEffect } from "react";
import useChangeStatus from "@/hooks/global/useChangeStatus";
import ConfirmAlert from "@/components/sweet/ConfirmAlert";
import SweetAlert from "@/components/sweet/SweetAlert";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const ChangeStatusButton = ({ id, status, endpoint, onStatusChanged }) => {
  const { changeStatus } = useChangeStatus();
  const [loading, setLoading] = useState(false);
  const [texts, setTexts] = useState(null);

  const statusId = status?.id ? parseInt(status.id, 10) : 2;

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("status", languageId);
      setTexts(json.status.change);
    })();
  }, []);

  if (!texts) return null;

  const mapping = {
    1: {
      class: "btn-danger",
      icon: "bi bi-trash2",
      confirmTitle: texts.confirm["delete-title"],
      confirmText: texts.confirm["delete-text"],
      successTitle: texts.success["deleted-title"],
      successText: texts.success["deleted-text"]
    },
    2: {
      class: "btn-success",
      icon: "bi bi-arrow-clockwise",
      confirmTitle: texts.confirm["restore-title"],
      confirmText: texts.confirm["restore-text"],
      successTitle: texts.success["restored-title"],
      successText: texts.success["restored-text"]
    }
  };

  const {
    class: buttonClass,
    icon: buttonIcon,
    confirmTitle,
    confirmText,
    successTitle,
    successText
  } = mapping[statusId] || mapping[2];

  const handleStatusChange = async () => {
    const result = await ConfirmAlert({
      title: confirmTitle,
      text: confirmText,
      confirmButtonText: "",
      cancelButtonText: texts.confirm.cancel
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      await changeStatus(endpoint, id);
      SweetAlert("success", { title: successTitle, text: successText });
      onStatusChanged(id);
    } catch (error) {
      SweetAlert("error", { title: texts.error.title, text: texts.error.text });
      console.error("Error al cambiar el estado:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className={`btn br-10 ${buttonClass}`} onClick={handleStatusChange} disabled={loading}>
      <i className={buttonIcon}></i> {loading ? texts.loading : ""}
    </button>
  );
};

export default ChangeStatusButton;
