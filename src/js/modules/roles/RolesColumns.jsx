import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("roles", languageId, "headers");
const t = (key) => headers[key] || key;

const RolesColumns = [
  {
    Header: t("id"),
    accessor: "id",
  },
  {
    Header: t("name"),
    accessor: "name",
  },
  {
    Header: t("name_es"),
    accessor: "name_es",
  },
  {
    Header: t("name_zh"),
    accessor: "name_zh",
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
  }
];

export default RolesColumns;
