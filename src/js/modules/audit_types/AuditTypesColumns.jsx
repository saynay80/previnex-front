import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("audit_types", languageId, "headers");
const t = (key) => headers[key] || key;

const AuditTypesColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("name"), accessor: "name" },
  { 
    Header: t("description"), 
    accessor: "description",
    Cell: ({ value }) => {
      if (!value) return "-";
      return value.length > 50 ? `${value.substring(0, 50)}...` : value;
    }
  },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"]
  },
];

export default AuditTypesColumns;