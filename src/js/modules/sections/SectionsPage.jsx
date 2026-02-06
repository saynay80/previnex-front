import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import SectionsColumns from "./SectionsColumns";
import SectionsModals from "./SectionsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("accesos", languageId, "sections");
const t = (key) => titles?.[key] || key;

const SectionsPage = () => {
  const tableEndpoint = "sections";

  return (
    <Section sectionName="sections_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={SectionsColumns}
          createFormFields={SectionsModals.createFormFields}
          createEndpoint={SectionsModals.createEndpoint}
          editFormFields={SectionsModals.editFormFields}
          editEndpoint={SectionsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
        />
      )}
    </Section>
  );
};

export default SectionsPage;
