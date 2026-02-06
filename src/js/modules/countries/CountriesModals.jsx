import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("countries", languageId, "labels");
const t = (key) => labels[key] || key;

const CountriesModals = {
  createEndpoint: "/countries/create",
  editEndpoint: "/countries/update",
  layoutEndpoint: "/countries/layouts",

  createFormFields: [
    {
      label: t("code"),
      name: "code",
      id: "co_code",
      type: "text",
      required: false,
      validationType: "onlyLettersAndNumbers",
      maxLength: 5,
      icon: "bi bi-upc-scan"
    },
    {
      label: t("country"),
      name: "name",
      id: "co_name",
      type: "text",
      required: true,
      validationType: "text",
      maxLength: 60,
      icon: "bi bi-geo-alt"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "co_status_id",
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
      id: "co_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true
    },
    {
      label: t("code"),
      name: "code",
      id: "co_code",
      type: "text",
      required: false,
      validationType: "onlyLettersAndNumbers",
      maxLength: 5,
      icon: "bi bi-upc-scan"
    },
    {
      label: t("country"),
      name: "name",
      id: "co_name",
      type: "text",
      required: true,
      validationType: "text",
      maxLength: 60,
      icon: "bi bi-geo-alt"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "co_status_id",
      endpoint: "/status/active",
      validationType: "selectRequired",
      type: "hidden",
      customValue: 1,
      required: true
    }
  ]
};

export default CountriesModals;
