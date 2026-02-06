import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("users", languageId, "headers");
const t = (key) => headers[key] || key;

const UsersColumns = [
  {
    Header: t("id"),
    accessor: "id",
  },
  {
    Header: t("name"),
    accessor: "name",
  },
  {
    Header: t("last-name"),
    accessor: "last_name",
  },
  {
    Header: t("second-last-name"),
    accessor: "second_last_name",
  },
  {
    Header: t("username"),
    accessor: "username",
  },
{
    Header: t("email"),
    accessor: "email",
    Cell: ({ value, row }) => {
        const local =
            row?.email_local ?? (value?.split("@")[0] ?? "");
        const domainName =
            row?.email_domain_name ?? (value?.split("@")[1] ?? "");

        return local && domainName ? `${local}@${domainName}` : (value ?? "");
    },
},
  {
    Header: t("role"),
    accessor: "role.name",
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
    actions: ["edit", "delete", "updatePassword"],
  },
];

export default UsersColumns;
