import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("branch", languageId, "labels");
const t = (key) => labels[key] || key;

const commonFields = [
  {
    label: t("name"),
    name: "name",
    id: "branch_name",
    type: "text",
    required: true,
    validationType: "text",
    maxLength: 255,
    icon: "bi bi-building",
     colSize: 6,
  },
  {
    label: t("streat"),
    name: "streat",
    id: "branch_streat",
    type: "text",
    required: true,
    validationType: "text",
    maxLength: 255,
    icon: "bi bi-signpost",
     colSize: 6,
  },
  {
    label: t("city"),
    name: "city",
    id: "branch_city",
    type: "text",
    required: true,
    validationType: "text",
    maxLength: 255,
    icon: "bi bi-geo-alt",
    colSize: 6,
  },
  {
    label: t("state"),
    name: "state_id",
    id: "branch_state_id",
    type: "select",
    endpoint: "/states/active",
    optionLabel: "name",
    optionValue: "id",
    required: true,
    validationType: "selectRequired",
    icon: "bi bi-map",
    colSize: 6,
  },
  {
    label: t("zip"),
    name: "zip",
    id: "branch_zip",
    type: "text",
    required: true,
    validationType: "onlyNumbers",
    maxLength: 10,
    icon: "bi bi-mailbox",
    colSize: 6,
  },
  {
    label: t("phone"),
    name: "phone",
    id: "branch_phone",
    type: "text",
    required: false,
    validationType: "onlyNumbers",
    maxLength: 20,
    icon: "bi bi-telephone",
    colSize: 6,
  },
];

const BranchModals = {
  createEndpoint: "/branches/create",
  editEndpoint: "/branches/update",
  layoutEndpoint: "/branches/layouts",

  createFormFields: [...commonFields],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "branch_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...commonFields,
  ],
};

export default BranchModals;
