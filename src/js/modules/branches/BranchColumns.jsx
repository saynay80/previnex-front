import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("branch", languageId, "headers");
const t = (key) => headers[key] || key;

const BranchColumns = [
    { Header: t("id"), accessor: "id" },
    { Header: t("name"), accessor: "name" },
    { Header: t("streat"), accessor: "streat" },
    { Header: t("city"), accessor: "city" },
    { Header: t("state"), accessor: "state.name" },
    { Header: t("zip"), accessor: "zip" },
    { Header: t("phone"), accessor: "phone" },
    { Header: t("status"), accessor: "status", actionType: "statusBadge" },
    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"]
    }
];

export default BranchColumns;
