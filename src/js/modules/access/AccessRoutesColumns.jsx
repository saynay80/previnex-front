import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Button from "@/components/shared/Button";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesses", languageId, "routes");
const t = (key) => headers?.[key] || key;

const AccessRoutesColumns = (onOpenSections, onOpenRoles) => [
  { Header: t("columns_id"), accessor: "id" },
  { Header: t("columns_module"), accessor: "description" },
  { Header: t("columns_name"), accessor: "name" },
  {
    Header: t("columns_roles"),
    accessor: "permissions",
    Cell: ({ row }) => (
      <div className="d-flex gap-2 justify-content-start">
        <Button
          label={t("manage_roles")}
          className="btn-outline-secondary btn-sm"
          icon={<i className="bi bi-people" />}
          onClick={() => onOpenRoles?.(row)}
        />
      </div>
    ),
  },
  { Header: t("columns_status"), accessor: "status_id", actionType: "statusBadge" },
  {
    Header: t("columns_sections"),
    accessor: "route_actions",
    Cell: ({ row }) => {
      const statusId = parseInt(row?.status?.id, 10);
      return (
        <div className="d-flex gap-2 justify-content-end">
          {statusId !== 2 && (
            <Button
              label={t("manage_sections")}
              className="btn-outline-primary btn-sm"
              icon={<i className="bi bi-window-stack"></i>}
              onClick={() => {
                onOpenSections?.(row);
              }}
            />
          )}
        </div>
      );
    },
  },
  {
    Header: t("columns_actions"),
    accessor: "actions",
    actionType: "actions",
    actions: ["delete"],
  },
];

export default AccessRoutesColumns;
