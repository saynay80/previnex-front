import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import StatusCheck from "@/components/status/StatusCheck";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("required_documents", languageId, "headers");
const t = (key) => headers[key] || key;

const RequiredDocumentsColumns = [
  {
    Header: t("id"),
    accessor: "id",
  },
  {
    Header: t("name"),
    accessor: "name",
  },
  {
    Header: t("description"),
    accessor: "description",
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

export default RequiredDocumentsColumns;
