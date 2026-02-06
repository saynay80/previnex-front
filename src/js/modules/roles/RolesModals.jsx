import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("roles", languageId, "labels");
const t = (key) => labels[key] || key;

const RolesModals = {
  createEndpoint: "/roles/create",
  editEndpoint: "/roles/update",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "rl_name",
      type: "text",
      required: true,
      icon: "bi bi-person-badge"
    },
    {
      label: t("name_es"),
      name: "name_es",
      id: "rl_name_es",
      type: "text",
      required: true,
      icon: "bi bi-translate"
    },
    {
      label: t("name_en"),
      name: "name_en",
      id: "rl_name_en",
      type: "text",
      required: true,
      icon: "bi bi-translate"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "rl_status_id",
      endpoint: "/status/active",
      validationType: "selectRequired",
      type: "hidden",
      customValue: 1,
      required: true,
    },
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "rl_roles_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    {
      label: t("name"),
      name: "name",
      id: "rl_name",
      type: "text",
      required: true,
      icon: "bi bi-person-badge"
    },
    {
      label: t("name_es"),
      name: "name_es",
      id: "rl_name_es",
      type: "text",
      required: true,
      icon: "bi bi-translate"
    },
    {
      label: t("name_en"),
      name: "name_en",
      id: "rl_name_en",
      type: "text",
      required: true,
      icon: "bi bi-translate"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "tl_status_id",
      endpoint: "/status/active",
      validationType: "selectRequired",
      type: "hidden",
      customValue: 1,
      required: true,
    },
  ]
};

export default RolesModals;
