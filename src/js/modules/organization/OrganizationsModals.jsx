import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("organizations", languageId, "labels");
const t = (key) => labels[key] || key;

const makeField = (key, config) => ({
  label: t(key),
  ...config,
});

const baseFields = [
  makeField("name", {
    name: "name",
    id: "or_name",
    type: "text",
    required: true,
    validationType: "onlyLetters",
    icon: "bi bi-building",
    colSize: 6,
    minLength: 3,
    maxLength: 120,
  }),
  makeField("description", {
    name: "description",
    id: "or_description",
    type: "text",
    required: false,
    validationType: "text",
    icon: "bi bi-card-text",
    colSize: 6,
    maxLength: 255,
  }),
  makeField("business_name", {
    name: "business_name",
    id: "or_business_name",
    type: "text",
    required: true,
    validationType: "onlyLetters",
    icon: "bi bi-file-earmark-text",
    colSize: 6,
    minLength: 3,
    maxLength: 150,
  }),
  makeField("tax_id", {
    name: "tax_id",
    id: "or_tax_id",
    type: "text",
    required: true,
    validationType: "rfc",
    icon: "bi bi-card-heading",
    colSize: 6,
    minLength: 11,
    maxLength: 13,
  }),
  makeField("address", {
    name: "address",
    id: "or_address",
    type: "text",
    required: true,
    validationType: "text",
    icon: "bi bi-geo-alt",
    colSize: 6,
    minLength: 5,
    maxLength: 255,
  }),
  makeField("zip_code", {
    name: "zip_code",
    id: "or_zip_code",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-mailbox",
    colSize: 6,
    minLength: 5,
    maxLength: 5,
  }),
  makeField("phone", {
    name: "phone",
    id: "or_phone",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    icon: "bi bi-telephone",
    colSize: 6,
    minLength: 7,
    maxLength: 20,
  }),
  makeField("email", {
    name: "email",
    id: "or_email",
    type: "email",
    required: true,
    validationType: "email",
    icon: "bi bi-envelope",
    colSize: 6,
    minLength: 5,
    maxLength: 150,
  }),
  makeField("status", {
    name: "status_id",
    id: "or_status_id",
    type: "hidden",
    validationType: "selectRequired",
    customValue: 1,
    required: true,
  }),
];

const OrganizationsModals = {
  createEndpoint: "/organization/create",
  editEndpoint: "/organization/update",
  bulkCreateEndpoint: "/organization/layouts",
  createFormFields: baseFields,
  editFormFields: [
    makeField("id", {
      name: "id",
      id: "or_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    }),
    ...baseFields,
  ],
};

export default OrganizationsModals;
