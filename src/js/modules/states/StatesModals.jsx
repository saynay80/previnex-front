import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("states", languageId, "labels");
const t = (key) => labels[key] || key;

const commonFields = [
  {
    label: t("name"),
    name: "name",
    id: "state_name",
    type: "text",
    required: true,
    validationType: "text",
    maxLength: 255,
    icon: "bi bi-map",
    colSize: 6
  },
  {
    label: t("code"),
    name: "code",
    id: "state_code",
    type: "text",
    required: true,
    validationType: "alphanumeric",
    maxLength: 10,
    icon: "bi bi-upc",
    colSize: 6
  },
  {
    label: t("country"),
    name: "country_id",
    id: "state_country_id",
    type: "select",
    endpoint: "/countries/active",
    optionLabel: "name",
    optionValue: "id",
    required: true,
    validationType: "selectRequired",
    icon: "bi bi-globe",
    colSize: 6
  }
];

const StatesModals = {
  createEndpoint: "/states/create",
  editEndpoint: "/states/update",
  layoutEndpoint: "/states/layouts",

  createFormFields: [...commonFields],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "state_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true
    },
    ...commonFields
  ]
};

export default StatesModals;
