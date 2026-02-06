import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("consignee_558", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("full_name"),
    name: "full_name",
    id: "consignee_558_full_name",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-person",
    colSize: 6,
    maxLength: 255,
  },
  {
    label: t("tax_id"),
    name: "tax_id",
    id: "consignee_558_tax_id",
    type: "text",
    required: true,
    validationType: "rfc",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 20,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "consignee_558_status_id",
    type: "hidden",
    endpoint: "/status/active",
    customValue: 1,
    required: true,
  },
];

const Consignee558Modals = {
  createEndpoint: "/consignees-558/create",
  editEndpoint: "/consignees-558/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "consignee_558_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default Consignee558Modals;