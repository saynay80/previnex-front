import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import RequiredDocumentsColumns from "./RequiredDocumentsColumns";
import RequiredDocumentsModals from "./RequiredDocumentsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("required_documents", languageId);
const t = (key) => titles[key] || key;

const RequiredDocumentsPage = () => {
  const tableEndpoint = "/required-documents";

  return (
    <Section sectionName="required_documents_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={RequiredDocumentsColumns}
          createFormFields={RequiredDocumentsModals.createFormFields}
          createEndpoint={RequiredDocumentsModals.createEndpoint}
          editFormFields={RequiredDocumentsModals.editFormFields}
          editEndpoint={RequiredDocumentsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
        />
      )}
    </Section>
  );
};

export default RequiredDocumentsPage;
