import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("accesos", languageId, "sections");
const t = (key) => labels?.form?.[key] || key;

const SectionsModals = {
  createEndpoint: "/sections/create",
  editEndpoint: "/sections/update",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "sec_name",
      type: "text",
      required: true,
      validationType: "safeText"
    },
    {
      label: t("route_id"),
      name: "route_id",
      id: "sec_route_id",
      type: "select",
      endpoint: "/routes/active",
      required: true,
      validationType: "selectRequired"
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "sec_status_id",
      type: "select",
      endpoint: "/status/active",
      required: true,
      validationType: "selectRequired"
    }
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "sec_section_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    {
      label: t("name"),
      name: "name",
      id: "sec_name",
      type: "text",
      placeholder: "Ingrese el nombre",
      required: true,
      validationType: "safeText"
    },
    {
      label: t("route_id"),
      name: "route_id",
      id: "sec_route_id",
      type: "select",
      endpoint: "/routes/active",
      required: true,
      validationType: "selectRequired"
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "sec_status_id",
      type: "select",
      endpoint: "/status/active",
      required: true,
      validationType: "selectRequired"
    }
  ]
};

export default SectionsModals;
