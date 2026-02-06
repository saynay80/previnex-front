import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("domains", languageId, "labels");
const t = (key) => labels[key] || key;

const DomainsModals = {
  createEndpoint: "/domains/create",
  editEndpoint: "/domains/update",
  layoutEndpoint: "/domains/layouts",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "domain_name",
      type: "text",
      required: true,
      validationType: "onlyLettersAndNumbers",
      placeholder: "ejemplo.com",
      icon: "bi bi-globe2"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "domain_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true
    }
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "domain_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true
    },
    {
      label: t("name"),
      name: "name",
      id: "domain_name",
      type: "text",
      required: true,
      validationType: "onlyLettersAndNumbers",
      placeholder: "ejemplo.com",
      icon: "bi bi-globe2"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "domain_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true
    }
  ]
};

export default DomainsModals;
