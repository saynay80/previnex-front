import Swal from "sweetalert2";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const ConfirmAlert = async ({ title, text, confirmText, cancelText }) => {
  const languageId = await useModuleTranslations();
  const sweet = await loadModuleJson("sweet", languageId);

  return await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#145a3f",
    cancelButtonColor: "#851e1e",
    confirmButtonText: confirmText || sweet.sweet.buttons.confirm,
    cancelButtonText: cancelText || sweet.sweet.buttons.cancel
  });
};

export default ConfirmAlert;
