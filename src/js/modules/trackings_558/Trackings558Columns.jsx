import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("trackings-558", languageId, "headers");
const t = (key) => headers[key] || key;

const Trackings558Columns = [
  { Header: t("id"), accessor: "id" },

  {
    Header: t("reference_number"),
    accessor: "reference_number",
    Cell: ({ value }) => value ?? "-",
  },
  {
    Header: t("pedimento_number"),
    accessor: "pedimento_number",
    Cell: ({ value }) => value ?? "-",
  },

  { Header: t("tracking_number"), accessor: "tracking_number" },
  { Header: t("goods_description"), accessor: "goods_description" },
  { Header: t("quantity_u1"), accessor: "quantity_u1" },

  {
    Header: t("uom_u1"),
    accessor: "uom_u1_name",
    Cell: ({ value }) => value ?? "-",
  },

  { Header: t("status"), accessor: "status", actionType: "statusBadge" },

  {
    Header: t("actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["edit", "delete"],
  },
];

export default Trackings558Columns;
