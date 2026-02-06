import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("customs_entry_key", languageId, "headers");
const t = (key) => headers[key] || key;

const CustomsEntryKeyColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("key"), accessor: "key" },
  { Header: t("description"), accessor: "description" },
  { Header: t("observation"), accessor: "observation" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default CustomsEntryKeyColumns;
