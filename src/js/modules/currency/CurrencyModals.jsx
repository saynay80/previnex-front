import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("currency", languageId, "labels");
const t = (key) => labels[key] || key;

const CurrencyModals = {
  createEndpoint: "/currencies/create",
  editEndpoint: "/currencies/update",
  layoutEndpoint: "/currencies/layouts",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "cu_name",
      type: "text",
      required: true,
      validationType: "text",
      maxLength: 255,
      icon: "bi bi-cash-coin"
    },
    {
      label: t("description"),
      name: "description",
      id: "cu_description",
      type: "text",
      required: false,
      validationType: "text",
      maxLength: 255,
      icon: "bi bi-card-text"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "cu_status_id",
      endpoint: "/status/active",
      validationType: "selectRequired",
      type: "hidden",
      customValue: 1,
      required: true
    }
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "cu_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true
    },
    {
      label: t("name"),
      name: "name",
      id: "cu_name",
      type: "text",
      required: true,
      validationType: "text",
      maxLength: 255,
      icon: "bi bi-cash-coin"
    },
    {
      label: t("description"),
      name: "description",
      id: "cu_description",
      type: "text",
      required: false,
      validationType: "text",
      maxLength: 255,
      icon: "bi bi-card-text"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "cu_status_id",
      endpoint: "/status/active",
      validationType: "selectRequired",
      type: "hidden",
      customValue: 1,
      required: true
    }
  ]
};

export default CurrencyModals;
