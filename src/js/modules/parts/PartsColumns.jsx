import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("parts", languageId, "headers");
const t = (key) => headers[key] || key;

const PartsColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("name"), accessor: "name" },
  { Header: t("number"), accessor: "number" },
  { Header: t("description_esp"), accessor: "description_esp" },
  { Header: t("description_eng"), accessor: "description_eng" },
  { Header: t("country_id"), accessor: "country_relation.name" },
  { Header: t("unit_cost"), accessor: "unit_cost" },
  { Header: t("fraction"), accessor: "fraction" },
  { Header: t("weight"), accessor: "weight" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default PartsColumns;
