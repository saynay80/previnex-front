import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("organizations", languageId, "headers");
const t = (key) => headers[key] || key;

const OrganizationsColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("name"), accessor: "name" },
  { Header: t("business_name"), accessor: "business_name" },
  { Header: t("tax_id"), accessor: "tax_id" },
  { Header: t("email"), accessor: "email" },
  { Header: t("phone"), accessor: "phone" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default OrganizationsColumns;