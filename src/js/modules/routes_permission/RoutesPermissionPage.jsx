import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import RoutesPermissionColumns from "./RoutesPermissionColumns";
import RoutesPermissionModals from "./RoutesPermissionModals";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesos", languageId, "routes_permissions");
const t = (key) => headers?.[key] || key;

const RoutesPermissionPage = () => {
  const tableEndpoint = "/routes-permissions";

  return (
    <DynamicCrudPage
      title={t("title")}
      endpoint={tableEndpoint}
      columns={RoutesPermissionColumns}
      createFormFields={RoutesPermissionModals.createFormFields}
      createEndpoint={RoutesPermissionModals.createEndpoint}
      editFormFields={RoutesPermissionModals.editFormFields}
      editEndpoint={RoutesPermissionModals.editEndpoint}
    />
  );
};

export default RoutesPermissionPage;
