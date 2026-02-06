import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const formLabels = await loadModuleJson("accesos", languageId, "routes");
const t = (key) => formLabels?.form?.[key] || key;

const RoutesModals = {
  createEndpoint: "/routes/create",
  editEndpoint: "/routes/update",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "ro_name",
      type: "text",
      validationType: "safeText",
      required: true,
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "ro_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    }
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "ro_ruta_id",
      type: "hidden",
      required: true,
      validationType: "safeText",
      primaryKey: true,
    },
    {
      label: t("name"),
      name: "name",
      id: "ro_name",
      type: "text",
      placeholder: "Ingrese el nombre",
      required: true,
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "ro_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    }
  ]
};

export default RoutesModals;
