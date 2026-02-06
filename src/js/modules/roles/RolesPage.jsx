import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import RolesColumns from "./RolesColumns";
import RolesModals from "./RolesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("roles", languageId);
const t = (key) => titles[key] || key;

const RolesPage = () => {
  const tableEndpoint = "/roles";

  return (
    <Section sectionName="rol_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={RolesColumns}
          createFormFields={RolesModals.createFormFields}
          createEndpoint={RolesModals.createEndpoint}
          editFormFields={RolesModals.editFormFields}
          editEndpoint={RolesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
        />
      )}
    </Section>
  );
};

export default RolesPage;
