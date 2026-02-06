import React from "react";
import Swal from "sweetalert2";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const SweetAlertNotification = ({ title, message, type = "info", position = "center", timer = null }) => {
  React.useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const sweet = await loadModuleJson("sweet", languageId);

      Swal.fire({
        title: title || sweet.sweet.defaults.title,
        text: message,
        icon: type,
        position,
        timer
      });
    })();
  }, [title, message, type, position, timer]);

  return null;
};

export default SweetAlertNotification;
