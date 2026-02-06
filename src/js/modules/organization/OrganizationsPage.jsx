import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import OrganizationsColumns from "./OrganizationsColumns";
import OrganizationsModals from "./OrganizationsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("organizations", languageId);
const t = (key) => titles[key] || key;

const OrganizationsPage = () => {
  const tableEndpoint = "/organization";

  return (
    <Section sectionName="organization_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={OrganizationsColumns}
          createFormFields={OrganizationsModals.createFormFields}
          createEndpoint={OrganizationsModals.createEndpoint}
          editFormFields={OrganizationsModals.editFormFields}
          editEndpoint={OrganizationsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint+"/layouts",
            jsonExample: Examples
          }}
          modalSize={"modal-xl"}
        />
      )}
    </Section>
  );
};

export default OrganizationsPage;
