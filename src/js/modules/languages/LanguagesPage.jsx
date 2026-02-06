import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import LanguagesColumns from "./LanguagesColumns";
import LanguagesModals from "./LanguagesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("languages", languageId);
const t = (key) => titles[key] || key;

const LanguagesPage = () => {
  const tableEndpoint = "/languages ";

  return (
    <Section sectionName="languages_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={LanguagesColumns}
          createFormFields={LanguagesModals.createFormFields}
          createEndpoint={LanguagesModals.createEndpoint}
          editFormFields={LanguagesModals.editFormFields}
          editEndpoint={LanguagesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
        />
      )}
    </Section>
  );
};

export default LanguagesPage;
