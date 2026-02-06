import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesos", languageId, "sections");
const t = (key) => headers?.columns?.[key] || key;

const SectionsColumns = [
  {
    Header: t("id"),
    accessor: "id",
  },
  {
    Header: t("route.name"),
    accessor: "route.name",
  },
  {
    Header: t("name"),
    accessor: "name",
  },
  {
    Header: t("status"),
    accessor: "status",
    actionType: "statusBadge",
  },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default SectionsColumns;
