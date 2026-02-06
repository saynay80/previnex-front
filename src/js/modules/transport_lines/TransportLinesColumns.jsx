import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("transport-lines", languageId, "headers");
const t = (key) => headers[key] || key;

const TransportLinesColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("name"), accessor: "name" },
  { Header: t("description"), accessor: "description" },
  { Header: t("address"), accessor: "address" },
  { Header: t("zip_code"), accessor: "zip_code" },
  { Header: t("phone"), accessor: "phone" },
  { Header: t("tax_id"), accessor: "tax_id" },
  { Header: t("email"), accessor: "email" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default TransportLinesColumns;
