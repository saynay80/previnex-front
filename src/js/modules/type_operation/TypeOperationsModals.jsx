import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("type-operations", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "type_operation_name",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-type",
    colSize: 6,
    maxLength: 150,
  },
  {
    label: t("description"),
    name: "description",
    id: "type_operation_description",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 150,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "type_operation_status_id",
    type: "hidden",
    endpoint: "/status/active",
    validationType: "selectRequired",
    customValue: 1,
    required: true,
  },
];

const OperationsModals = {
  createEndpoint: "/type-operations/create",
  editEndpoint: "/type-operations/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "type_operation_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default OperationsModals;