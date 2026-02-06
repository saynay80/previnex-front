import Swal from "sweetalert2";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const SweetAlert = async (type, { title, text, html }) => {
  const languageId = await useModuleTranslations();
  const sweet = await loadModuleJson("sweet", languageId);

  const defaultTitle =
    type === "success"
      ? sweet.sweet.messages.success
      : type === "error"
      ? sweet.sweet.messages.error
      : sweet.sweet.defaults.title;

  return Swal.fire({
    title: title || defaultTitle,
    text,
    html,
    icon: type === "error" || type === "success" ? type : "info",
    timer: type === "success" ? 2000 : undefined,
    showConfirmButton: type === "error"
  });
};

export default SweetAlert;
