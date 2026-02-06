import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesos", languageId, "routes_permissions");
const t = (key) => headers?.columns?.[key] || key;

const RoutesPermissionColumns = [
  {
    Header: t("id"),
    accessor: "id",
  },
  {
    Header: t("route.name"),
    accessor: "route.name",
  },
  {
    Header: t("role.name"),
    accessor: "role.name",
  },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default RoutesPermissionColumns;
