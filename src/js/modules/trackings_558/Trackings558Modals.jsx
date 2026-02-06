import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("trackings-558", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("operation_id"),
    name: "operation_id",
    id: "tracking_558_operation_id",
    type: "number",
    required: true,
    validationType: "onlyNumbers",
    colSize: 6,
  },
  {
    label: t("part_number"),
    name: "part_number",
    id: "tracking_558_part_number",
    type: "number",
    required: true,
    validationType: "onlyNumbers",
    colSize: 6,
  },
  {
    label: t("tracking_number"),
    name: "tracking_number",
    id: "tracking_558_tracking_number",
    type: "text",
    required: false,
    validationType: "safeText",
    colSize: 6,
    maxLength: 255,
  },
  {
    label: t("goods_description_id"),
    name: "goods_description_id",
    id: "tracking_558_goods_description_id",
    type: "select",
    endpoint: "/goods-descriptions/active",
    optionLabel: "name",
    optionValue: "id",
    required: false,
    validationType: "onlyNumbers",
    colSize: 12,
  },
  {
    label: t("quantity_u1"),
    name: "quantity_u1",
    id: "tracking_558_quantity_u1",
    type: "number",
    required: false,
    validationType: "onlyNumbers",
    colSize: 6,
  },
  {
    label: t("uom_u1"),
    name: "uom_u1",
    id: "tracking_558_uom_u1",
    type: "select",
    endpoint: "/units/active",
    optionLabel: "name",
    optionValue: "id",
    required: false,
    validationType: "onlyNumbers",
    colSize: 6,
  },
  {
    label: t("status_id"),
    name: "status_id",
    id: "tracking_558_status_id",
    type: "hidden",
    endpoint: "/status/active",
    customValue: 1,
    required: true,
  },
];

const editFields = baseFields.filter(
  (f) => !["operation_id", "part_number"].includes(f.name)
);

const Trackings558Modals = {
  createEndpoint: "/trackings-558/create",
  editEndpoint: "/trackings-558/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "tracking_558_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...editFields,
  ],
};

export default Trackings558Modals;
