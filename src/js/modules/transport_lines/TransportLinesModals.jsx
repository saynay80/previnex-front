import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("transport-lines", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "tl_name",
    type: "text",
    required: true,
    validationType: "onlyLetters",
    icon: "bi bi-truck",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("description"),
    name: "description",
    id: "tl_description",
    type: "text",
    required: false,
    validationType: "safeText",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 100,
  },
  {
    label: t("address"),
    name: "address",
    id: "tl_address",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-geo-alt",
    colSize: 6,
    maxLength: 120,
  },
  {
    label: t("zip_code"),
    name: "zip_code",
    id: "tl_zip_code",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-mailbox",
    colSize: 6,
    maxLength: 5,
  },
  {
    label: t("phone"),
    name: "phone",
    id: "tl_phone",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-telephone",
    colSize: 6,
    maxLength: 12,
  },
  {
    label: t("tax_id"),
    name: "tax_id",
    id: "tl_tax_id",
    type: "text",
    required: true,
    validationType: "alphanumeric",
    icon: "bi bi-file-earmark-text",
    colSize: 6,
    maxLength: 12,
  },
  {
    label: t("email"),
    name: "email",
    id: "tl_email",
    type: "text",
    required: true,
    validationType: "email",
    icon: "bi bi-envelope-at",
    colSize: 6,
    maxLength: 150,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "tl_status_id",
    type: "hidden",
    endpoint: "/status/active",
    validationType: "selectRequired",
    customValue: 1,
    required: true,
  },
];

const TransportLinesModals = {
  createEndpoint: "/transport-lines/create",
  editEndpoint: "/transport-lines/update",

  createFormFields: baseFields,

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "tl_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default TransportLinesModals;
