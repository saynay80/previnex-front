import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("audit_types", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "audit_type_name",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-tag",
    colSize: 12,
    maxLength: 255,
  },
  {
    label: t("description"),
    name: "description",
    id: "audit_type_description",
    type: "textarea",
    required: false,
    validationType: "safeText",
    icon: "bi bi-text-paragraph",
    colSize: 12,
    maxLength: 1000,
    rows: 3,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "audit_type_status_id",
    type: "hidden",
    endpoint: "/status/active",
    customValue: 1,
    required: true,
  },
];

const AuditTypesModals = {
  createEndpoint: "/audit-types/create",
  editEndpoint: "/audit-types/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "audit_type_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default AuditTypesModals;