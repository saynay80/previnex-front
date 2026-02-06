import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import RoutesColumns from "./RoutesColumns";
import RoutesModals from "./RoutesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("accesos", languageId, "routes");
const t = (key) => titles[key] || key;

const RoutesPage = () => {
  const tableEndpoint = "/routes";

  return (
    <Section sectionName="routes_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={RoutesColumns}
          createFormFields={RoutesModals.createFormFields}
          createEndpoint={RoutesModals.createEndpoint}
          editFormFields={RoutesModals.editFormFields}
          editEndpoint={RoutesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
        />
      )}
    </Section>
  );
};

export default RoutesPage;
