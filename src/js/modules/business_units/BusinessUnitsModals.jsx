import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("business_units", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "bu_name",
    type: "text",
    required: true,
    validationType: "onlyLetters",
    icon: "bi bi-diagram-3",
    colSize: 6,
    maxLength: 255,
  },
  {
    label: t("description"),
    name: "description",
    id: "bu_description",
    type: "text",
    required: false,
    validationType: "text",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 255,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "bu_status_id",
    type: "hidden",
    endpoint: "/status/active",
    validationType: "selectRequired",
    customValue: 1,
    required: true,
  },
];

const BusinessUnitsModals = {
  createEndpoint: "/business-units/create",
  editEndpoint: "/business-units/update",
  bulkCreateEndpoint: "/business-units/layouts",
  createFormFields: baseFields,
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "bu_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default BusinessUnitsModals;
