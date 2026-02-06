import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("operation_status", languageId, "headers");
const t = (key) => headers[key] || key;

const OperationStatusColumns = [
    { Header: t("id"), accessor: "id" },
    { Header: t("name"), accessor: "name" },
    { Header: t("description"), accessor: "description" },
    { Header: t("status"), accessor: "status", actionType: "statusBadge" },
    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"],
    },
];

export default OperationStatusColumns;
