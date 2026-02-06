import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("countries", languageId, "headers");
const t = (key) => headers[key] || key;

const CountriesColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("code"), accessor: "code" },
  { Header: t("country"), accessor: "name" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"]
  }
];

export default CountriesColumns;
