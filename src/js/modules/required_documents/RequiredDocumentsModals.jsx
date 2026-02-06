import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("required_documents", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "rd_name",
    type: "text",
    required: true,
    icon: "bi bi-file-earmark-text",
    colSize: 6,
  },
  {
    label: t("description"),
    name: "description",
    id: "rd_description",
    type: "text",
    required: false,
    icon: "bi bi-card-text",
    colSize: 6,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "rd_status_id",
    endpoint: "/status/active",
    validationType: "selectRequired",
    type: "hidden",
    customValue: 1,
    required: true,
  },
];

const RequiredDocumentsModals = {
  createEndpoint: "/required-documents/create",
  editEndpoint: "/required-documents/update",

  createFormFields: [...baseFields],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "rd_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default RequiredDocumentsModals;
