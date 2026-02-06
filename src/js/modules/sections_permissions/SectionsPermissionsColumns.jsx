import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import StatusCheck from "@/components/status/StatusCheck";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesos", languageId, "sections_permissions");
const t = (key) => headers?.columns?.[key] || key;

const SectionsPermissionsColumns = [
    {
        Header: t("id"),
        accessor: "id",
    },
    {
        Header: t("route.name"),
        accessor: "route.name",
    },
    {
        Header: t("section.name"),
        accessor: "section.name",
    },
    {
        Header: t("role.name"),
        accessor: "role.name",
    },
    {
        Header: t("r"),
        accessor: "r",
        Cell: ({ value }) => <StatusCheck value={value} />,
    },
    {
        Header: t("w"),
        accessor: "w",
        Cell: ({ value }) => <StatusCheck value={value} />,
    },
    {
        Header: t("u"),
        accessor: "u",
        Cell: ({ value }) => <StatusCheck value={value} />,
    },
    {
        Header: t("d"),
        accessor: "d",
        Cell: ({ value }) => <StatusCheck value={value} />,
    },
    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"],
    },
];

export default SectionsPermissionsColumns;
