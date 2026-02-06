import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("languages", languageId, "labels");
const t = (key) => labels[key] || key;

const LanguagesModals = {
  createEndpoint: "/languages/create",
  editEndpoint: "/languages/update",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "ln_name",
      type: "text",
      required: true,
      validationType: "onlyLetters",
    },
    {
      label: t("code"),
      name: "code",
      id: "ln_code",
      type: "text",
      required: true,
      validationType: "onlyLetters",
    },
    {
      label: t("status"),
      name: "status_id",
      id: "ln_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    },
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "ln_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    {
      label: t("name"),
      name: "name",
      id: "ln_name",
      type: "text",
      required: true,
      validationType: "onlyLetters",
    },
    {
      label: t("code"),
      name: "code",
      id: "ln_code",
      type: "text",
      required: true,
      validationType: "onlyLetters",
    },
    {
      label: t("status"),
      name: "status_id",
      id: "ln_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    },
  ],
};

export default LanguagesModals;
