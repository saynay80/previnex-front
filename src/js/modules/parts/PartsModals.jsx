import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("parts", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "part_name",
    type: "text",
    required: true,
    validationType: "alphanumeric",
    icon: "bi bi-gear",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("number"),
    name: "number",
    id: "part_number",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-hash",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("description_esp"),
    name: "description_esp",
    id: "part_description_esp",
    type: "text",
    required: false,
    validationType: "safeText",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 150,
  },
  {
    label: t("description_eng"),
    name: "description_eng",
    id: "part_description_eng",
    type: "text",
    required: false,
    validationType: "safeText",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 150,
  },
  {
    label: t("country_id"),
    name: "country_id",
    id: "part_country_id",
    type: "select",
    required: true,
    validationType: "selectRequired",
    icon: "bi bi-globe",
    colSize: 6,
    endpoint: "/countries/active",
    valueKey: "id",
    labelKey: "name",
  },
  {
    label: t("unit_cost"),
    name: "unit_cost",
    id: "part_unit_cost",
    type: "text",
    required: true,
    validationType: "float",
    icon: "bi bi-currency-dollar",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("fraction"),
    name: "fraction",
    id: "part_fraction",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-upc-scan",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("weight"),
    name: "weight",
    id: "part_weight",
    type: "text",
    required: true,
    validationType: "float",
    icon: "bi bi-box-seam",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "part_status_id",
    type: "hidden",
    endpoint: "/status/active",
    validationType: "selectRequired",
    customValue: 1,
    required: true,
  },
];

const PartsModals = {
  createEndpoint: "/parts/create",
  editEndpoint: "/parts/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "part_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default PartsModals;
