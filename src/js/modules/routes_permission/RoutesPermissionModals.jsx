import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("accesos", languageId, "routes_permissions");
const t = (key) => labels?.form?.[key] || key;

const RoutesPermissionModals = {
  createEndpoint: "/routes-permissions/create",
  editEndpoint: "/routes-permissions/update",

  createFormFields: [
    {
      label: t("route_id"),
      name: "route_id",
      id: "rp_route_id",
      type: "select",
      endpoint: "/routes/active",
      validationType: "selectRequired",
      required: true,
    },
    {
      label: t("role_id"),
      name: "role_id",
      id: "rp_role_id",
      type: "select",
      endpoint: "/roles/active",
      validationType: "selectRequired",
      required: true,
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "rl_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    }
  ],

  editFormFields: [
    {
      label: t("id"),
      name: "id",
      id: "rl_id",
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      primaryKey: true,
    },
    {
      label: t("route_id"),
      name: "route_id",
      id: "rp_route_id",
      type: "select",
      endpoint: "/routes/active",
      validationType: "selectRequired",
      required: true,
    },
    {
      label: t("role_id"),
      name: "role_id",
      id: "rp_role_id",
      type: "select",
      endpoint: "/roles/active",
      validationType: "selectRequired",
      required: true,
    },
    {
      label: t("status_id"),
      name: "status_id",
      id: "rl_status_id",
      type: "select",
      endpoint: "/status/active",
      validationType: "selectRequired",
      required: true,
    }
  ]
};

export default RoutesPermissionModals;
