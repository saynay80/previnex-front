import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("consignee_558", languageId, "headers");
const t = (key) => headers[key] || key;

const Consignee558Columns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("full_name"), accessor: "full_name" },
  { Header: t("tax_id"), accessor: "tax_id" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"]
  },
];

export default Consignee558Columns;