import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("address", languageId, "headers");
const t = (key) => headers[key] || key;

const AddressColumns = [
  { Header: t("id"), accessor: "id" },
  { Header: t("address_line"), accessor: "address_line" },
  { Header: t("city"), accessor: "city" },
  { Header: t("zip_code"), accessor: "zip_code" },
  { Header: t("country_id"), accessor: "country.name" },
  { Header: t("status"), accessor: "status", actionType: "statusBadge" },
  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"]
  }
];

export default AddressColumns;
