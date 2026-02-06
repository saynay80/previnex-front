import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("taxpayer_69b_status", languageId, "labels");
const t = (key) => labels[key] || key;

const baseFields = [
  {
    label: t("name"),
    name: "name",
    id: "taxpayer_69b_status_name",
    type: "text",
    required: true,
    validationType: "safeText",
    icon: "bi bi-bookmark-check",
    colSize: 12,
    maxLength: 255,
  },
  {
    label: t("status"),
    name: "status_id",
    id: "taxpayer_69b_status_status_id",
    type: "hidden",
    endpoint: "/status/active",
    customValue: 1,
    required: true,
  },
];

const Taxpayer69bStatusModals = {
  createEndpoint: "/taxpayer-69b-statuses/create",
  editEndpoint: "/taxpayer-69b-statuses/update",
  createFormFields: [...baseFields],
  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "taxpayer_69b_status_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    ...baseFields,
  ],
};

export default Taxpayer69bStatusModals;