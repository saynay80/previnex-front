import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("customs_entry_key", languageId, "labels");
const t = (key) => labels[key] || key;

const CustomsEntryKeyModals = {
  createEndpoint: "/customs-entry-key/create",
  editEndpoint: "/customs-entry-key/update",
  layoutEndpoint: "/customs-entry-key/layouts",

  createFormFields: [
    {
      label: t("key"),
      name: "key",
      id: "c_key",
      type: "text",
      required: true,
      validationType: "text",
    },
    {
      label: t("description"),
      name: "description",
      id: "c_description",
      type: "textarea",
      required: true,
      validationType: "text",
    },
    {
      label: t("observation"),
      name: "observation",
      id: "c_observation",
      type: "textarea",
      required: false,
      validationType: "text",
    },
    {
      label: t("status"),
      name: "status_id",
      id: "c_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true,
    },
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "c_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    {
      label: t("key"),
      name: "key",
      id: "c_key",
      type: "text",
      required: true,
      validationType: "text",
    },
    {
      label: t("description"),
      name: "description",
      id: "c_description",
      type: "textarea",
      required: true,
      validationType: "text",
    },
    {
      label: t("observation"),
      name: "observation",
      id: "c_observation",
      type: "textarea",
      required: false,
      validationType: "text",
    },
    {
      label: t("status"),
      name: "status_id",
      id: "c_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true,
    },
  ],
};

export default CustomsEntryKeyModals;
