import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("norms554", languageId, "headers");
const t = (key) => headers[key] || key;

const Norms554Columns = [
    { Header: t("id"), accessor: "id" },
    { Header: t("norm_key"), accessor: "norm_key" },
    { Header: t("complement_1"), accessor: "complement_1" },
    { Header: t("complement_2"), accessor: "complement_2" },
    { Header: t("complement_3"), accessor: "complement_3" },
    { Header: t("status"), accessor: "status", actionType: "statusBadge" },
    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"]
    }
];

export default Norms554Columns;
